#!/usr/bin/env node
/**
 * Local CLI uploader for iSpring HTML5 PowerPoint games -> Supabase Storage + Postgres.
 *
 * Full game upload (folder or .zip containing index.html/story.html + optional anhnen.webp + optional thongtin.json):
 *   npm run upload:game -- --slug nhay-theo-nhip-beat --source ./exports/nhay-theo-nhip-beat.zip
 *
 * Update ONLY cover image and/or metadata (no need to re-upload the full HTML/video bundle):
 *   npm run upload:game -- --slug nhay-theo-nhip-beat --cover ./exports/anhnen.webp
 *   npm run upload:game -- --slug nhay-theo-nhip-beat --meta ./exports/thongtin.json
 *   npm run upload:game -- --slug nhay-theo-nhip-beat --title "Nhảy theo nhịp beat" --sort-order 5
 */

import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import AdmZip from "adm-zip";
import { createClient } from "@supabase/supabase-js";
import ffmpegPath from "ffmpeg-static";
import sharp from "sharp";
import ws from "ws";

const execFileAsync = promisify(execFile);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".cur": "image/x-icon",
  ".avif": "image/avif",
  ".bmp": "image/bmp",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".m4a": "audio/mp4",
  ".aac": "audio/aac",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".eot": "application/vnd.ms-fontobject",
  ".wasm": "application/wasm",
  ".vtt": "text/vtt; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".pdf": "application/pdf",
};

const COVER_CANDIDATES = ["anhnen.webp", "anhnen.png", "anhnen.jpg", "anhnen.jpeg", "anhnen.avif"];
const COVER_EXTENSIONS = new Set([".webp", ".png", ".jpg", ".jpeg", ".avif"]);
const MANIFEST_FILENAME = "thongtin.json";
const COVERS_FOLDER = "covers";
const RECOMMENDED_COVER_MAX_BYTES = 500 * 1024;

const OPTIMIZABLE_IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp"]);
const OPTIMIZABLE_AUDIO_EXTS = new Set([".mp3", ".m4a", ".ogg", ".wav"]);
const OPTIMIZABLE_VIDEO_EXTS = new Set([".mp4", ".mov", ".webm"]);

const OPTIMIZE_CONFIG = {
  // Balanced preset: sharp on classroom screens, fast on mobile
  maxGameImageEdge: 1600,
  maxCoverEdge: 1280,
  pngQuality: 80,
  jpegQuality: 80,
  webpQuality: 82,
  coverWebpQuality: 82,
  audioBitrate: "128k",
  audioSampleRate: 44100,
  minAudioOptimizeBytes: 16 * 1024,
  videoMaxWidth: 1280,
  videoMaxHeight: 720,
  videoCrf: 26,
  videoWebmCrf: 32,
  videoAudioBitrate: "128k",
  videoWebmAudioBitrate: "96k",
  imageConcurrency: Math.min(4, Math.max(1, os.cpus().length)),
  mediaConcurrency: 2,
  ffmpegTimeoutMs: 5 * 60 * 1000,
};

const IGNORED_NAMES = new Set([".DS_Store", "Thumbs.db", "desktop.ini", "__MACOSX"]);
const SAFE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SAFE_VERSION_RE = /^[a-zA-Z0-9._-]+$/;

async function loadEnvFiles() {
  for (const filename of [".env.local", ".env"]) {
    const filePath = path.resolve(process.cwd(), filename);
    let content = "";
    try {
      content = await fs.readFile(filePath, "utf8");
    } catch {
      continue;
    }

    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const eqIndex = line.indexOf("=");
      if (eqIndex <= 0) continue;
      const key = line.slice(0, eqIndex).trim();
      let value = line.slice(eqIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = value;
      }
    }
  }
}

function parseArgs(argv) {
  const args = {
    slug: "",
    source: "",
    cover: "",
    meta: "",
    title: "",
    description: "",
    alt: "",
    thumbnail: "",
    entry: "",
    version: "",
    sortOrder: null,
    keep: 2,
    concurrency: 6,
    optimize: true,
    dryRun: false,
    revalidate: true,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--help" || token === "-h") {
      args.help = true;
    } else if (token === "--dry-run") {
      args.dryRun = true;
    } else if (token === "--no-optimize") {
      args.optimize = false;
    } else if (token === "--no-revalidate") {
      args.revalidate = false;
    } else if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        throw new Error(`Missing value for option --${key}`);
      }
      i++;
      switch (key) {
        case "slug":
          args.slug = next.trim();
          break;
        case "source":
          args.source = next.trim();
          break;
        case "cover":
          args.cover = next.trim();
          break;
        case "meta":
          args.meta = next.trim();
          break;
        case "title":
          args.title = next.trim();
          break;
        case "description":
          args.description = next.trim();
          break;
        case "alt":
          args.alt = next.trim();
          break;
        case "thumbnail":
          args.thumbnail = next.trim();
          break;
        case "entry":
          args.entry = next.trim().replace(/\\/g, "/").replace(/^\/+/, "");
          break;
        case "version":
          args.version = next.trim();
          break;
        case "sort-order": {
          const parsed = Number.parseInt(next, 10);
          if (!Number.isFinite(parsed)) {
            throw new Error(`Invalid --sort-order "${next}" (must be an integer).`);
          }
          args.sortOrder = parsed;
          break;
        }
        case "keep":
          args.keep = Number.parseInt(next, 10);
          break;
        case "concurrency":
          args.concurrency = Number.parseInt(next, 10);
          break;
        default:
          throw new Error(`Unknown option: --${key}`);
      }
    }
  }

  return args;
}

function printHelp() {
  console.log(`
Upload an iSpring HTML5 PowerPoint game package (or update only its cover/metadata) to Supabase.

Usage:
  # Upload full game (folder or .zip containing index.html + optional anhnen.webp + optional thongtin.json)
  npm run upload:game -- --slug <slug> --source <folder-or-zip> [options]

  # Update ONLY cover image and/or metadata (skips re-uploading the game HTML/media bundle)
  npm run upload:game -- --slug <slug> --cover <anhnen.webp> [--meta <thongtin.json>] [options]

Package conventions (placed next to index.html / story.html):
  anhnen.webp             Cover image 16:9 (also accepts .png/.jpg/.jpeg/.avif). Stored separately under
                          <slug>/covers/ so pruning old game versions never deletes the active cover.
  thongtin.json           Optional UTF-8 JSON metadata (not uploaded to Storage):
                          { "title": "...", "description": "...", "alt": "...", "sortOrder": 5 }

Options:
  --slug <slug>           Game slug (lowercase kebab-case, e.g. nhay-theo-nhip-beat) [required]
  --source <path>         Path to extracted iSpring folder or .zip archive
  --cover <path>          Local cover image file (overrides anhnen.* inside --source, or updates cover only)
  --meta <path>           Local thongtin.json file (overrides thongtin.json inside --source, or updates metadata only)
  --title <title>         Display title (overrides thongtin.json)
  --description <text>    Short description (overrides thongtin.json)
  --alt <text>            Cover image alt text (overrides thongtin.json)
  --sort-order <n>        Display order integer (overrides thongtin.json)
  --thumbnail <url>       Explicit thumbnail URL override (skips cover upload)
  --entry <path>          Entry HTML relative path (auto-detects index.html / story.html)
  --version <id>          Custom version folder name (default: v<unix-timestamp>, cannot be "covers")
  --keep <n>              Keep N latest versions and N latest covers in Storage (default: 2, 0 = keep all)
  --concurrency <n>       Parallel file uploads (default: 6)
  --no-optimize           Skip automatic image/audio/video compression and cover WebP conversion
  --dry-run               Run optimization into a temp folder and report savings without uploading
  --no-revalidate         Skip calling POST /api/revalidate-games after upload
  -h, --help              Show this help message
`);
}

function detectMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || "application/octet-stream";
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatSavingsPct(beforeBytes, afterBytes) {
  if (beforeBytes <= 0 || afterBytes >= beforeBytes) return "0.0%";
  const pct = ((beforeBytes - afterBytes) / beforeBytes) * 100;
  return `-${pct.toFixed(1)}%`;
}

function classifyOptimizableAsset(relativePath) {
  const ext = path.extname(relativePath).toLowerCase();
  if (OPTIMIZABLE_IMAGE_EXTS.has(ext)) return "image";
  if (OPTIMIZABLE_AUDIO_EXTS.has(ext)) return "audio";
  if (OPTIMIZABLE_VIDEO_EXTS.has(ext)) return "video";
  return null;
}

async function runFfmpeg(args) {
  if (!ffmpegPath) {
    throw new Error("ffmpeg-static binary path is unavailable on this platform.");
  }

  try {
    await execFileAsync(ffmpegPath, ["-y", "-nostdin", "-hide_banner", "-loglevel", "error", ...args], {
      timeout: OPTIMIZE_CONFIG.ffmpegTimeoutMs,
      windowsHide: true,
      maxBuffer: 10 * 1024 * 1024,
    });
  } catch (error) {
    const stderr = typeof error?.stderr === "string" ? error.stderr.trim() : "";
    const detail = stderr || error?.message || String(error);
    throw new Error(detail.split(/\r?\n/)[0]);
  }
}

async function optimizeGameImage(file, outputPath) {
  const ext = path.extname(file.relativePath).toLowerCase();
  const isWebp = ext === ".webp";
  const inputOptions = isWebp ? { animated: true } : undefined;
  const metadata = await sharp(file.fullPath, inputOptions).metadata();

  const needsResize =
    (metadata.width || 0) > OPTIMIZE_CONFIG.maxGameImageEdge ||
    (metadata.height || 0) > OPTIMIZE_CONFIG.maxGameImageEdge;

  const buildPipeline = () => {
    let pipeline = sharp(file.fullPath, inputOptions);
    if (!isWebp || (metadata.pages ?? 1) <= 1) {
      pipeline = pipeline.rotate();
    }
    if (needsResize) {
      pipeline = pipeline.resize({
        width: OPTIMIZE_CONFIG.maxGameImageEdge,
        height: OPTIMIZE_CONFIG.maxGameImageEdge,
        fit: "inside",
        withoutEnlargement: true,
      });
    }
    return pipeline;
  };

  await fs.mkdir(path.dirname(outputPath), { recursive: true });

  if (ext === ".png") {
    try {
      await buildPipeline()
        .png({
          palette: true,
          quality: OPTIMIZE_CONFIG.pngQuality,
          compressionLevel: 9,
          effort: 8,
        })
        .toFile(outputPath);
    } catch {
      await buildPipeline()
        .png({
          compressionLevel: 9,
          effort: 8,
        })
        .toFile(outputPath);
    }
  } else if (ext === ".jpg" || ext === ".jpeg") {
    await buildPipeline()
      .jpeg({
        quality: OPTIMIZE_CONFIG.jpegQuality,
        mozjpeg: true,
        progressive: true,
      })
      .toFile(outputPath);
  } else if (isWebp) {
    await buildPipeline()
      .webp({
        quality: OPTIMIZE_CONFIG.webpQuality,
        effort: 5,
      })
      .toFile(outputPath);
  } else {
    return null;
  }

  const stat = await fs.stat(outputPath);
  if (stat.size > 0 && stat.size < file.size) {
    return {
      ...file,
      fullPath: outputPath,
      size: stat.size,
    };
  }

  await fs.rm(outputPath, { force: true }).catch(() => {});
  return null;
}

async function optimizeGameAudio(file, outputPath) {
  if (file.size < OPTIMIZE_CONFIG.minAudioOptimizeBytes) {
    return null;
  }

  const ext = path.extname(file.relativePath).toLowerCase();
  await fs.mkdir(path.dirname(outputPath), { recursive: true });

  let codecArgs;
  if (ext === ".mp3") {
    codecArgs = [
      "-vn",
      "-map_metadata",
      "-1",
      "-c:a",
      "libmp3lame",
      "-b:a",
      OPTIMIZE_CONFIG.audioBitrate,
      "-ar",
      String(OPTIMIZE_CONFIG.audioSampleRate),
    ];
  } else if (ext === ".m4a") {
    codecArgs = [
      "-vn",
      "-map_metadata",
      "-1",
      "-c:a",
      "aac",
      "-b:a",
      OPTIMIZE_CONFIG.audioBitrate,
      "-ar",
      String(OPTIMIZE_CONFIG.audioSampleRate),
      "-movflags",
      "+faststart",
    ];
  } else if (ext === ".ogg") {
    codecArgs = [
      "-vn",
      "-map_metadata",
      "-1",
      "-c:a",
      "libvorbis",
      "-q:a",
      "4",
      "-ar",
      String(OPTIMIZE_CONFIG.audioSampleRate),
    ];
  } else if (ext === ".wav") {
    codecArgs = [
      "-vn",
      "-map_metadata",
      "-1",
      "-c:a",
      "pcm_s16le",
      "-ar",
      String(OPTIMIZE_CONFIG.audioSampleRate),
    ];
  } else {
    return null;
  }

  await runFfmpeg(["-i", file.fullPath, ...codecArgs, outputPath]);

  const stat = await fs.stat(outputPath);
  if (stat.size > 0 && stat.size < file.size) {
    return {
      ...file,
      fullPath: outputPath,
      size: stat.size,
    };
  }

  await fs.rm(outputPath, { force: true }).catch(() => {});
  return null;
}

async function optimizeGameVideo(file, outputPath) {
  const ext = path.extname(file.relativePath).toLowerCase();
  await fs.mkdir(path.dirname(outputPath), { recursive: true });

  const scaleFilter = `scale='min(${OPTIMIZE_CONFIG.videoMaxWidth},iw)':'min(${OPTIMIZE_CONFIG.videoMaxHeight},ih)':force_original_aspect_ratio=decrease:force_divisible_by=2`;

  let codecArgs;
  if (ext === ".mp4" || ext === ".mov") {
    codecArgs = [
      "-map",
      "0:v:0",
      "-map",
      "0:a:0?",
      "-vf",
      scaleFilter,
      "-c:v",
      "libx264",
      "-preset",
      "medium",
      "-crf",
      String(OPTIMIZE_CONFIG.videoCrf),
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      OPTIMIZE_CONFIG.videoAudioBitrate,
      "-ar",
      String(OPTIMIZE_CONFIG.audioSampleRate),
      "-movflags",
      "+faststart",
    ];
  } else if (ext === ".webm") {
    codecArgs = [
      "-map",
      "0:v:0",
      "-map",
      "0:a:0?",
      "-vf",
      scaleFilter,
      "-c:v",
      "libvpx-vp9",
      "-crf",
      String(OPTIMIZE_CONFIG.videoWebmCrf),
      "-b:v",
      "0",
      "-deadline",
      "good",
      "-cpu-used",
      "3",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "libopus",
      "-b:a",
      OPTIMIZE_CONFIG.videoWebmAudioBitrate,
    ];
  } else {
    return null;
  }

  await runFfmpeg(["-i", file.fullPath, ...codecArgs, outputPath]);

  const stat = await fs.stat(outputPath);
  if (stat.size > 0 && stat.size < file.size) {
    return {
      ...file,
      fullPath: outputPath,
      size: stat.size,
    };
  }

  await fs.rm(outputPath, { force: true }).catch(() => {});
  return null;
}

async function optimizeCoverImage(coverFile, workDir) {
  const outputPath = path.join(workDir, "cover-optimized.webp");
  const beforeBytes = coverFile.size;

  try {
    await sharp(coverFile.fullPath, { animated: false })
      .rotate()
      .resize({
        width: OPTIMIZE_CONFIG.maxCoverEdge,
        height: OPTIMIZE_CONFIG.maxCoverEdge,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({
        quality: OPTIMIZE_CONFIG.coverWebpQuality,
        effort: 5,
      })
      .toFile(outputPath);

    const stat = await fs.stat(outputPath);
    if (stat.size > 0 && stat.size < beforeBytes) {
      const baseName = path.basename(coverFile.relativePath, path.extname(coverFile.relativePath));
      return {
        file: {
          ...coverFile,
          fullPath: outputPath,
          relativePath: `${baseName}.webp`,
          size: stat.size,
          contentType: "image/webp",
          ext: ".webp",
        },
        beforeBytes,
        afterBytes: stat.size,
        optimized: true,
        convertedToWebp: coverFile.ext !== ".webp",
      };
    }

    await fs.rm(outputPath, { force: true }).catch(() => {});
    return {
      file: coverFile,
      beforeBytes,
      afterBytes: beforeBytes,
      optimized: false,
      convertedToWebp: false,
    };
  } catch (error) {
    await fs.rm(outputPath, { force: true }).catch(() => {});
    console.warn(`Warning: failed optimizing cover "${coverFile.relativePath}" (${error.message}); using original.`);
    return {
      file: coverFile,
      beforeBytes,
      afterBytes: beforeBytes,
      optimized: false,
      convertedToWebp: false,
    };
  }
}

async function optimizeGameFiles(gameFiles, workDir) {
  const results = [...gameFiles];
  const stats = {
    image: { total: 0, optimized: 0, failed: 0, beforeBytes: 0, afterBytes: 0 },
    audio: { total: 0, optimized: 0, failed: 0, beforeBytes: 0, afterBytes: 0 },
    video: { total: 0, optimized: 0, failed: 0, beforeBytes: 0, afterBytes: 0 },
  };

  const imageTasks = [];
  const mediaTasks = [];

  for (let i = 0; i < gameFiles.length; i++) {
    const file = gameFiles[i];
    const kind = classifyOptimizableAsset(file.relativePath);
    if (!kind) continue;

    stats[kind].total++;
    stats[kind].beforeBytes += file.size;

    const task = { index: i, file, kind };
    if (kind === "image") {
      imageTasks.push(task);
    } else {
      mediaTasks.push(task);
    }
  }

  const totalOptimizable = imageTasks.length + mediaTasks.length;
  if (totalOptimizable === 0) {
    return { files: results, stats, totalBefore: 0, totalAfter: 0 };
  }

  console.log(
    `\nOptimizing media (Balanced): ${imageTasks.length} image(s), ${stats.audio.total} audio, ${stats.video.total} video...`
  );

  const bundleWorkDir = path.join(workDir, "bundle");

  if (imageTasks.length > 0) {
    await runWithConcurrency(imageTasks, OPTIMIZE_CONFIG.imageConcurrency, async ({ index, file }) => {
      const outputPath = path.join(bundleWorkDir, ...file.relativePath.split("/"));
      try {
        const optimized = await optimizeGameImage(file, outputPath);
        if (optimized) {
          results[index] = optimized;
          stats.image.optimized++;
          stats.image.afterBytes += optimized.size;
        } else {
          stats.image.afterBytes += file.size;
        }
      } catch (error) {
        stats.image.failed++;
        stats.image.afterBytes += file.size;
        await fs.rm(outputPath, { force: true }).catch(() => {});
        console.warn(`  Warning: image "${file.relativePath}" skipped (${error.message}); using original.`);
      }
    });
  }

  if (mediaTasks.length > 0) {
    await runWithConcurrency(mediaTasks, OPTIMIZE_CONFIG.mediaConcurrency, async ({ index, file, kind }) => {
      const outputPath = path.join(bundleWorkDir, ...file.relativePath.split("/"));
      try {
        const optimized =
          kind === "audio"
            ? await optimizeGameAudio(file, outputPath)
            : await optimizeGameVideo(file, outputPath);
        if (optimized) {
          results[index] = optimized;
          stats[kind].optimized++;
          stats[kind].afterBytes += optimized.size;
        } else {
          stats[kind].afterBytes += file.size;
        }
      } catch (error) {
        stats[kind].failed++;
        stats[kind].afterBytes += file.size;
        await fs.rm(outputPath, { force: true }).catch(() => {});
        console.warn(`  Warning: ${kind} "${file.relativePath}" skipped (${error.message}); using original.`);
      }
    });
  }

  const totalBefore = gameFiles.reduce((sum, f) => sum + f.size, 0);
  const totalAfter = results.reduce((sum, f) => sum + f.size, 0);

  return { files: results, stats, totalBefore, totalAfter };
}

function printOptimizationSummary(optResult) {
  const { stats, totalBefore, totalAfter } = optResult;
  const rows = [
    ["Images", stats.image],
    ["Audio", stats.audio],
    ["Video", stats.video],
  ].filter(([, bucket]) => bucket.total > 0);

  if (rows.length === 0) return;

  console.log("Optimization summary:");
  for (const [label, bucket] of rows) {
    const failedNote = bucket.failed > 0 ? `, ${bucket.failed} fallback` : "";
    console.log(
      `  ${label.padEnd(7)} ${bucket.optimized}/${bucket.total} smaller  ${formatBytes(bucket.beforeBytes)} -> ${formatBytes(bucket.afterBytes)} (${formatSavingsPct(bucket.beforeBytes, bucket.afterBytes)}${failedNote})`
    );
  }
  const saved = Math.max(0, totalBefore - totalAfter);
  console.log(
    `  Bundle: ${formatBytes(totalBefore)} -> ${formatBytes(totalAfter)} (saved ${formatBytes(saved)}, ${formatSavingsPct(totalBefore, totalAfter)})`
  );
}

async function resolveRootDirectory(extractedDir) {
  const entries = (await fs.readdir(extractedDir, { withFileTypes: true })).filter(
    (entry) => !IGNORED_NAMES.has(entry.name) && !entry.name.startsWith("._")
  );

  const hasTopLevelEntry = entries.some(
    (entry) =>
      entry.isFile() &&
      (entry.name.toLowerCase() === "index.html" || entry.name.toLowerCase() === "story.html")
  );

  if (!hasTopLevelEntry && entries.length === 1 && entries[0].isDirectory()) {
    return path.join(extractedDir, entries[0].name);
  }
  return extractedDir;
}

async function collectFiles(rootDir, currentDir = rootDir, list = []) {
  const entries = await fs.readdir(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    if (IGNORED_NAMES.has(entry.name) || entry.name.startsWith("._")) {
      continue;
    }

    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      await collectFiles(rootDir, fullPath, list);
    } else if (entry.isFile()) {
      const stat = await fs.stat(fullPath);
      const relPosix = path.relative(rootDir, fullPath).split(path.sep).join("/");
      list.push({
        fullPath,
        relativePath: relPosix,
        size: stat.size,
        contentType: detectMimeType(fullPath),
      });
    }
  }
  return list;
}

function detectEntryFile(files, explicitEntry) {
  if (explicitEntry) {
    const match = files.find((f) => f.relativePath.toLowerCase() === explicitEntry.toLowerCase());
    if (!match) {
      throw new Error(`Specified --entry "${explicitEntry}" was not found in the package.`);
    }
    return match.relativePath;
  }

  const preferred = ["index.html", "story.html", "res/index.html"];
  for (const candidate of preferred) {
    const found = files.find((f) => f.relativePath.toLowerCase() === candidate);
    if (found) return found.relativePath;
  }

  const anyRootHtml = files.find(
    (f) => !f.relativePath.includes("/") && /\.(?:html|htm)$/i.test(f.relativePath)
  );
  if (anyRootHtml) return anyRootHtml.relativePath;

  const anyHtml = files.find((f) => /\.(?:html|htm)$/i.test(f.relativePath));
  if (anyHtml) return anyHtml.relativePath;

  throw new Error("Could not find an entry HTML file (index.html or story.html) in the package.");
}

function detectCoverInPackage(files) {
  for (const candidate of COVER_CANDIDATES) {
    const found = files.find((f) => f.relativePath.toLowerCase() === candidate);
    if (found) return found;
  }
  return null;
}

function detectManifestInPackage(files) {
  return files.find((f) => f.relativePath.toLowerCase() === MANIFEST_FILENAME) || null;
}

async function readManifestFile(filePath) {
  let raw = await fs.readFile(filePath, "utf8");
  // Strip UTF-8 BOM if created by Windows Notepad
  raw = raw.replace(/^\uFEFF/, "");

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error(`Invalid JSON in "${filePath}": ${error.message}`);
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`Manifest "${filePath}" must be a JSON object.`);
  }

  const manifest = {};
  if (typeof parsed.title === "string" && parsed.title.trim()) {
    manifest.title = parsed.title.trim();
  }
  if (typeof parsed.description === "string") {
    manifest.description = parsed.description.trim();
  }
  if (typeof parsed.alt === "string" && parsed.alt.trim()) {
    manifest.alt = parsed.alt.trim();
  }

  const rawSortOrder = parsed.sortOrder ?? parsed.sort_order;
  if (rawSortOrder !== undefined && rawSortOrder !== null) {
    const num = Number(rawSortOrder);
    if (!Number.isInteger(num)) {
      throw new Error(`Manifest "${filePath}" has non-integer sortOrder: ${rawSortOrder}`);
    }
    manifest.sortOrder = num;
  }

  const rawEntry = parsed.entryFile ?? parsed.entry_file;
  if (typeof rawEntry === "string" && rawEntry.trim()) {
    manifest.entryFile = rawEntry.trim().replace(/\\/g, "/").replace(/^\/+/, "");
  }

  const rawPublished = parsed.isPublished ?? parsed.is_published;
  if (typeof rawPublished === "boolean") {
    manifest.isPublished = rawPublished;
  }

  return manifest;
}

async function loadLocalCoverFile(coverPath) {
  const resolved = path.resolve(process.cwd(), coverPath);
  const stat = await fs.stat(resolved);
  if (!stat.isFile()) {
    throw new Error(`--cover "${coverPath}" is not a file.`);
  }
  const ext = path.extname(resolved).toLowerCase();
  if (!COVER_EXTENSIONS.has(ext)) {
    throw new Error(
      `Unsupported cover image extension "${ext}". Use one of: ${[...COVER_EXTENSIONS].join(", ")}`
    );
  }
  return {
    fullPath: resolved,
    relativePath: path.basename(resolved),
    size: stat.size,
    contentType: detectMimeType(resolved),
    ext,
  };
}

async function runWithConcurrency(items, limit, worker) {
  let cursor = 0;
  const workers = Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      await worker(items[index], index);
    }
  });
  await Promise.all(workers);
}

async function uploadFileWithRetry(supabase, bucket, storageKey, file, maxAttempts = 3) {
  const buffer = await fs.readFile(file.fullPath);
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const { error } = await supabase.storage.from(bucket).upload(storageKey, buffer, {
      contentType: file.contentType,
      cacheControl: "31536000",
      upsert: true,
    });

    if (!error) return;
    lastError = error;

    if (attempt < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
    }
  }

  throw new Error(`Failed uploading ${storageKey}: ${lastError?.message || lastError}`);
}

async function listAllObjectsUnderPrefix(supabase, bucket, prefix) {
  const results = [];
  const queue = [prefix.replace(/\/+$/, "")];

  while (queue.length > 0) {
    const current = queue.shift();
    let offset = 0;
    const limit = 100;

    while (true) {
      const { data, error } = await supabase.storage.from(bucket).list(current, {
        limit,
        offset,
        sortBy: { column: "name", order: "asc" },
      });

      if (error) {
        throw new Error(`Failed listing storage prefix "${current}": ${error.message}`);
      }
      if (!data || data.length === 0) break;

      for (const item of data) {
        const fullKey = current ? `${current}/${item.name}` : item.name;
        if (item.id === null) {
          queue.push(fullKey);
        } else {
          results.push(fullKey);
        }
      }

      if (data.length < limit) break;
      offset += limit;
    }
  }

  return results;
}

async function pruneOldVersions(supabase, bucket, slug, currentVersion, keepCount, activeThumbnailUrl) {
  if (!Number.isFinite(keepCount) || keepCount <= 0) {
    return;
  }

  const { data, error } = await supabase.storage.from(bucket).list(slug, {
    limit: 200,
    sortBy: { column: "name", order: "desc" },
  });

  if (error || !data) {
    console.warn(`Warning: unable to list versions for pruning: ${error?.message || "unknown error"}`);
    return;
  }

  // Never prune the dedicated "covers" directory
  const versionFolders = data
    .filter((item) => item.id === null && item.name && item.name !== COVERS_FOLDER)
    .map((item) => item.name)
    .sort((a, b) => b.localeCompare(a));

  const kept = new Set([currentVersion]);
  for (const folder of versionFolders) {
    if (kept.size >= keepCount) break;
    kept.add(folder);
  }

  // Defensive check: if an existing thumbnail URL still references a version folder, keep it too
  if (typeof activeThumbnailUrl === "string" && activeThumbnailUrl) {
    for (const folder of versionFolders) {
      if (activeThumbnailUrl.includes(`/${slug}/${folder}/`)) {
        kept.add(folder);
      }
    }
  }

  const toDelete = versionFolders.filter((folder) => !kept.has(folder));
  if (toDelete.length === 0) {
    console.log(`Version retention: keeping ${kept.size} version(s), nothing to prune.`);
    return;
  }

  for (const oldVersion of toDelete) {
    const keys = await listAllObjectsUnderPrefix(supabase, bucket, `${slug}/${oldVersion}`);
    if (keys.length === 0) continue;

    for (let i = 0; i < keys.length; i += 100) {
      const chunk = keys.slice(i, i + 100);
      const { error: removeError } = await supabase.storage.from(bucket).remove(chunk);
      if (removeError) {
        console.warn(`Warning: failed removing old objects under ${slug}/${oldVersion}: ${removeError.message}`);
      }
    }
    console.log(`Pruned old version ${slug}/${oldVersion} (${keys.length} files removed).`);
  }
}

async function pruneOldCovers(supabase, bucket, slug, currentCoverName, keepCount) {
  if (!Number.isFinite(keepCount) || keepCount <= 0) {
    return;
  }

  const coversPrefix = `${slug}/${COVERS_FOLDER}`;
  const { data, error } = await supabase.storage.from(bucket).list(coversPrefix, {
    limit: 200,
    sortBy: { column: "name", order: "desc" },
  });

  if (error || !data) {
    return;
  }

  const coverFiles = data
    .filter((item) => item.id !== null && item.name)
    .map((item) => item.name)
    .sort((a, b) => b.localeCompare(a));

  const kept = new Set([currentCoverName]);
  for (const name of coverFiles) {
    if (kept.size >= keepCount) break;
    kept.add(name);
  }

  const toDelete = coverFiles
    .filter((name) => !kept.has(name))
    .map((name) => `${coversPrefix}/${name}`);

  if (toDelete.length === 0) {
    return;
  }

  const { error: removeError } = await supabase.storage.from(bucket).remove(toDelete);
  if (removeError) {
    console.warn(`Warning: failed pruning old covers: ${removeError.message}`);
  } else {
    console.log(`Pruned ${toDelete.length} old cover image(s) under ${coversPrefix}.`);
  }
}

async function triggerRevalidation(slug) {
  const siteUrl = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL)?.trim()?.replace(/\/+$/, "");
  const secret = process.env.REVALIDATE_SECRET?.trim();
  if (!siteUrl || !secret) {
    console.log("Skipping cache revalidation (set SITE_URL and REVALIDATE_SECRET to enable).");
    return;
  }

  try {
    const res = await fetch(`${siteUrl}/api/revalidate-games`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${secret}`,
      },
      body: JSON.stringify({ slug }),
    });

    if (!res.ok) {
      console.warn(`Revalidation returned HTTP ${res.status}: ${await res.text()}`);
      return;
    }

    console.log(`Triggered cache revalidation on ${siteUrl}/api/revalidate-games.`);
  } catch (error) {
    console.warn(`Warning: could not reach ${siteUrl}/api/revalidate-games (${error.message}).`);
  }
}

function createAdminSupabase() {
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const bucket = process.env.SUPABASE_GAMES_BUCKET?.trim() || "powerpoint-games";

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment / .env.local."
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    realtime: { transport: ws },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return { supabase, bucket };
}

async function main() {
  await loadEnvFiles();
  const args = parseArgs(process.argv.slice(2));

  const hasMetadataOrCoverUpdate = Boolean(
    args.cover ||
      args.meta ||
      args.title ||
      args.description ||
      args.alt ||
      args.thumbnail ||
      args.sortOrder !== null
  );

  if (args.help || (!args.slug && !args.source && !hasMetadataOrCoverUpdate)) {
    printHelp();
    process.exit(args.help ? 0 : 1);
  }

  if (!args.slug || !SAFE_SLUG_RE.test(args.slug)) {
    throw new Error('Invalid or missing --slug. Use lowercase kebab-case (e.g. "nhay-theo-nhip-beat").');
  }

  if (!args.source && !hasMetadataOrCoverUpdate) {
    throw new Error(
      "Provide --source <folder-or-zip> for a full upload, or --cover / --meta / --title to update cover & metadata only."
    );
  }

  const timestampSec = Math.floor(Date.now() / 1000);
  const explicitCover = args.cover ? await loadLocalCoverFile(args.cover) : null;
  const explicitManifest = args.meta
    ? await readManifestFile(path.resolve(process.cwd(), args.meta))
    : null;

  // =========================================================================
  // MODE 1: Cover / Metadata-only update (no --source -> skip 54MB re-upload)
  // =========================================================================
  if (!args.source) {
    let optTempDir = null;
    try {
      let coverToUpload = explicitCover;
      let coverOptResult = null;

      if (args.optimize && !args.thumbnail && explicitCover) {
        optTempDir = await fs.mkdtemp(path.join(os.tmpdir(), "ispring-opt-"));
        coverOptResult = await optimizeCoverImage(explicitCover, optTempDir);
        coverToUpload = coverOptResult.file;
      }

      const coverExt = coverToUpload ? coverToUpload.ext : null;
      const coverFileName = coverExt ? `cover-${timestampSec}${coverExt}` : null;
      const coverStorageKey = coverFileName ? `${args.slug}/${COVERS_FOLDER}/${coverFileName}` : null;

      console.log(`Mode:           Cover / Metadata update only (no bundle re-upload)`);
      console.log(`Game slug:      ${args.slug}`);
      console.log(`Optimize:       ${args.optimize ? "enabled (Balanced)" : "disabled (--no-optimize)"}`);
      if (explicitManifest) {
        console.log(`Manifest file:  ${args.meta} (${JSON.stringify(explicitManifest)})`);
      }
      if (args.thumbnail) {
        console.log(`Cover image:    ${args.thumbnail} (from --thumbnail)`);
      } else if (coverToUpload && coverStorageKey) {
        if (coverOptResult?.optimized) {
          const convTag = coverOptResult.convertedToWebp ? " -> WebP" : "";
          console.log(
            `Cover image:    ${explicitCover.relativePath} (${formatBytes(coverOptResult.beforeBytes)} -> ${formatBytes(coverOptResult.afterBytes)}, ${formatSavingsPct(coverOptResult.beforeBytes, coverOptResult.afterBytes)}${convTag}) -> ${coverStorageKey}`
          );
        } else {
          console.log(`Cover image:    ${coverToUpload.relativePath} (${formatBytes(coverToUpload.size)}) -> ${coverStorageKey}`);
        }
        if (coverToUpload.size > RECOMMENDED_COVER_MAX_BYTES) {
          console.warn(
            `Tip: Cover image is ${formatBytes(coverToUpload.size)}. Consider WebP 1280x720 (< 300 KB) for faster page load.`
          );
        }
      }

      if (args.dryRun) {
        console.log("\nDry run mode — no Storage or Database changes made.");
        return;
      }

      const { supabase, bucket } = createAdminSupabase();

      const { data: existingRow, error: fetchError } = await supabase
        .from("powerpoint_games")
        .select("slug, title, description, alt, thumbnail_url, sort_order, is_published")
        .eq("slug", args.slug)
        .maybeSingle();

      if (fetchError) {
        throw new Error(`Failed reading powerpoint_games: ${fetchError.message}`);
      }
      if (!existingRow) {
        throw new Error(
          `Game "${args.slug}" does not exist in powerpoint_games yet. Upload it first with --source <folder-or-zip>.`
        );
      }

      let uploadedCoverUrl = null;
      if (!args.thumbnail && coverToUpload && coverStorageKey) {
        console.log(`\nUploading cover image to "${bucket}/${coverStorageKey}"...`);
        await uploadFileWithRetry(supabase, bucket, coverStorageKey, coverToUpload);
        uploadedCoverUrl = supabase.storage.from(bucket).getPublicUrl(coverStorageKey).data.publicUrl;
      }

      const patch = {
        title: args.title || explicitManifest?.title || existingRow.title,
        description:
          args.description ||
          (explicitManifest?.description !== undefined
            ? explicitManifest.description
            : existingRow.description),
        alt: args.alt || explicitManifest?.alt || existingRow.alt,
        thumbnail_url: args.thumbnail || uploadedCoverUrl || existingRow.thumbnail_url,
        sort_order:
          args.sortOrder ?? explicitManifest?.sortOrder ?? existingRow.sort_order,
        is_published:
          explicitManifest?.isPublished !== undefined
            ? explicitManifest.isPublished
            : existingRow.is_published,
      };

      const { error: updateError } = await supabase
        .from("powerpoint_games")
        .update(patch)
        .eq("slug", args.slug);

      if (updateError) {
        throw new Error(`Failed updating powerpoint_games row: ${updateError.message}`);
      }

      console.log(`\nDatabase updated for "${patch.title}" (/play/${args.slug}).`);
      console.log(`Cover image URL: ${patch.thumbnail_url}`);

      if (coverFileName && uploadedCoverUrl) {
        await pruneOldCovers(supabase, bucket, args.slug, coverFileName, args.keep);
      }

      if (args.revalidate) {
        await triggerRevalidation(args.slug);
      }

      console.log("\nDone!");
      return;
    } finally {
      if (optTempDir) {
        await fs.rm(optTempDir, { recursive: true, force: true }).catch(() => {});
      }
    }
  }

  // =========================================================================
  // MODE 2: Full iSpring package upload (with optional anhnen.* + thongtin.json)
  // =========================================================================
  const version = args.version || `v${timestampSec}`;
  if (!SAFE_VERSION_RE.test(version) || version.includes("..") || version === COVERS_FOLDER) {
    throw new Error(`Invalid --version "${version}".`);
  }

  const resolvedSource = path.resolve(process.cwd(), args.source);
  const sourceStat = await fs.stat(resolvedSource);

  let tempDir = null;
  let optTempDir = null;
  try {
    let packageRoot = resolvedSource;

    if (sourceStat.isFile()) {
      if (!resolvedSource.toLowerCase().endsWith(".zip")) {
        throw new Error("--source file must be a .zip archive or a directory.");
      }
      tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "ispring-game-"));
      const zip = new AdmZip(resolvedSource);
      zip.extractAllTo(tempDir, true);
      packageRoot = await resolveRootDirectory(tempDir);
    } else if (sourceStat.isDirectory()) {
      packageRoot = await resolveRootDirectory(resolvedSource);
    } else {
      throw new Error("--source must be an existing directory or .zip file.");
    }

    const allFiles = await collectFiles(packageRoot);
    if (allFiles.length === 0) {
      throw new Error("No files found inside the provided source.");
    }

    const packageManifestFile = detectManifestInPackage(allFiles);
    const packageManifest = packageManifestFile
      ? await readManifestFile(packageManifestFile.fullPath)
      : null;
    const manifest = { ...(packageManifest || {}), ...(explicitManifest || {}) };

    const packageCoverFile = detectCoverInPackage(allFiles);
    const rawCoverToUpload = !args.thumbnail
      ? explicitCover ||
        (packageCoverFile
          ? { ...packageCoverFile, ext: path.extname(packageCoverFile.relativePath).toLowerCase() }
          : null)
      : null;

    // Exclude thongtin.json and root anhnen.* from the versioned HTML bundle upload
    const excludedRelPaths = new Set();
    if (packageManifestFile) excludedRelPaths.add(packageManifestFile.relativePath.toLowerCase());
    if (packageCoverFile) excludedRelPaths.add(packageCoverFile.relativePath.toLowerCase());

    const rawGameFiles = allFiles.filter((f) => !excludedRelPaths.has(f.relativePath.toLowerCase()));
    if (rawGameFiles.length === 0) {
      throw new Error("No game files found after excluding thongtin.json / anhnen.*.");
    }

    const entryFile = detectEntryFile(rawGameFiles, args.entry || manifest.entryFile || "");
    const rawTotalBytes = rawGameFiles.reduce((sum, file) => sum + file.size, 0);

    let gameFiles = rawGameFiles;
    let coverToUpload = rawCoverToUpload;
    let optResult = null;
    let coverOptResult = null;

    if (args.optimize) {
      optTempDir = await fs.mkdtemp(path.join(os.tmpdir(), "ispring-opt-"));
      optResult = await optimizeGameFiles(rawGameFiles, optTempDir);
      gameFiles = optResult.files;
      if (rawCoverToUpload) {
        coverOptResult = await optimizeCoverImage(rawCoverToUpload, optTempDir);
        coverToUpload = coverOptResult.file;
      }
    }

    const totalBytes = gameFiles.reduce((sum, file) => sum + file.size, 0);
    const storagePrefix = `${args.slug}/${version}`;
    const coverFileName = coverToUpload ? `cover-${timestampSec}${coverToUpload.ext}` : null;
    const coverStorageKey = coverFileName ? `${args.slug}/${COVERS_FOLDER}/${coverFileName}` : null;

    console.log(`\nGame slug:      ${args.slug}`);
    console.log(`Version:        ${version}`);
    console.log(`Storage prefix: ${storagePrefix}`);
    console.log(`Entry HTML:     ${entryFile}`);
    console.log(`Optimize:       ${args.optimize ? "enabled (Balanced)" : "disabled (--no-optimize)"}`);
    if (optResult && totalBytes < rawTotalBytes) {
      console.log(
        `Game files:     ${gameFiles.length} (${formatBytes(rawTotalBytes)} -> ${formatBytes(totalBytes)}, ${formatSavingsPct(rawTotalBytes, totalBytes)})`
      );
    } else {
      console.log(`Game files:     ${gameFiles.length} (${formatBytes(totalBytes)})`);
    }

    if (optResult) {
      printOptimizationSummary(optResult);
    }

    if (packageManifestFile || explicitManifest) {
      const sourceLabel = explicitManifest ? args.meta : packageManifestFile.relativePath;
      console.log(`Metadata JSON:  ${sourceLabel} (excluded from Storage upload)`);
      console.log(`  Resolved:     ${JSON.stringify(manifest)}`);
    } else {
      console.log(`Metadata JSON:  (none) - optional thongtin.json next to ${entryFile}`);
    }

    if (args.thumbnail) {
      console.log(`Cover image:    ${args.thumbnail} (from --thumbnail)`);
    } else if (coverToUpload && coverStorageKey) {
      const origin = explicitCover ? `from --cover` : `detected in package`;
      if (coverOptResult?.optimized) {
        const convTag = coverOptResult.convertedToWebp ? " -> WebP" : "";
        console.log(
          `Cover image:    ${rawCoverToUpload.relativePath} (${formatBytes(coverOptResult.beforeBytes)} -> ${formatBytes(coverOptResult.afterBytes)}, ${formatSavingsPct(coverOptResult.beforeBytes, coverOptResult.afterBytes)}${convTag}, ${origin}) -> ${coverStorageKey}`
        );
      } else {
        console.log(
          `Cover image:    ${coverToUpload.relativePath} (${formatBytes(coverToUpload.size)}, ${origin}) -> ${coverStorageKey}`
        );
      }
      if (coverToUpload.size > RECOMMENDED_COVER_MAX_BYTES) {
        console.warn(
          `Tip: Cover image is ${formatBytes(coverToUpload.size)}. Consider WebP 1280x720 (< 300 KB) for faster page load.`
        );
      }
    } else {
      console.log(
        `Cover image:    (none) - keeps existing cover in DB if already set, or place anhnen.webp next to ${entryFile}`
      );
    }

    if (args.dryRun) {
      const largest = [...gameFiles].sort((a, b) => b.size - a.size).slice(0, 15);
      const dryRunHeading = args.optimize
        ? "\nDry run mode — largest game files after optimization (no upload performed):"
        : "\nDry run mode — largest game files (no upload performed):";
      console.log(dryRunHeading);
      for (const sample of largest) {
        console.log(`  - ${sample.relativePath} (${sample.contentType}, ${formatBytes(sample.size)})`);
      }
      if (gameFiles.length > 15) {
        console.log(`  ... and ${gameFiles.length - 15} more file(s).`);
      }
      return;
    }

    const { supabase, bucket } = createAdminSupabase();

    console.log(`\nUploading ${gameFiles.length} game file(s) to bucket "${bucket}" (concurrency=${args.concurrency})...`);
    let uploaded = 0;

    await runWithConcurrency(gameFiles, args.concurrency, async (file) => {
      const storageKey = `${storagePrefix}/${file.relativePath}`;
      await uploadFileWithRetry(supabase, bucket, storageKey, file);
      uploaded++;
      if (uploaded % 20 === 0 || uploaded === gameFiles.length) {
        console.log(`  Uploaded ${uploaded}/${gameFiles.length} files...`);
      }
    });

    let uploadedCoverUrl = null;
    if (coverToUpload && coverStorageKey) {
      console.log(`Uploading cover image to "${bucket}/${coverStorageKey}"...`);
      await uploadFileWithRetry(supabase, bucket, coverStorageKey, coverToUpload);
      uploadedCoverUrl = supabase.storage.from(bucket).getPublicUrl(coverStorageKey).data.publicUrl;
    }

    const { data: existingRow } = await supabase
      .from("powerpoint_games")
      .select("slug, title, description, alt, thumbnail_url, sort_order, is_published")
      .eq("slug", args.slug)
      .maybeSingle();

    const resolvedTitle = args.title || manifest.title || existingRow?.title || args.slug;
    const resolvedDescription =
      args.description ||
      (manifest.description !== undefined ? manifest.description : existingRow?.description || "");
    const resolvedAlt =
      args.alt || manifest.alt || existingRow?.alt || resolvedTitle;
    const resolvedThumbnailUrl =
      args.thumbnail ||
      uploadedCoverUrl ||
      existingRow?.thumbnail_url ||
      "";
    if (!resolvedThumbnailUrl) {
      console.warn(
        `Warning: No cover image set for "${args.slug}". Place anhnen.webp next to ${entryFile} or run --cover <file>.`
      );
    }

    const record = {
      slug: args.slug,
      title: resolvedTitle,
      description: resolvedDescription,
      alt: resolvedAlt,
      thumbnail_url: resolvedThumbnailUrl,
      entry_file: entryFile,
      storage_prefix: storagePrefix,
      version,
      is_playable: true,
      is_published:
        manifest.isPublished !== undefined
          ? manifest.isPublished
          : existingRow?.is_published ?? true,
      sort_order: args.sortOrder ?? manifest.sortOrder ?? existingRow?.sort_order ?? 10,
    };

    const { error: upsertError } = await supabase
      .from("powerpoint_games")
      .upsert(record, { onConflict: "slug" });

    if (upsertError) {
      throw new Error(`Failed updating powerpoint_games row: ${upsertError.message}`);
    }

    console.log(`\nDatabase updated: "${record.title}" is now playable at /play/${record.slug}`);
    console.log(`Cover image URL:  ${record.thumbnail_url}`);

    await pruneOldVersions(
      supabase,
      bucket,
      args.slug,
      version,
      args.keep,
      record.thumbnail_url
    );

    if (coverFileName && uploadedCoverUrl) {
      await pruneOldCovers(supabase, bucket, args.slug, coverFileName, args.keep);
    }

    if (args.revalidate) {
      await triggerRevalidation(args.slug);
    }

    console.log("\nDone!");
  } finally {
    if (tempDir) {
      await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    }
    if (optTempDir) {
      await fs.rm(optTempDir, { recursive: true, force: true }).catch(() => {});
    }
  }
}

main().catch((error) => {
  console.error(`\nError: ${error.message}`);
  process.exit(1);
});
