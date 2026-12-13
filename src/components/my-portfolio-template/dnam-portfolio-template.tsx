"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import Link from "next/link"
import ThemeToggle from "@/src/components/theme-toggle"
import VisitCounter from "@/src/components/visit-counter"
import { SocialIcon, TechIcon, type SocialIconKey, type TechIconKey } from "./tech-icons"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ScrollToPlugin } from "gsap/ScrollToPlugin"
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin"
import Swiper from "swiper"
import { EffectCoverflow } from "swiper/modules"
import "swiper/css"
import "swiper/css/effect-coverflow"

/* ------------------------------------------------------------------ types */

export type MgnScreen = "cover" | "feed" | "detail" | "stats"
export type MgnDoodle =
  | "guitar" | "dumbbell" | "music" | "plane" | "coffee" | "camera"
  | "plant" | "book" | "headphones" | "globe" | "cat" | "pencil" | "mountain" | "heart"
  | "basketball" | "soccer"

export type MgnProjectPreview = {
  title: string
  src: string
  alt: string
  /** Optional route (e.g. "/play/ai-la-trieu-phu") to open an interactive player in the same tab. */
  href?: string
  /** Optional action label override shown at the bottom-right of the card. */
  actionLabel?: string
  /** Optional status pill shown on the top-right corner of the thumbnail frame. */
  badge?: string
}

export type MgnProjectMoment = {
  src: string
  alt: string
  /** Short handwritten caption shown under the photo (Pangolin font). */
  caption: string
  /** Optional small context label, e.g. class name or activity. */
  tag?: string
  /** Optional CSS object-position inside the 4:3 card frame (default "50% 50%"). */
  position?: string
}

export type MgnProjectAppLesson = {
  tag: string
  title: string
  topic: string
  question: string
  options: { text: string; correct?: boolean }[]
  feedback: string
}

export type MgnProjectAppPreview = {
  brand: string
  context: string
  lessonsLabel: string
  practiceLabel: string
  lessons: MgnProjectAppLesson[]
}

export type MgnProject = {
  name: string
  /** One line for the phone cover screen. */
  tagline?: string
  /** e.g. "UX/UI · Mobile app". */
  kind?: string
  year?: string
  /** A paragraph. *phrase* gets a pen underline, [phrase] a pen oval. */
  summary: string
  /** Concise factual points shown alongside the summary in list layout. */
  highlights?: string[]
  /** Live UI preview for software/web projects in list layout. */
  appPreview?: MgnProjectAppPreview
  /** A handwritten callout next to the summary. */
  challenge?: string
  /** A handwritten aside beside the phones. */
  note?: string
  /** Up to three numbers that count up and get circled. */
  stats?: { value: number; decimals?: number; suffix?: string; label: string }[]
  /** Photos used inside the phone screens, in order. */
  images: string[]
  /** Named previews for the project list. */
  previews?: MgnProjectPreview[]
  /** Stacked Polaroid-style photo cards for teaching moments / galleries. */
  moments?: MgnProjectMoment[]
  /** Which mock screens the three phones show. */
  screens?: MgnScreen[]
  /** The app's own UI colour inside the screens. */
  accent?: string
  /** Sheet colour; defaults alternate night / paper. */
  tone?: "paper" | "night"
  /** A handwritten tag written above its phone on the Projects sheet. */
  tag?: string
  href?: string
}

export type MgnTool = { name: string; mark: string; bg: string; fg: string; note?: string }
export type MgnTechItem = { name: string; icon: TechIconKey; note?: string }
export type MgnTechGroup = { title: string; description?: string; items: MgnTechItem[] }
export type MgnEducation = {
  title: string
  place?: string
  period?: string
  /** One short line on the collapsed card; falls back to `place`. */
  summary?: string
  /** Shown when the card is expanded (hover or click). */
  description?: string
  /** Small chips shown when expanded, e.g. a tech stack. */
  tags?: string[]
  /** Which line of the journey graph this belongs to; default "main". Entries are listed newest first. */
  lane?: "main" | "branch"
  circled?: boolean
}
export type MgnLanguage = { name: string; level: string; value: number }
export type MgnFact = { doodle: MgnDoodle; text: string }
export type MgnTestimonial = {
  /** Featured pull quote; *phrase* gets a pen underline, [phrase] a pen oval. */
  quote: string
  /** Client's full name. */
  name: string
  /** Client's job title / position. */
  role: string
  /** Company or organization name. */
  company: string
  /** Portrait photo URL. */
  avatar?: string
  /** Company logo image URL or custom SVG element. */
  companyLogo?: string | React.ReactNode
  /** Optional short handwritten context label (e.g. project or year). */
  context?: string
}
export type MgnLink = { label: string; href: string; icon?: SocialIconKey }
export type MgnFooterLink = { label: string; section?: MgnSection; href?: string }
export type MgnSystemStatus = { enabled?: boolean; label?: string; state?: "operational" | "degraded" | "maintenance"; showClock?: boolean }
export type MgnSection = "cover" | "hello" | "education" | "skills" | "projects" | "cases" | "testimonials" | "facts" | "thanks"

export type MarginaliaPortfolioTemplateProps = {
  locale?: "en" | "vi"
  name?: string
  role?: string
  year?: string
  location?: string
  /** The giant cover word. */
  title?: string
  /** Middle of the top bar. */
  docLabel?: string
  /** Portrait photo URL; shown in greyscale, colour on hover. */
  portrait?: string
  portraitPosition?: string
  /** Handwritten words around the portrait, each with an arrow pointing in. */
  traits?: string[]
  greeting?: string
  /** *phrase* gets a pen underline, [phrase] a pen oval. */
  bio?: string
  educationIntro?: string
  education?: MgnEducation[]
  /** Legend for the two lines of the journey graph; omit to hide it. */
  educationLanes?: { main: string; branch: string }
  /** What the QR code opens; null hides the code. */
  cvUrl?: string | null
  /** Optional ready-made QR image (e.g. Zalo); shown instead of a generated code. */
  qrImage?: string
  qrLink?: string
  cvNote?: string
  languages?: MgnLanguage[]
  tools?: MgnTool[]
  techGroups?: MgnTechGroup[]
  toolNote?: string
  skillsIntro?: string
  skills?: string[]
  books?: { title: string; color: string }[]
  booksNote?: string
  projectsNote?: string
  projects?: MgnProject[]
  /** List layout shows project descriptions and previews together on one sheet. */
  projectsLayout?: "cards" | "list"
  /** Show the projects sheet with this message when there are no projects. */
  projectsEmptyMessage?: string
  testimonials?: MgnTestimonial[]
  /** A handwritten line beside the Testimonials heading. */
  testimonialsNote?: string
  facts?: MgnFact[]
  /** A handwritten line beside the Fun Facts heading. */
  factsNote?: string
  thanks?: string
  email?: string
  links?: MgnLink[]
  /** The closing letter; blank lines split paragraphs. */
  letter?: string
  signature?: string
  /** Optional custom links shown in row 1 of the two-row footer. */
  footerLinks?: MgnFooterLink[]
  /** Optional configuration for the real-time system status indicator in the footer. */
  footerStatus?: MgnSystemStatus
  /** Show the website visit counter pill in the footer. */
  showVisitCount?: boolean
  /** Which sheets to show, in order. */
  sections?: MgnSection[]
  colors?: { paper?: string; night?: string; ink?: string; pen?: string }
  /** href: a stylesheet for the faces below (null loads nothing). */
  fonts?: { href?: string | null; display?: string; hand?: string; body?: string }
  /** The ink trail on the cover. */
  inkTrail?: boolean
  /** One "screen" of the template — every sheet is at least this tall. */
  height?: string
  className?: string
}

/* ------------------------------------------------------------------ logic */

// #region logic
type Pt = [number, number]

function clamp(v: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, v))
}

/** Deterministic 0..1 noise, so pen marks look the same on every render. */
function rand(seed: number): () => number {
  let s = (Math.floor(seed * 9973) ^ 0x9e3779b9) >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function r1(n: number): string {
  return (Math.round(n * 10) / 10).toString()
}

/** Catmull-Rom through the points, as cubic Béziers. */
function smoothPath(pts: Pt[]): string {
  if (pts.length < 2) return ""
  let d = "M" + r1(pts[0][0]) + " " + r1(pts[0][1])
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] || p2
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += "C" + r1(c1[0]) + " " + r1(c1[1]) + " " + r1(c2[0]) + " " + r1(c2[1]) + " " + r1(p2[0]) + " " + r1(p2[1])
  }
  return d
}

/** A hand-drawn loop around a w×h box: a bit more than one turn, never closed. */
function ovalPath(w: number, h: number, seed: number): string {
  const R = rand(seed)
  const cx = w / 2
  const cy = h / 2
  const rx = Math.max(4, w / 2 - 3)
  const ry = Math.max(4, h / 2 - 3)
  const start = -2.5 + R() * 0.6
  const sweep = Math.PI * 2 * (1.1 + R() * 0.08)
  const n = 30
  const pts: Pt[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const a = start + sweep * t
    // the pen drifts inward as it comes round, so the ends overlap, not meet
    const k = 1.04 - 0.09 * t + (R() - 0.5) * 0.03
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k + (t - 0.5) * 2])
  }
  return smoothPath(pts)
}

/** A quick underline with a short return stroke. */
function underlinePath(w: number, h: number, seed: number): string {
  const R = rand(seed)
  const y = h - 4
  const pts: Pt[] = []
  const n = 8
  for (let i = 0; i <= n; i++) pts.push([2 + ((w - 4) * i) / n, y + Math.sin(i * 1.3 + R() * 2) * 1.4 - i * 0.25])
  const back = 0.35 + R() * 0.25
  const end = pts[pts.length - 1]
  // a tight turn at the end, then a short stroke back under the line
  return (
    smoothPath(pts) +
    "Q" + r1(end[0] + 3) + " " + r1(end[1] + 1.5) + " " + r1(end[0] - 6) + " " + r1(y + 2.6) +
    "L" + r1(w * (1 - back)) + " " + r1(y + 3.2 + R())
  )
}

/** A loose rectangle whose corners overshoot, like a box drawn in two goes. */
function boxPath(w: number, h: number, seed: number): string {
  const R = rand(seed)
  const j = () => (R() - 0.5) * 4
  const o = 6
  return (
    "M" + r1(-o + j()) + " " + r1(2 + j()) + "L" + r1(w + o + j()) + " " + r1(j()) +
    "M" + r1(w - 2 + j()) + " " + r1(-o + j()) + "L" + r1(w + j()) + " " + r1(h + o + j()) +
    "M" + r1(w + o + j()) + " " + r1(h - 2 + j()) + "L" + r1(-o + j()) + " " + r1(h + j()) +
    "M" + r1(2 + j()) + " " + r1(h + o + j()) + "L" + r1(j()) + " " + r1(-o + j())
  )
}

/** A curved arrow from a to b, bent sideways by `bend` × its length. */
function arrowPaths(a: Pt, b: Pt, bend: number, head = 9): { shaft: string; head: string } {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const len = Math.hypot(dx, dy) || 1
  const c: Pt = [(a[0] + b[0]) / 2 - (dy / len) * len * bend, (a[1] + b[1]) / 2 + (dx / len) * len * bend]
  const shaft = "M" + r1(a[0]) + " " + r1(a[1]) + "Q" + r1(c[0]) + " " + r1(c[1]) + " " + r1(b[0]) + " " + r1(b[1])
  const ang = Math.atan2(b[1] - c[1], b[0] - c[0])
  const s = 0.5
  const h1: Pt = [b[0] - Math.cos(ang - s) * head, b[1] - Math.sin(ang - s) * head]
  const h2: Pt = [b[0] - Math.cos(ang + s) * head, b[1] - Math.sin(ang + s) * head]
  return {
    shaft,
    head: "M" + r1(h1[0]) + " " + r1(h1[1]) + "L" + r1(b[0]) + " " + r1(b[1]) + "L" + r1(h2[0]) + " " + r1(h2[1]),
  }
}

/** The two shapes a heading underline morphs between: zig-zag → swoosh. Same point count. */
function underlineMorph(w: number, seed: number): { from: string; to: string } {
  const R = rand(seed)
  const n = 14
  const zig: Pt[] = []
  const swoosh: Pt[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    zig.push([4 + (w - 8) * t, 12 + (i % 2 ? -7 : 7) * (0.6 + R() * 0.5)])
    swoosh.push([4 + (w - 8) * t, 15 - Math.sin(t * Math.PI) * 6 - t * 4])
  }
  return { from: smoothPath(zig), to: smoothPath(swoosh) }
}

/** A four-point sparkle, as one closed path (also the morph source for the heart). */
function sparklePath(cx: number, cy: number, r: number): string {
  const k = r * 0.22
  return (
    "M" + r1(cx) + " " + r1(cy - r) +
    "C" + r1(cx + k * 0.4) + " " + r1(cy - k) + " " + r1(cx + k) + " " + r1(cy - k * 0.4) + " " + r1(cx + r) + " " + r1(cy) +
    "C" + r1(cx + k) + " " + r1(cy + k * 0.4) + " " + r1(cx + k * 0.4) + " " + r1(cy + k) + " " + r1(cx) + " " + r1(cy + r) +
    "C" + r1(cx - k * 0.4) + " " + r1(cy + k) + " " + r1(cx - k) + " " + r1(cy + k * 0.4) + " " + r1(cx - r) + " " + r1(cy) +
    "C" + r1(cx - k) + " " + r1(cy - k * 0.4) + " " + r1(cx - k * 0.4) + " " + r1(cy - k) + " " + r1(cx) + " " + r1(cy - r) + "Z"
  )
}

function heartPath(cx: number, cy: number, r: number): string {
  const s = r / 10
  const p = (x: number, y: number) => r1(cx + x * s) + " " + r1(cy + y * s)
  return (
    "M" + p(0, -3.5) +
    "C" + p(2, -9) + " " + p(10, -8) + " " + p(10, -2) +
    "C" + p(10, 3) + " " + p(4, 6.5) + " " + p(0, 10) +
    "C" + p(-4, 6.5) + " " + p(-10, 3) + " " + p(-10, -2) +
    "C" + p(-10, -8) + " " + p(-2, -9) + " " + p(0, -3.5) + "Z"
  )
}

export type Mark = { text: string; mark: "" | "under" | "oval" }

/** "plain *under* and [oval]" → runs. Unclosed markers stay literal. */
function parseMarks(s: string): Mark[] {
  const out: Mark[] = []
  const re = /\*([^*]+)\*|\[([^\]]+)\]/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(s))) {
    if (m.index > last) out.push({ text: s.slice(last, m.index), mark: "" })
    out.push(m[1] != null ? { text: m[1], mark: "under" } : { text: m[2], mark: "oval" })
    last = m.index + m[0].length
  }
  if (last < s.length) out.push({ text: s.slice(last), mark: "" })
  return out
}

function formatCount(v: number, decimals: number): string {
  return decimals > 0 ? v.toFixed(decimals) : Math.round(v).toLocaleString("en-US")
}

/** Where the deck card i sits before the deal: a loose, seeded pile. */
function pileOffset(i: number, n: number): { x: number; y: number; r: number } {
  const R = rand(i + 7)
  return { x: (R() - 0.5) * 40, y: (R() - 0.5) * 30 - (n - i) * 2, r: (R() - 0.5) * 28 }
}

/** Deal the visible card first, then move the others into their layout positions. */
function dealFromPile(timeline: gsap.core.Timeline, cards: HTMLElement[]) {
  cards.forEach((card, i) => {
    const deck = card.parentElement!
    const offset = pileOffset(i, cards.length)
    timeline.fromTo(
      card,
      {
        x: () => (deck.clientWidth - card.offsetWidth) / 2 - card.offsetLeft + offset.x,
        y: () => (deck.clientHeight - card.offsetHeight) / 2 - card.offsetTop + offset.y,
        rotation: offset.r,
        scale: 0.9,
      },
      { x: 0, y: 0, rotation: 0, scale: 1, duration: 1, ease: "power2.inOut" },
      0.25 + (cards.length - 1 - i) * 0.14,
    )
  })
}

/** Where the orbiting star is at phase t (0..1) on a tilted ellipse; front = in front of the letter. */
function orbitPoint(t: number, rx: number, ry: number, tilt: number): { x: number; y: number; front: boolean } {
  const a = t * Math.PI * 2
  const x0 = Math.cos(a) * rx
  const y0 = Math.sin(a) * ry
  const c = Math.cos(tilt)
  const s = Math.sin(tilt)
  return { x: x0 * c - y0 * s, y: x0 * s + y0 * c, front: Math.sin(a) > 0 }
}

/** A slightly wobbly horizontal pen line from x1 to x2. */
function handLine(x1: number, x2: number, y: number, seed: number): string {
  const R = rand(seed)
  const n = Math.max(2, Math.round((x2 - x1) / 22))
  const pts: Pt[] = []
  for (let i = 0; i <= n; i++) pts.push([x1 + ((x2 - x1) * i) / n, y + (R() - 0.5) * 3])
  return smoothPath(pts)
}

function pad2(n: number): string {
  return (n < 10 ? "0" : "") + n
}

/** True for colours light enough to need dark text on top. */
function isLight(hex: string): boolean {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return false
  const h = m[1].length === 3 ? m[1].split("").map((c) => c + c).join("") : m[1]
  const v = parseInt(h, 16)
  const lum = (0.299 * ((v >> 16) & 255) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255)) / 255
  return lum > 0.62
}

// ---- QR code: byte mode, error level M, versions 1–6 (up to 106 bytes).
const QR_EXP: number[] = []
const QR_LOG: number[] = []
;(function initGF() {
  let x = 1
  for (let i = 0; i < 255; i++) {
    QR_EXP[i] = x
    QR_LOG[x] = i
    x <<= 1
    if (x & 256) x ^= 0x11d
  }
  for (let i = 255; i < 512; i++) QR_EXP[i] = QR_EXP[i - 255]
})()

function gfMul(a: number, b: number): number {
  return a && b ? QR_EXP[QR_LOG[a] + QR_LOG[b]] : 0
}

function rsRemainder(data: number[], n: number): number[] {
  let gen = [1]
  for (let i = 0; i < n; i++) {
    const next = new Array(gen.length + 1).fill(0)
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j]
      next[j + 1] ^= gfMul(gen[j], QR_EXP[i])
    }
    gen = next
  }
  const res = new Array(n).fill(0)
  for (const d of data) {
    const f = d ^ res[0]
    res.shift()
    res.push(0)
    for (let j = 0; j < n; j++) res[j] ^= gfMul(gen[j + 1], f)
  }
  return res
}

function utf8(s: string): number[] {
  const out: number[] = []
  for (const ch of s) {
    const c = ch.codePointAt(0) || 0
    if (c < 0x80) out.push(c)
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63))
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63))
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63))
  }
  return out
}

// [data codewords per block, EC codewords per block, blocks] at level M
const QR_M = [[0, 0, 0], [16, 10, 1], [28, 16, 1], [44, 26, 1], [32, 18, 2], [43, 24, 2], [27, 16, 4]]

function qrMask(m: number, x: number, y: number): boolean {
  switch (m) {
    case 0: return (x + y) % 2 === 0
    case 1: return y % 2 === 0
    case 2: return x % 3 === 0
    case 3: return (x + y) % 3 === 0
    case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0
    case 5: return ((x * y) % 2) + ((x * y) % 3) === 0
    case 6: return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0
    default: return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0
  }
}

function qrPenalty(g: boolean[][]): number {
  const n = g.length
  let p = 0
  let dark = 0
  for (let a = 0; a < n; a++) {
    for (const horiz of [true, false]) {
      let run = 1
      for (let b = 1; b <= n; b++) {
        const same = b < n && (horiz ? g[a][b] === g[a][b - 1] : g[b][a] === g[b - 1][a])
        if (same) run++
        else {
          if (run >= 5) p += run - 2
          run = 1
        }
      }
      for (let b = 0; b + 10 < n; b++) {
        let s = ""
        for (let k = 0; k < 11; k++) s += (horiz ? g[a][b + k] : g[b + k][a]) ? "1" : "0"
        if (s === "10111010000" || s === "00001011101") p += 40
      }
    }
  }
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (g[y][x]) dark++
      if (x < n - 1 && y < n - 1 && g[y][x] === g[y][x + 1] && g[y][x] === g[y + 1][x] && g[y][x] === g[y + 1][x + 1]) p += 3
    }
  p += Math.floor(Math.abs((dark * 20) / (n * n) - 10)) * 10
  return p
}

/** The QR module grid for `text` (true = dark), or null when it is too long. */
function qrMatrix(text: string): boolean[][] | null {
  const bytes = utf8(text)
  let ver = 1
  while (ver <= 6 && 12 + bytes.length * 8 > QR_M[ver][0] * QR_M[ver][2] * 8) ver++
  if (ver > 6) return null
  const [per, ecn, blocks] = QR_M[ver]
  const cap = per * blocks
  const bits: number[] = []
  const put = (v: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((v >>> i) & 1)
  }
  put(4, 4)
  put(bytes.length, 8)
  for (const b of bytes) put(b, 8)
  put(0, Math.min(4, cap * 8 - bits.length))
  while (bits.length % 8) bits.push(0)
  const data: number[] = []
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2))
  for (let pad = 0xec; data.length < cap; pad ^= 0xec ^ 0x11) data.push(pad)
  const dataBlocks: number[][] = []
  const ecBlocks: number[][] = []
  for (let b = 0; b < blocks; b++) {
    const chunk = data.slice(b * per, (b + 1) * per)
    dataBlocks.push(chunk)
    ecBlocks.push(rsRemainder(chunk, ecn))
  }
  const stream: number[] = []
  for (let i = 0; i < per; i++) for (const blk of dataBlocks) stream.push(blk[i])
  for (let i = 0; i < ecn; i++) for (const blk of ecBlocks) stream.push(blk[i])

  const size = 17 + ver * 4
  const mods: boolean[][] = []
  const fn: boolean[][] = []
  for (let y = 0; y < size; y++) {
    mods.push(new Array(size).fill(false))
    fn.push(new Array(size).fill(false))
  }
  const set = (x: number, y: number, v: boolean) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return
    mods[y][x] = v
    fn[y][x] = true
  }
  for (const [fx, fy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy))
        set(fx + dx, fy + dy, d !== 2 && d !== 4)
      }
  }
  for (let i = 8; i < size - 8; i++) {
    set(6, i, i % 2 === 0)
    set(i, 6, i % 2 === 0)
  }
  if (ver > 1) {
    const c = size - 7
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++) set(c + dx, c + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
  }
  const drawFormat = (mask: number) => {
    const d = mask // level M is 00
    let rem = d
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
    const f = ((d << 10) | rem) ^ 0x5412
    const bit = (i: number) => ((f >>> i) & 1) === 1
    for (let i = 0; i <= 5; i++) set(8, i, bit(i))
    set(8, 7, bit(6))
    set(8, 8, bit(7))
    set(7, 8, bit(8))
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i))
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i))
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i))
    set(8, size - 8, true)
  }
  drawFormat(0)
  let i = 0
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let vert = 0; vert < size; vert++)
      for (let j = 0; j < 2; j++) {
        const x = right - j
        const y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert
        if (!fn[y][x] && i < stream.length * 8) {
          mods[y][x] = ((stream[i >>> 3] >>> (7 - (i & 7))) & 1) === 1
          i++
        }
      }
  }
  let best: boolean[][] = mods
  let bestScore = Infinity
  for (let m = 0; m < 8; m++) {
    drawFormat(m)
    const g = mods.map((row, y) => row.map((v, x) => (fn[y][x] ? v : v !== qrMask(m, x, y))))
    const score = qrPenalty(g)
    if (score < bestScore) {
      bestScore = score
      best = g
    }
  }
  return best
}
// #endregion logic

/* ---------------------------------------------------------------- content */

// #region content
const DEFAULT_FONT =
  "https://fonts.googleapis.com/css2?family=Caveat:wght@400;500;600;700&family=DM+Serif+Display:ital@0;1&family=Poppins:wght@300;400;500;600&display=swap"

const DEFAULT_PROJECTS: MgnProject[] = []

const DEFAULTS = {
  name: "",
  role: "",
  year: "",
  location: "",
  title: "Portfolio",
  docLabel: "",
  portrait: "",
  traits: [] as string[],
  greeting: "",
  bio: "",
  educationIntro: "",
  education: [] as MgnEducation[],
  cvUrl: null as string | null,
  cvNote: "",
  languages: [] as MgnLanguage[],
  tools: [] as MgnTool[],
  toolNote: "",
  skillsIntro: "",
  skills: [] as string[],
  books: [] as { title: string; color: string }[],
  booksNote: "",
  projectsNote: "",
  facts: [] as MgnFact[],
  factsNote: "",
  testimonials: [] as MgnTestimonial[],
  testimonialsNote: "",
  thanks: "",
  email: "",
  links: [] as MgnLink[],
  letter: "",
  sections: ["cover", "hello", "education", "skills", "projects", "cases", "testimonials", "facts", "thanks"] as MgnSection[],
}

const LABELS = {
  en: {
    sections: { cover: "cover", hello: "hello", education: "education", skills: "skills", projects: "projects", cases: "case studies", testimonials: "testimonials", facts: "fun facts", thanks: "thank you" },
    contents: "Contents",
    skipToContent: "Skip to main content",
    darkMode: "Dark mode",
    switchToLight: "Switch to light mode",
    switchToDark: "Switch to dark mode",
    menuLabel: null,
    close: "close ×",
    scroll: "scroll",
    viewWork: "View projects",
    openCv: "Open my CV",
    scan: "scan me",
    languages: "Languages",
    toolkitNote: "there's plenty more in my toolkit",
    projectsHeading: "Projects.",
    openProject: (name: string) => `Open the ${name} case study`,
    challenge: "my challenge:",
    visitProject: "see the full case study",
    viewPreview: "View preview for",
    previewAction: "Expand",
    previewsHint: "drag or swipe to browse",
    goToPreview: (n: number, title: string) => `View item ${n}: ${title}`,
    openOriginal: "Open full image",
    prevPreview: "Previous slide",
    nextPreview: "Next slide",
    closePreview: "Close preview",
    momentsHint: "drag or swipe to flip",
    prevMoment: "Previous photo",
    nextMoment: "Next photo",
    goToMoment: (n: number) => `View photo ${n}`,
    expandMoment: "Expand",
    correctAnswer: "Correct",
    tryAgainAnswer: "Try another choice",
    selectAnswerHint: "Choose an answer to check your result.",
    factsHeading: "Fun Facts",
    testimonialsHeading: "Testimonials",
    prevTestimonial: "Previous testimonial",
    nextTestimonial: "Next testimonial",
    goToTestimonial: (n: number) => `Go to testimonial ${n}`,
    drawAgain: "draw again",
    contact: "Get in touch:",
    sendEmail: "Send email",
    copyEmail: "Copy",
    copied: "copied!",
    backToTop: "back to top",
    allRightsReserved: "All rights reserved.",
    statusOperational: "All systems operational",
    statusOffline: "Connection offline",
    statusMaintenance: "Scheduled maintenance",
    footerNavLabel: "Footer navigation",
  },
  vi: {
    sections: { cover: "mở đầu", hello: "giới thiệu", education: "hành trình", skills: "công nghệ", projects: "giảng dạy", cases: "chi tiết", testimonials: "lời chứng thực", facts: "sở thích", thanks: "kết nối" },
    contents: "Mục lục",
    skipToContent: "Chuyển tới nội dung chính",
    darkMode: "Giao diện tối",
    switchToLight: "Chuyển sang giao diện sáng",
    switchToDark: "Chuyển sang giao diện tối",
    menuLabel: "Mục lục",
    close: "Đóng ×",
    scroll: "Cuộn xuống",
    viewWork: "Xem mục giảng dạy",
    openCv: "Mở CV của tôi",
    scan: "Quét mã",
    languages: "Ngoại ngữ",
    toolkitNote: "",
    projectsHeading: "Giảng dạy",
    openProject: (name: string) => `Tìm hiểu ${name}`,
    challenge: "Thử thách của tôi",
    visitProject: "Xem chi tiết",
    viewPreview: "Xem ảnh",
    previewAction: "Xem lớn",
    previewsHint: "kéo hoặc vuốt để chọn game",
    goToPreview: (n: number, title: string) => `Xem trò chơi số ${n}: ${title}`,
    openOriginal: "Mở ảnh gốc",
    prevPreview: "Ảnh trước",
    nextPreview: "Ảnh tiếp theo",
    closePreview: "Đóng xem trước",
    momentsHint: "kéo hoặc vuốt để lật ảnh",
    prevMoment: "Ảnh trước",
    nextMoment: "Ảnh tiếp theo",
    goToMoment: (n: number) => `Xem ảnh số ${n}`,
    expandMoment: "Xem lớn",
    correctAnswer: "Chính xác",
    tryAgainAnswer: "Thử chọn đáp án khác",
    selectAnswerHint: "Chọn một đáp án để kiểm tra kết quả.",
    factsHeading: "Sở thích",
    testimonialsHeading: "Lời chứng thực",
    prevTestimonial: "Lời chứng thực trước",
    nextTestimonial: "Lời chứng thực tiếp theo",
    goToTestimonial: (n: number) => `Xem lời chứng thực số ${n}`,
    drawAgain: "vẽ lại",
    contact: "Email công việc",
    sendEmail: "Gửi email",
    copyEmail: "Sao chép email",
    copied: "Đã sao chép",
    backToTop: "Về đầu trang",
    allRightsReserved: "Bảo lưu mọi quyền.",
    statusOperational: "Hệ thống hoạt động ổn định",
    statusOffline: "Mất kết nối mạng",
    statusMaintenance: "Đang bảo trì hệ thống",
    footerNavLabel: "Liên kết chân trang",
  },
}
type MgnLabels = (typeof LABELS)[keyof typeof LABELS]
// #endregion content

/* ------------------------------------------------------------------ style */

const CSS = `
.mgn-root{position:relative;container-type:inline-size;isolation:isolate;overflow-x:clip;background:var(--mgn-paper);color:var(--mgn-ink);font-family:var(--mgn-body);font-weight:500;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;--mgn-success:#22a06b;--mgn-success-soft:#4fa876;--mgn-danger:#d4706a;--mgn-warning:#e2b768;--mgn-branch:#d0803f;--mgn-focus-ring:#93c5fd}
.mgn-root *,.mgn-root *::before,.mgn-root *::after{box-sizing:border-box}
.mgn-root :where(img){max-width:none;display:block}
.mgn-root :where(button){font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
.mgn-root :where(a){color:inherit;text-decoration:none}
.mgn-root :focus-visible{outline:2px dashed var(--mgn-pen);outline-offset:4px;border-radius:6px}

.mgn-display{font-family:var(--mgn-display);font-weight:500;line-height:.92;letter-spacing:-.012em}
.mgn-hand{font-family:var(--mgn-hand);color:var(--mgn-pen-ink);font-weight:500;line-height:1.02}
.mgn-p{font-size:clamp(1.0625rem,1.25cqi,1.25rem);font-weight:400;line-height:1.68;color:var(--fg);text-wrap:pretty}
.mgn-muted{color:var(--muted)}
.mgn-h2{font-size:clamp(2.625rem,7.2cqi,7rem);line-height:1.04;margin:0;color:var(--fg);text-wrap:balance}
.mgn-skip{position:fixed;left:16px;top:12px;z-index:120;display:inline-flex;align-items:center;min-height:44px;padding:8px 16px;border-radius:999px;background:var(--mgn-pen-ink);color:#fff;font-size:.9375rem;font-weight:500;box-shadow:0 12px 28px -10px rgba(0,0,0,.45);transform:translateY(-150%);opacity:0;pointer-events:none;transition:transform .2s ease,opacity .2s ease}
.mgn-skip:focus-visible{transform:translateY(0);opacity:1;pointer-events:auto;outline:2px dashed var(--mgn-paper);outline-offset:3px}
:root[data-theme=dark] .mgn-skip{background:var(--mgn-pen-night);color:var(--theme-page,#101316)}

.mgn-sheet{position:relative;isolation:isolate;display:flex;flex-direction:column;justify-content:center;min-height:var(--mgn-h);padding:clamp(76px,8cqi,130px) clamp(18px,5.2cqi,92px) clamp(56px,6cqi,100px);color:var(--fg)}
.mgn-sheet[data-tone=paper]{--fg:var(--mgn-ink);--muted:var(--theme-muted,color-mix(in oklab,var(--mgn-ink) 68%,var(--mgn-paper)));--rule:color-mix(in oklab,var(--fg) 16%,var(--mgn-paper));--mgn-surface-base:var(--mgn-paper);background:var(--mgn-paper)}
.mgn-sheet[data-tone=night]{--fg:var(--theme-body,#ecebe7);--mgn-pen:var(--mgn-pen-night);--mgn-pen-ink:var(--mgn-pen-night);--muted:var(--theme-muted,color-mix(in oklab,#ecebe7 62%,var(--mgn-night)));--rule:color-mix(in oklab,var(--fg) 16%,var(--theme-page,var(--mgn-night)));--mgn-surface-base:var(--theme-page,var(--mgn-night));isolation:isolate}
:root[data-theme=dark] .mgn-sheet{--mgn-pen:var(--mgn-pen-night);--mgn-pen-ink:var(--mgn-pen-night)}
:root[data-theme=dark] .mgn-sheet :is(.mgn-display,.mgn-edu-t,.mgn-langs h3,.mgn-tech-group-title,.mgn-tech-name,.mgn-testi-quote,.mgn-testi-name,.mgn-testi-company-name,.mgn-foot-wordmark){color:var(--theme-heading)}
.mgn-sheet>*{width:100%}
.mgn-sheet-bg{position:absolute;inset:0;z-index:-1;background:var(--theme-page,var(--mgn-night));pointer-events:none}
.mgn-grain{position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:.5;mix-blend-mode:multiply;background-image:radial-gradient(color-mix(in oklab,var(--mgn-ink) 9%,transparent) .6px,transparent .7px);background-size:5px 5px}
.mgn-sheet[data-tone=night] .mgn-grain{mix-blend-mode:screen;background-image:radial-gradient(rgba(255,255,255,.05) .6px,transparent .7px)}

.mgn-mk{position:relative;display:inline-block;white-space:normal}
.mgn-mark{position:absolute;overflow:visible;pointer-events:none;fill:none;stroke:var(--mgn-pen);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.mgn-draw{stroke-dasharray:1;stroke-dashoffset:0}
.mgn-ink{fill:none;stroke:var(--mgn-pen);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
.mgn-write,.mgn-card-write{display:inline-block}
.mgn-note-swap{display:inline-block;animation:mgn-swap .45s cubic-bezier(.2,.8,.2,1)}
@keyframes mgn-swap{from{opacity:0;transform:translateY(8px) rotate(-1deg)}}

.mgn-split{display:inline}
.mgn-w{display:inline-block;white-space:nowrap}
.mgn-c{display:inline-block;overflow:hidden;padding:.42em .08em .22em;margin:-.42em -.08em -.22em}
.mgn-ci{display:inline-block;will-change:transform}

.mgn-hd{position:relative;display:inline-block}
.mgn-uline{display:block;width:min(70%,320px);height:auto;aspect-ratio:300/26;margin-top:.1em}
.mgn-uline path{fill:none;stroke:var(--mgn-pen);stroke-width:2.2;stroke-linecap:round}

/* chrome */
.mgn-top{position:sticky;top:0;height:0;z-index:50;pointer-events:none}
.mgn-bar{position:absolute;left:0;right:0;top:0;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:14px;padding:8px clamp(18px,5.2cqi,92px);color:var(--mgn-ink);background:color-mix(in oklab,var(--mgn-paper) 84%,transparent);border-bottom:1px solid color-mix(in oklab,var(--mgn-ink) 12%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);font-size:14px;letter-spacing:.06em;pointer-events:auto;transition:background-color .25s,color .25s,border-color .25s}
:root[data-theme=dark] .mgn-bar{color:var(--theme-heading,#f1f4f6);background:color-mix(in oklab,var(--theme-surface,#282d32) 86%,transparent);border-bottom-color:rgba(241,244,246,.12)}
.mgn-bar-right{justify-self:end;display:flex;align-items:center;gap:12px;min-width:0}
.mgn-bar-name{white-space:nowrap}
.mgn-bar-btn{position:relative;display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:4px 12px;letter-spacing:.06em;touch-action:manipulation}
.mgn-bar-btn-icon{width:15px;height:15px;flex:none;opacity:.82}
.mgn-root :is(.mgn-bar-btn,.mgn-theme-toggle):focus-visible{outline-color:var(--mgn-pen)}
.mgn-bar-btn .mgn-mark{stroke:currentColor;opacity:0;transition:opacity .25s}
.mgn-bar-btn:hover .mgn-mark,.mgn-bar-btn:focus-visible .mgn-mark{opacity:1}
.mgn-bar-sec{font-family:var(--mgn-hand);font-size:19px;line-height:1.12;letter-spacing:0;min-width:0;text-align:right}
.mgn-bar-right .mgn-theme-toggle{display:grid;place-items:center;flex:none;width:44px;height:44px;border:1px solid color-mix(in srgb,currentColor 42%,transparent);border-radius:50%;touch-action:manipulation}
.mgn-bar-right .mgn-theme-toggle:hover,.mgn-bar-right .mgn-theme-toggle:active{background:color-mix(in srgb,currentColor 20%,transparent)}
.mgn-theme-toggle svg{width:22px;height:22px}
.mgn-theme-toggle .mgn-theme-sun,:root[data-theme=dark] .mgn-theme-toggle .mgn-theme-moon{display:none}
:root[data-theme=dark] .mgn-theme-toggle .mgn-theme-sun{display:block}
.mgn-progress{position:absolute;left:0;right:0;bottom:0;height:2px;background:var(--mgn-pen);transform-origin:0 50%;transform:scaleX(0);opacity:.78}
.mgn-hold{position:sticky;top:0;height:0;z-index:60}
.mgn-index{position:absolute;left:0;right:0;top:0;height:var(--mgn-h);background:var(--theme-surface,var(--mgn-paper));color:var(--mgn-ink);display:flex;flex-direction:column;justify-content:safe center;padding:70px clamp(18px,5.2cqi,92px) 32px;overflow:auto;overscroll-behavior:contain;clip-path:circle(0% at 50% 0%);visibility:hidden;transition:clip-path .5s cubic-bezier(.7,0,.2,1),visibility 0s .5s}
:root[data-theme=dark] .mgn-index{--mgn-pen:var(--mgn-pen-night);--mgn-pen-ink:var(--mgn-pen-night)}
.mgn-index[data-open=true]{clip-path:circle(150% at 50% 0%);visibility:visible;transition:clip-path .8s cubic-bezier(.7,0,.2,1),visibility 0s}
.mgn-index[data-open=true]:has(:focus-visible),.mgn-top:has(:focus-visible)+.mgn-hold .mgn-index[data-open=false]{transition:none}
.mgn-index ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-flow:column;grid-template-rows:repeat(var(--rows),auto);gap:clamp(4px,.8cqi,12px) clamp(24px,4cqi,64px)}
.mgn-index li button{display:flex;align-items:baseline;min-height:44px;padding-block:5px;gap:clamp(12px,2cqi,30px);font-family:var(--mgn-display);font-size:clamp(1.625rem,3.8cqi,3.75rem);line-height:1.12;text-align:left;color:var(--mgn-ink)}
.mgn-index li button[aria-current=location]{color:var(--mgn-pen-ink)}
.mgn-index li button small{font-family:var(--mgn-hand);font-size:.38em;color:var(--mgn-pen-ink);min-width:2.2ch}
.mgn-index li button .mgn-mk .mgn-draw{stroke-dashoffset:1;transition:stroke-dashoffset .55s cubic-bezier(.6,0,.2,1)}
.mgn-index li button:hover .mgn-draw,.mgn-index li button:focus-visible .mgn-draw,.mgn-index li button[aria-current=location] .mgn-draw{stroke-dashoffset:0}
.mgn-index-close{position:absolute;top:8px;right:clamp(18px,5.2cqi,92px);display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding-inline:12px;font-size:1rem;color:var(--mgn-pen-ink)}
.mgn-index-foot{margin-top:clamp(24px,4cqi,56px);font-size:14px;letter-spacing:.06em;color:var(--theme-body,color-mix(in oklab,var(--mgn-ink) 68%,var(--mgn-paper)))}

/* cover */
.mgn-cover{display:grid;place-items:center;overflow:hidden;padding-top:60px;touch-action:pan-y}
.mgn-canvas{position:absolute;inset:0;width:100%;height:100%;max-width:none;pointer-events:none;z-index:3}
.mgn-cover-in{position:relative;display:flex;flex-direction:column;align-items:center}
.mgn-title{display:flex;white-space:nowrap;font-size:clamp(50px,19cqi,350px);color:var(--fg);margin:0;position:relative;z-index:1}
.mgn-l{position:relative;display:inline-block;will-change:transform}
.mgn-lc{display:inline-block;overflow:hidden;padding:.28em .06em .2em;margin:-.28em -.06em -.2em}
.mgn-li{display:inline-block}
.mgn-orbit{position:absolute;left:50%;top:60%;width:0;height:0;pointer-events:none}
.mgn-orbit svg{position:absolute;overflow:visible;left:0;top:0}
.mgn-orbit-back{z-index:-999}
.mgn-star{position:absolute;left:0;top:0;width:0;height:0;z-index:2}
.mgn-star svg{position:absolute;left:-14px;top:-14px;width:28px;height:28px;overflow:visible}
.mgn-star path{fill:var(--mgn-pen);stroke:none}
.mgn-sig{position:absolute;right:-1%;top:-.55em;transform:rotate(-7deg);font-size:clamp(30px,4.4cqi,72px);white-space:nowrap;cursor:default;z-index:2}
.mgn-sig-arrow{position:absolute;right:calc(100% - .55em);top:.5em;width:2.3em;height:auto;aspect-ratio:150/110;stroke-width:2.1}
.mgn-pill-wrap{position:relative;margin-top:clamp(8px,1.2cqi,18px);align-self:flex-end;margin-right:6%}
.mgn-pill{position:relative;display:inline-block;padding:.32em 1.1em .36em;border:1.5px solid currentColor;border-radius:999px;font-size:clamp(14px,1.35cqi,19px);font-weight:600;letter-spacing:.02em;color:var(--fg)}
.mgn-cover-in .mgn-cover-cta{display:inline-flex;align-items:center;gap:9px;min-height:44px;margin-top:clamp(24px,3cqi,42px);padding:10px 20px;border-radius:999px;background:var(--mgn-pen-ink);color:#fff;font-size:.95rem;font-weight:500;touch-action:manipulation;transition:transform .22s cubic-bezier(.2,.8,.2,1),background-color .2s,box-shadow .22s}
.mgn-cover-cta svg{width:16px;height:16px;flex:none;transition:transform .2s cubic-bezier(.2,.8,.2,1)}
.mgn-cover-cta:hover,.mgn-cover-cta:focus-visible{transform:translateY(-2px);background:var(--mgn-ink);box-shadow:0 14px 28px -16px color-mix(in oklab,var(--mgn-pen) 75%,transparent)}
.mgn-cover-cta:hover svg,.mgn-cover-cta:focus-visible svg{transform:translateX(3px)}
.mgn-cover-cta:active{transform:translateY(0) scale(.98)}
:root[data-theme=dark] .mgn-cover-in .mgn-cover-cta{background:var(--mgn-pen-night);color:var(--theme-page,#101316)}
:root[data-theme=dark] .mgn-cover-cta:hover,:root[data-theme=dark] .mgn-cover-cta:focus-visible{background:var(--theme-heading,#f1f4f6)}
.mgn-cover-meta{position:absolute;left:clamp(18px,5.2cqi,92px);right:clamp(18px,5.2cqi,92px);bottom:clamp(20px,3cqi,40px);width:auto;display:flex;justify-content:space-between;align-items:flex-end;gap:clamp(8px,2cqi,16px);font-size:14px;letter-spacing:.06em;color:var(--muted)}
.mgn-hint{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 6px;font-family:var(--mgn-hand);font-size:clamp(16px,4cqi,22px);letter-spacing:0;color:var(--mgn-pen-ink);white-space:nowrap;touch-action:manipulation;transition:opacity .2s,transform .2s}
.mgn-hint:hover,.mgn-hint:focus-visible{opacity:.85;transform:translateY(2px)}
.mgn-hint svg{width:22px;height:40px;animation:mgn-bob 2.2s ease-in-out infinite}
@keyframes mgn-bob{0%,100%{transform:translateY(-3px)}50%{transform:translateY(5px)}}

/* hello */
.mgn-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(32px,6cqi,110px);align-items:center;max-width:1500px;margin:0 auto}
.mgn-traits{position:relative;width:100%;max-width:560px;aspect-ratio:500/520;margin:0 auto}
.mgn-traits>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.mgn-portrait{position:absolute;left:27%;top:17%;width:46%;height:66%}
.mgn-portrait-img{position:absolute;inset:0;overflow:hidden;border-radius:4px;background:color-mix(in oklab,var(--mgn-ink) 10%,var(--mgn-paper))}
.mgn-portrait-img img{width:100%;height:100%;max-width:none;object-fit:cover;object-position:var(--mgn-portrait-position,center);filter:grayscale(1) contrast(1.05);transform:scale(1.04);transition:filter .7s ease,transform 1.2s cubic-bezier(.2,.7,.2,1)}
.mgn-portrait:hover .mgn-portrait-img img{filter:grayscale(0) contrast(1);transform:scale(1.09)}
@media (hover:none){.mgn-portrait-img img,.mgn-testi-avatar-img img{filter:grayscale(0) contrast(1)}}
.mgn-trait{position:absolute;transform:translate(-50%,-50%);font-size:clamp(17px,1.9cqi,27px);white-space:nowrap}
.mgn-hello-copy .mgn-h2{font-size:clamp(2.875rem,7.4cqi,7rem)}
.mgn-hello-copy .mgn-p{max-width:60ch;margin-top:clamp(18px,2.4cqi,34px);text-align:start}

/* education */
.mgn-edu{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:clamp(32px,6cqi,110px);max-width:1500px;margin:0 auto;align-items:start}
.mgn-edu>:only-child,.mgn-skills-top>:only-child{grid-column:1/-1}
.mgn-edu-intro{max-width:46ch;margin-top:clamp(14px,2cqi,28px)}
.mgn-edu-t{font-weight:500;font-size:clamp(14px,1.2cqi,18px)}

/* journey timeline: summary cards on a two-line graph, details open on hover or click */
.mgn-tl-legend{list-style:none;padding:0;margin:clamp(18px,2.4cqi,32px) 0 0;display:flex;flex-wrap:wrap;gap:8px 22px;font-size:14px;color:var(--muted)}
.mgn-tl-legend li{display:inline-flex;align-items:center;gap:8px}
.mgn-tl-legend li::before{content:"";width:18px;border-top:3px solid var(--lane);border-radius:3px}
.mgn-tl-legend [data-lane=main]{--lane:var(--mgn-pen)}
.mgn-tl-legend [data-lane=branch]{--lane:var(--mgn-tl-branch,var(--mgn-branch))}
.mgn-tl{--k:1;--mx:calc(14px*var(--k));--bx:calc(47px*var(--k));--main:var(--mgn-pen);--branch:var(--mgn-tl-branch,var(--mgn-branch));--tl-bg:var(--theme-page,var(--mgn-paper));list-style:none;padding:0;margin:clamp(22px,3cqi,44px) 0 0}
.mgn-tl-item{display:grid;grid-template-columns:calc(62px*var(--k)) minmax(0,1fr)}
.mgn-tl-graph{position:relative;align-self:stretch}
.mgn-tl-line{position:absolute;top:0;bottom:0;width:2px;transform-origin:50% 0}
.mgn-tl-line[data-lane=main]{left:calc(var(--mx) - 1px);background:var(--main)}
.mgn-tl-line[data-lane=branch]{left:calc(var(--bx) - 1px);background:var(--branch)}
.mgn-tl-item[data-first] .mgn-tl-line[data-lane=main]{top:29px}
.mgn-tl-item[data-last] .mgn-tl-line[data-lane=main]{bottom:calc(100% - 29px)}
.mgn-tl-item[data-merge] .mgn-tl-line[data-lane=branch]{top:62px}
.mgn-tl-curve{position:absolute;top:0;left:0;width:calc(55px*var(--k));height:62px;overflow:visible}
.mgn-tl-curve path{fill:none;stroke:var(--branch);stroke-width:2;stroke-dasharray:1;stroke-dashoffset:0}
.mgn-tl-node{position:absolute;top:23px;left:calc(var(--mx) - 6px);width:12px;height:12px;border:2px solid var(--main);border-radius:50%;background:var(--tl-bg)}
.mgn-tl-item[data-lane=branch] .mgn-tl-node{left:calc(var(--bx) - 6px);border-color:var(--branch)}
.mgn-tl-item[data-merge] .mgn-tl-node{top:21px;left:calc(var(--mx) - 8px);width:16px;height:16px;background:var(--main);box-shadow:inset 0 0 0 2px var(--tl-bg)}
.mgn-tl-card{--lane:var(--main);position:relative;margin:0 0 clamp(12px,1.4cqi,18px);border:1px solid var(--rule);border-radius:clamp(16px,1.6cqi,22px);background:color-mix(in oklab,var(--fg) 4%,var(--tl-bg));transition:border-color .3s,background .3s,box-shadow .3s}
.mgn-tl-item[data-lane=branch] .mgn-tl-card{--lane:var(--branch)}
.mgn-tl-item[data-last] .mgn-tl-card{margin-bottom:0}
.mgn-tl-card[data-open=true],.mgn-tl-card[data-more=true]:hover{border-color:color-mix(in oklab,var(--lane) 60%,var(--rule));background:color-mix(in oklab,var(--fg) 7%,var(--tl-bg));box-shadow:0 18px 40px -28px color-mix(in oklab,var(--lane) 70%,transparent)}
.mgn-tl-head{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:16px;width:100%;padding:clamp(18px,2.2cqi,32px) clamp(18px,2.6cqi,36px);text-align:left;border-radius:inherit;touch-action:manipulation}
.mgn-root button.mgn-tl-head{cursor:pointer}
.mgn-root div.mgn-tl-head{cursor:default}
.mgn-root .mgn-tl-head:focus-visible{border-radius:inherit;outline-offset:-5px}
.mgn-tl-period{display:block;font-size:13px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
.mgn-tl-title{display:block;margin-top:8px;font-weight:600;font-size:clamp(1.125rem,1.9cqi,1.6rem);line-height:1.25;color:var(--fg);text-wrap:balance}
.mgn-tl-sum{display:block;margin-top:6px;font-size:clamp(.95rem,1.15cqi,1.0625rem);font-weight:400;line-height:1.5;color:var(--muted);text-wrap:pretty}
.mgn-tl-chev{display:grid;place-items:center;width:36px;height:36px;border:1px solid var(--rule);border-radius:50%;color:var(--muted);transition:transform .4s cubic-bezier(.2,.8,.2,1),color .3s,border-color .3s}
.mgn-tl-chev svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mgn-tl-card[data-open=true] .mgn-tl-chev{transform:rotate(180deg);color:var(--lane);border-color:currentColor}
.mgn-tl-more{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s cubic-bezier(.2,.8,.2,1)}
.mgn-tl-card[data-open=true] .mgn-tl-more{grid-template-rows:1fr}
.mgn-tl-more-in{min-height:0;overflow:hidden}
.mgn-tl-more-body{margin:0 clamp(18px,2.6cqi,36px);padding:16px 0 clamp(18px,2.2cqi,28px);border-top:1px solid var(--rule);opacity:0;transform:translateY(-8px);transition:opacity .35s,transform .45s cubic-bezier(.2,.8,.2,1)}
.mgn-tl-card[data-open=true] .mgn-tl-more-body{opacity:1;transform:none;transition-delay:.08s}
.mgn-tl-place{margin:0 0 8px;font-size:.9rem;color:var(--muted)}
.mgn-tl-desc{max-width:62ch;margin:0}
.mgn-tl-tags{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:14px 0 0}
.mgn-tl-tags li{padding:3px 12px;border:1px solid color-mix(in oklab,var(--lane) 55%,transparent);border-radius:999px;font-size:13px;color:var(--fg)}
.mgn-qr-wrap{position:relative;display:grid;grid-template-columns:auto 1fr;gap:clamp(16px,2.4cqi,36px);align-items:center}
.mgn-qr{position:relative;display:block;width:clamp(120px,13cqi,190px);padding:10px;background:#fff;border-radius:10px;box-shadow:0 18px 40px -22px rgba(0,0,0,.35);transform:rotate(-2deg);transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.mgn-qr:hover{transform:rotate(0deg) scale(1.06)}
.mgn-qr svg,.mgn-qr img{display:block;width:100%;height:auto;aspect-ratio:1;object-fit:contain}
.mgn-qr-tag{position:absolute;left:8px;top:-22px;font-family:var(--mgn-hand);font-size:17px;color:var(--mgn-pen-ink)}
.mgn-cvnote{position:relative;font-size:clamp(24px,2.6cqi,38px);max-width:7em;text-wrap:balance}
.mgn-cvnote svg{display:block;width:clamp(60px,6cqi,90px);height:auto;aspect-ratio:90/60;margin:0 0 6px -6px}
.mgn-langs{margin-top:clamp(40px,5cqi,80px)}
.mgn-langs h3{font-family:var(--mgn-display);font-weight:500;font-size:clamp(30px,3.6cqi,56px);margin:0 0 clamp(14px,1.8cqi,24px);color:var(--fg)}
.mgn-lang{display:grid;grid-template-columns:minmax(0,auto) auto minmax(80px,1fr);align-items:center;gap:14px;padding:10px 0;border-top:1px solid var(--rule);font-size:clamp(13px,1.05cqi,15px)}
.mgn-lang b{font-weight:500}
.mgn-lang svg{width:100%;height:16px;overflow:visible}

/* skills */
.mgn-skills{max-width:1500px;margin:0 auto}
.mgn-skills-top{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:clamp(32px,6cqi,110px);align-items:end}
.mgn-tools{position:relative;display:flex;flex-wrap:wrap;gap:clamp(10px,1.2cqi,16px);margin-top:clamp(26px,3cqi,44px);padding:14px 18px;width:max-content;max-width:100%}
.mgn-tool{position:relative;width:clamp(48px,4.6cqi,64px);aspect-ratio:1;border-radius:24%;display:grid;place-items:center;font-weight:600;font-size:clamp(16px,1.6cqi,22px);letter-spacing:-.02em;box-shadow:0 10px 22px -14px rgba(0,0,0,.6);transition:transform .45s cubic-bezier(.2,.9,.2,1.3);font-family:var(--mgn-body)}
.mgn-tool:hover,.mgn-tool:focus-visible,.mgn-tool[data-on=true]{transform:translateY(-8px) rotate(-6deg) scale(1.08)}
.mgn-tool-note{min-height:2.2em;margin-top:6px;font-size:clamp(20px,2cqi,28px);padding-left:18px}
.mgn-books{position:relative;justify-self:center;width:min(100%,360px)}
.mgn-books>svg{display:block;width:100%;height:auto;overflow:visible}
.mgn-books-note{position:absolute;right:-4%;top:-6%;font-size:clamp(20px,2.1cqi,30px);transform:rotate(6deg);text-align:right;width:7em}
.mgn-skills-low{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:clamp(32px,6cqi,110px);margin-top:clamp(40px,5cqi,80px);align-items:start}
.mgn-skill-list{list-style:none;margin:0;padding:0;columns:2;column-gap:clamp(20px,3cqi,48px)}
.mgn-skill-list li{position:relative;padding:7px 0 7px 18px;break-inside:avoid;font-size:clamp(13px,1.1cqi,16px);border-bottom:1px solid var(--rule);transition:color .3s,padding .3s}
.mgn-skill-list li::before{content:"";position:absolute;left:2px;top:50%;width:6px;height:6px;border-radius:50%;background:var(--fg);transform:translateY(-50%);transition:background .3s,transform .3s}
.mgn-skill-list li:hover{padding-left:24px;color:var(--mgn-pen-ink)}
.mgn-skill-list li:hover::before{background:var(--mgn-pen);transform:translateY(-50%) scale(1.5)}
.mgn-more{display:flex;align-items:center;gap:14px;margin-top:clamp(26px,3cqi,40px);font-size:clamp(20px,2cqi,28px)}
.mgn-more svg{width:clamp(56px,5cqi,74px);height:auto;flex:none}
.mgn-tech-head{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;flex-wrap:wrap}
.mgn-tech-intro{max-width:48ch;margin:clamp(14px,2cqi,24px) 0 0}
.mgn-tech-note{min-height:2.2em;max-width:34ch;text-align:right;font-size:clamp(20px,2cqi,28px);line-height:1.15;text-wrap:balance}
.mgn-tech-groups{display:grid;gap:clamp(28px,3.8cqi,48px);margin-top:clamp(28px,4cqi,52px)}
.mgn-tech-group{display:grid;grid-template-columns:minmax(220px,.56fr) minmax(0,1.44fr);gap:clamp(20px,4cqi,56px);align-items:start;border-top:1px solid var(--rule);padding-top:clamp(24px,3.2cqi,42px)}
.mgn-tech-group-head{min-width:0}
.mgn-tech-index{display:block;font-size:clamp(18px,1.7cqi,24px);line-height:1.1}
.mgn-tech-group-title{margin:8px 0 0;font-family:var(--mgn-display);font-weight:500;font-size:clamp(1.625rem,2.7cqi,2.5rem);line-height:1.12;letter-spacing:-.012em;color:var(--fg);text-wrap:balance}
.mgn-tech-group-desc{margin:10px 0 0;max-width:34ch;font-size:clamp(.92rem,1.05cqi,1rem);font-weight:400;line-height:1.55;color:var(--muted);text-wrap:pretty}
.mgn-tech-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(140px,14.5cqi,176px),1fr));gap:clamp(10px,1.1cqi,14px)}
.mgn-tech-card{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;padding:11px 13px;border:1px solid var(--rule);border-radius:14px;background:color-mix(in oklab,var(--fg) 3.5%,var(--theme-page,var(--mgn-paper)));text-align:left;cursor:pointer;touch-action:manipulation;transition:transform .24s cubic-bezier(.2,.8,.2,1),border-color .24s,background-color .24s,box-shadow .24s}
.mgn-tech-card:hover,.mgn-tech-card:focus-visible,.mgn-tech-card[data-on=true]{transform:translateY(-3px);border-color:color-mix(in oklab,var(--mgn-pen) 65%,var(--rule));background:color-mix(in oklab,var(--fg) 7%,var(--theme-page,var(--mgn-paper)));box-shadow:0 14px 28px -22px color-mix(in oklab,var(--mgn-pen) 75%,transparent)}
.mgn-tech-icon{width:34px;height:34px;flex:none;display:grid;place-items:center;padding:5px;border-radius:9px;background:color-mix(in oklab,var(--fg) 5.5%,transparent);color:var(--fg)}
.mgn-tech-icon svg{display:block;width:100%;height:100%}
.mgn-tech-name{min-width:0;font-size:clamp(.875rem,1cqi,.95rem);font-weight:500;line-height:1.25;color:var(--fg)}
.mgn-tech-inline-note{display:block;margin-top:14px;padding:10px 14px;border:1px solid color-mix(in oklab,var(--mgn-pen) 40%,var(--rule));border-radius:10px;background:color-mix(in oklab,var(--mgn-pen) 8%,transparent);font-size:clamp(1.0625rem,1.25cqi,1.25rem);line-height:1.3;animation:mgn-swap .32s cubic-bezier(.2,.8,.2,1)}

/* projects deal */
.mgn-deal{display:block;height:calc(var(--mgn-h) * 2.3);padding:0}
.mgn-deal-stage{position:sticky;top:0;height:var(--mgn-h);min-height:560px;display:flex;flex-direction:column;padding:clamp(70px,7.5cqi,120px) clamp(18px,5.2cqi,92px) clamp(30px,4cqi,60px);overflow:hidden}
.mgn-deal-head{display:flex;justify-content:space-between;align-items:flex-start;gap:24px}
.mgn-deal-note{position:relative;font-size:clamp(20px,2.1cqi,30px);max-width:12em;text-align:right;transform:rotate(-3deg);margin-top:.6em}
.mgn-projects-empty{max-width:1500px;margin:0 auto}
.mgn-projects-empty .mgn-p{max-width:50ch;margin:clamp(16px,2cqi,28px) 0 0}
.mgn-projects-list{max-width:1500px;margin:0 auto}
.mgn-projects-list-head{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;flex-wrap:wrap}
.mgn-projects-list-note{margin:0;max-width:34ch;font-size:clamp(.9375rem,1.05cqi,1.0625rem);font-weight:400;line-height:1.55;color:color-mix(in oklab,var(--fg) 84%,transparent)}
.mgn-project-entries{display:grid;gap:clamp(40px,5.2cqi,72px);margin-top:clamp(32px,4cqi,56px)}
.mgn-project-entry{display:grid;grid-template-columns:minmax(260px,.68fr) minmax(0,1.32fr);gap:clamp(24px,4.5cqi,64px);align-items:start;border-top:1px solid var(--rule);padding-top:clamp(28px,3.6cqi,48px)}
.mgn-project-entry[data-media=false]{grid-template-columns:minmax(0,1fr)}
.mgn-project-meta{min-width:0}
.mgn-project-kicker{display:flex;align-items:center;gap:10px;margin:0 0 12px;font-size:.875rem;font-weight:500;line-height:1.4;color:color-mix(in oklab,var(--fg) 82%,transparent)}
.mgn-project-num{font-variant-numeric:tabular-nums;color:var(--mgn-pen-ink)}
.mgn-project-name{font-size:clamp(2rem,3.1cqi,3.125rem);line-height:1.08;letter-spacing:-.015em;margin:0;color:var(--theme-heading,var(--fg));text-wrap:balance}
.mgn-project-entry .mgn-p{max-width:48ch;margin:16px 0 0;font-size:clamp(1rem,1.1cqi,1.125rem);font-weight:400;line-height:1.68;color:var(--fg)}
.mgn-project-facts{list-style:none;margin:24px 0 0;padding:0;border-top:1px solid var(--rule);max-width:44ch}
.mgn-project-facts li{padding:11px 0;border-bottom:1px solid var(--rule);font-size:.9375rem;font-weight:400;line-height:1.48;color:color-mix(in oklab,var(--fg) 88%,transparent)}
.mgn-project-action{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin-top:24px;padding:10px 18px;border:1px solid color-mix(in oklab,var(--fg) 28%,transparent);border-radius:8px;font-size:.9375rem;font-weight:500;color:var(--theme-heading,var(--fg));transition:transform 150ms cubic-bezier(.2,.8,.2,1),border-color 150ms cubic-bezier(.2,.8,.2,1),background-color 150ms cubic-bezier(.2,.8,.2,1)}
.mgn-project-action svg{width:16px;height:16px;flex:none;transition:transform 150ms cubic-bezier(.2,.8,.2,1)}
.mgn-project-media{min-width:0;width:100%}

/* software live app-frame preview */
.mgn-app-frame{border:1px solid color-mix(in oklab,var(--fg) 18%,transparent);border-radius:12px;overflow:hidden;background:color-mix(in oklab,var(--fg) 4%,var(--theme-page,#1b1c20));color:var(--fg)}
.mgn-app-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-bottom:1px solid var(--rule);background:color-mix(in oklab,var(--fg) 5%,transparent)}
.mgn-app-bar-left{display:flex;align-items:center;gap:10px;min-width:0}
.mgn-app-dots{display:flex;gap:6px;flex:none}
.mgn-app-dots span{width:8px;height:8px;border-radius:50%;background:color-mix(in oklab,var(--fg) 24%,transparent)}
.mgn-app-brand{font-size:.875rem;font-weight:600;color:var(--theme-heading,var(--fg));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mgn-app-context{font-size:.8125rem;color:color-mix(in oklab,var(--fg) 70%,transparent);white-space:nowrap}
.mgn-app-body{display:grid;grid-template-columns:minmax(0,.92fr) minmax(0,1.08fr)}
.mgn-app-pane{padding:18px;min-width:0}
.mgn-app-pane+.mgn-app-pane{border-left:1px solid var(--rule)}
.mgn-app-label{margin:0 0 12px;font-size:.8125rem;font-weight:500;color:color-mix(in oklab,var(--fg) 68%,transparent)}
.mgn-app-lessons{display:grid;gap:8px}
.mgn-app-lesson{display:flex;flex-direction:column;align-items:flex-start;gap:3px;width:100%;min-height:44px;padding:10px 12px;border:1px solid transparent;border-radius:8px;text-align:left;background:transparent;transition:background-color 150ms cubic-bezier(.2,.8,.2,1),border-color 150ms cubic-bezier(.2,.8,.2,1),transform 120ms cubic-bezier(.2,.8,.2,1)}
.mgn-app-lesson[aria-pressed=true]{background:color-mix(in oklab,var(--fg) 9%,transparent);border-color:color-mix(in oklab,var(--fg) 22%,transparent)}
.mgn-app-lesson-tag{font-size:.8125rem;color:color-mix(in oklab,var(--fg) 68%,transparent)}
.mgn-app-lesson-title{font-size:.9375rem;font-weight:500;line-height:1.35;color:var(--theme-heading,var(--fg))}
.mgn-app-lesson-topic{font-size:.8125rem;line-height:1.4;color:color-mix(in oklab,var(--fg) 70%,transparent)}
.mgn-app-question{margin:0 0 14px;font-size:1rem;font-weight:500;line-height:1.5;color:var(--theme-heading,var(--fg))}
.mgn-app-options{display:grid;gap:8px}
.mgn-app-option{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:44px;padding:10px 12px;border:1px solid var(--rule);border-radius:8px;text-align:left;font-size:.9375rem;line-height:1.4;color:var(--fg);background:color-mix(in oklab,var(--fg) 3%,transparent);transition:background-color 150ms cubic-bezier(.2,.8,.2,1),border-color 150ms cubic-bezier(.2,.8,.2,1),transform 120ms cubic-bezier(.2,.8,.2,1)}
.mgn-app-option[data-state=correct]{border-color:var(--mgn-success-soft);background:color-mix(in oklab,var(--mgn-success-soft) 16%,transparent);color:var(--theme-heading,var(--fg))}
.mgn-app-option[data-state=wrong]{border-color:var(--mgn-danger);background:color-mix(in oklab,var(--mgn-danger) 14%,transparent)}
.mgn-app-badge{flex:none;font-size:.8125rem;font-weight:600}
.mgn-app-feedback{margin:14px 0 0;min-height:2.4em;font-size:.875rem;line-height:1.5;color:color-mix(in oklab,var(--fg) 78%,transparent)}

/* 3D coverflow game previews carousel */
.mgn-coverflow{width:100%;min-width:0;user-select:none}
.mgn-coverflow-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 6px}
.mgn-coverflow-hint{display:inline-flex;align-items:center;gap:8px;font-family:var(--mgn-hand);font-size:clamp(1.0625rem,1.35cqi,1.3125rem);line-height:1.15;color:var(--mgn-pen-ink);transform:rotate(-1.5deg)}
.mgn-coverflow-hint svg{width:22px;height:14px;flex:none;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;opacity:.88}
.mgn-coverflow-swiper{width:100%;padding:22px 0 38px;isolation:isolate;-webkit-mask-image:linear-gradient(to right,transparent 0%,#000 5.5%,#000 94.5%,transparent 100%);mask-image:linear-gradient(to right,transparent 0%,#000 5.5%,#000 94.5%,transparent 100%)}
.mgn-coverflow-swiper[data-single="true"]{-webkit-mask-image:none;mask-image:none;padding:10px 0 18px}
.mgn-coverflow-swiper .swiper-wrapper{box-sizing:content-box;align-items:stretch}
.mgn-coverflow-swiper:not(.swiper-initialized) .swiper-wrapper{justify-content:center;gap:16px}
.mgn-coverflow-slide{width:clamp(250px,60%,400px);height:auto;border-radius:14px;box-shadow:0 14px 28px -18px rgba(0,0,0,.5);transition:box-shadow 300ms ease}
.mgn-coverflow-slide.swiper-slide-active{box-shadow:0 28px 54px -20px rgba(0,0,0,.72),0 10px 24px -12px rgba(0,0,0,.5)}
.mgn-coverflow-slide .swiper-slide-shadow-left,.mgn-coverflow-slide .swiper-slide-shadow-right{border-radius:14px}
.mgn-coverflow-slide .swiper-slide-shadow-left{background-image:linear-gradient(to left,rgba(0,0,0,.58),rgba(0,0,0,.06))}
.mgn-coverflow-slide .swiper-slide-shadow-right{background-image:linear-gradient(to right,rgba(0,0,0,.58),rgba(0,0,0,.06))}
.mgn-preview-card{display:flex;flex-direction:column;width:100%;height:100%;border:1px solid var(--rule);border-radius:14px;overflow:hidden;background:color-mix(in oklab,var(--fg) 5%,var(--mgn-surface-base,var(--theme-page,var(--mgn-night))));text-align:left;text-decoration:none;color:inherit;-webkit-user-drag:none;transition:border-color 220ms cubic-bezier(.2,.8,.2,1),background-color 220ms cubic-bezier(.2,.8,.2,1)}
.mgn-coverflow-slide.swiper-slide-active .mgn-preview-card{border-color:color-mix(in oklab,var(--mgn-pen) 54%,var(--rule));background:color-mix(in oklab,var(--fg) 8%,var(--mgn-surface-base,var(--theme-page,var(--mgn-night))))}
.mgn-coverflow-slide .mgn-preview-card:focus-visible{outline:2px dashed var(--mgn-pen);outline-offset:-4px;border-radius:14px}
.mgn-preview-frame{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;background:var(--theme-page,#18191d)}
.mgn-preview-frame::before{content:"";position:absolute;inset:0;z-index:0;background:linear-gradient(110deg,color-mix(in oklab,var(--fg) 6%,transparent) 25%,color-mix(in oklab,var(--fg) 14%,transparent) 50%,color-mix(in oklab,var(--fg) 6%,transparent) 75%);background-size:200% 100%;animation:mgn-shimmer 1.6s ease-in-out infinite;transition:opacity 240ms ease}
.mgn-preview-frame[data-loaded=true]::before{animation:none;opacity:0}
@keyframes mgn-shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
.mgn-preview-frame img{z-index:1;object-fit:cover;pointer-events:none;-webkit-user-drag:none;transition:transform 600ms cubic-bezier(.2,.8,.2,1)}
.mgn-preview-badge{position:absolute;top:10px;right:10px;z-index:2;display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:.8125rem;font-weight:500;line-height:1.2;letter-spacing:.01em;background:rgba(16,19,22,.78);color:#f1f4f6;border:1px solid rgba(241,244,246,.2);backdrop-filter:blur(6px)}
.mgn-preview-badge-dot{width:6px;height:6px;border-radius:999px;background:var(--mgn-success-soft);flex:none}
.mgn-preview-badge[data-status="pending"] .mgn-preview-badge-dot{background:var(--mgn-warning)}
.mgn-preview-body{display:flex;align-items:center;justify-content:space-between;gap:12px;flex:1;min-height:58px;padding:14px 16px;border-top:1px solid var(--rule)}
.mgn-preview-title{min-width:0;font-size:1rem;font-weight:500;line-height:1.35;color:var(--theme-heading,var(--fg));text-decoration:underline;text-decoration-color:transparent;text-underline-offset:4px;transition:text-decoration-color 150ms cubic-bezier(.2,.8,.2,1)}
.mgn-preview-action{display:inline-flex;align-items:center;gap:6px;flex:none;font-size:.8125rem;font-weight:500;color:color-mix(in oklab,var(--fg) 82%,transparent);transition:color 180ms ease}
.mgn-coverflow-slide.swiper-slide-active .mgn-preview-action{color:var(--mgn-pen-ink)}
.mgn-preview-action svg{width:14px;height:14px;transition:transform 150ms cubic-bezier(.2,.8,.2,1)}
.mgn-coverflow-nav{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-top:2px}
.mgn-coverflow-dots{display:flex;align-items:center;gap:0;flex-wrap:wrap}
.mgn-coverflow-dot{display:grid;place-items:center;min-width:28px;min-height:44px;padding:0 3px;touch-action:manipulation}
.mgn-coverflow-dot span{display:block;width:8px;height:8px;border-radius:999px;background:color-mix(in oklab,var(--fg) 26%,transparent);transition:width .32s cubic-bezier(.2,.8,.2,1),background-color .25s}
.mgn-coverflow-dot:hover span,.mgn-coverflow-dot:focus-visible span{background:color-mix(in oklab,var(--mgn-pen) 74%,transparent)}
.mgn-coverflow-dot[aria-current="true"] span{width:24px;background:var(--mgn-pen)}
.mgn-coverflow-controls{display:flex;align-items:center;gap:10px;margin-left:auto}
.mgn-coverflow-count{font-variant-numeric:tabular-nums;font-size:.9375rem;color:var(--muted);margin-right:4px}
.mgn-coverflow-btn{display:grid;place-items:center;width:44px;height:44px;border:1px solid var(--rule);border-radius:50%;background:color-mix(in oklab,var(--fg) 4%,transparent);color:var(--fg);touch-action:manipulation;transition:transform .2s cubic-bezier(.2,.8,.2,1),border-color .2s,background-color .2s,color .2s}
.mgn-coverflow-btn svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.mgn-coverflow-btn:hover,.mgn-coverflow-btn:focus-visible{transform:translateY(-2px);border-color:var(--mgn-pen);background:color-mix(in oklab,var(--mgn-pen) 14%,transparent);color:var(--mgn-pen-ink)}
.mgn-coverflow-btn:active{transform:translateY(1px) scale(.96)}

/* stacked Polaroid-style photo moments deck */
.mgn-moments{--mgn-card-bg:#f3f1eb;--mgn-card-bg-2:#e7e4dc;--mgn-card-bg-3:#dbd7cd;--mgn-card-border:rgba(36,36,38,.14);--mgn-card-ink:#242426;--mgn-card-pen:#4f55cc;--mgn-card-tag-bg:rgba(79,85,204,.09);--mgn-card-tag-border:rgba(79,85,204,.24);--mgn-card-well:#d6d3ca;--mgn-card-shadow:0 24px 48px -20px rgba(0,0,0,.58),0 8px 18px -8px rgba(0,0,0,.38);--mgn-card-shadow-back:0 16px 32px -18px rgba(0,0,0,.48);width:min(100%,560px);margin:0 auto;user-select:none}
:root[data-theme=dark] .mgn-moments{--mgn-card-bg:#1d2126;--mgn-card-bg-2:#171b20;--mgn-card-bg-3:#13161b;--mgn-card-border:rgba(241,244,246,.14);--mgn-card-ink:#f1f4f6;--mgn-card-pen:var(--mgn-pen-night,#b1adff);--mgn-card-tag-bg:rgba(177,173,255,.1);--mgn-card-tag-border:rgba(177,173,255,.26);--mgn-card-well:#111418;--mgn-card-shadow:0 26px 52px -20px rgba(0,0,0,.82),0 10px 22px -10px rgba(0,0,0,.62);--mgn-card-shadow-back:0 18px 34px -18px rgba(0,0,0,.7)}
.mgn-moments-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 12px;padding-inline:clamp(10px,2.2cqi,22px)}
.mgn-moments-hint{display:inline-flex;align-items:center;gap:8px;font-family:var(--mgn-hand);font-size:clamp(1.0625rem,1.35cqi,1.3125rem);line-height:1.15;color:var(--mgn-pen-ink);transform:rotate(-1.5deg)}
.mgn-moments-hint svg{width:22px;height:14px;flex:none;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;opacity:.88}
.mgn-deck-stage{position:relative;padding:6px clamp(12px,2.6cqi,26px) 32px;touch-action:pan-y}
.mgn-deck-stack{position:relative;width:100%}
.mgn-deck-sizer{visibility:hidden;pointer-events:none;margin:0}
.mgn-moment-card{margin:0;display:flex;flex-direction:column;padding:clamp(10px,1.5cqi,14px) clamp(10px,1.5cqi,14px) 0;border:1px solid var(--mgn-card-border);border-radius:12px;background:var(--mgn-card-bg);color:var(--mgn-card-ink);box-shadow:var(--mgn-card-shadow);backface-visibility:hidden;-webkit-backface-visibility:hidden}
.mgn-deck-card{position:absolute;inset:0;transform-origin:50% 62%;will-change:transform,opacity;transition:transform 360ms cubic-bezier(.22,.88,.32,1),opacity 320ms cubic-bezier(.22,.88,.32,1),background-color 320ms ease,box-shadow 320ms ease}
.mgn-deck-card[data-depth="1"]{background:var(--mgn-card-bg-2);box-shadow:var(--mgn-card-shadow-back)}
.mgn-deck-card[data-depth="2"],.mgn-deck-card[data-depth="3"]{background:var(--mgn-card-bg-3);box-shadow:var(--mgn-card-shadow-back)}
.mgn-deck-card[data-top="true"]{cursor:grab}
.mgn-deck-card[data-dragging="true"]{cursor:grabbing;transition:none}
.mgn-deck-card[data-passive="true"]{pointer-events:none}
.mgn-deck-card[data-anim="leave"]{pointer-events:none;transition:none;animation:mgn-card-leave 340ms cubic-bezier(.22,.88,.32,1) forwards}
.mgn-deck-card[data-anim="return"]{transition:none;animation:mgn-card-return 360ms cubic-bezier(.22,.88,.32,1) both}
@keyframes mgn-card-leave{from{opacity:1;transform:translate3d(var(--leave-x,0px),var(--leave-y,0px),0) rotate(var(--leave-r,0deg))}to{opacity:0;transform:translate3d(calc(var(--leave-dir,-1) * 108%),-16px,0) rotate(calc(var(--leave-dir,-1) * 12deg))}}
@keyframes mgn-card-return{from{opacity:var(--enter-o,0);transform:translate3d(var(--enter-x,-88%),var(--enter-y,-12px),0) rotate(var(--enter-r,-10deg)) scale(.97)}to{opacity:1;transform:translate3d(0,0,0) rotate(0deg) scale(1)}}
.mgn-moment-photo{position:relative;width:100%;aspect-ratio:4/3;border-radius:7px;overflow:hidden;background:var(--mgn-card-well);border:1px solid color-mix(in oklab,var(--mgn-card-ink) 9%,transparent)}
.mgn-moment-photo::before{content:"";position:absolute;inset:0;z-index:0;background:linear-gradient(110deg,color-mix(in oklab,var(--mgn-card-ink) 6%,transparent) 25%,color-mix(in oklab,var(--mgn-card-ink) 13%,transparent) 50%,color-mix(in oklab,var(--mgn-card-ink) 6%,transparent) 75%);background-size:200% 100%;animation:mgn-shimmer 1.6s ease-in-out infinite;transition:opacity 240ms ease}
.mgn-moment-photo[data-loaded="true"]::before{animation:none;opacity:0}
.mgn-moment-photo img{z-index:1;object-fit:cover;pointer-events:none;-webkit-user-drag:none;transition:transform 520ms cubic-bezier(.2,.8,.2,1)}
.mgn-moment-expand{position:absolute;top:10px;right:10px;z-index:3;display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:6px 11px;border-radius:999px;font-family:var(--mgn-body);font-size:.8125rem;font-weight:500;line-height:1.1;background:rgba(16,19,22,.74);color:#f1f4f6;border:1px solid rgba(241,244,246,.22);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);transition:transform 160ms cubic-bezier(.2,.8,.2,1),background-color 160ms ease,border-color 160ms ease}
.mgn-moment-expand svg{width:14px;height:14px;flex:none}
.mgn-moment-foot{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;min-height:66px;padding:13px 4px 16px}
.mgn-moment-caption{margin:0;font-family:var(--mgn-hand);font-size:clamp(1.125rem,1.45cqi,1.375rem);line-height:1.22;color:var(--mgn-card-ink);text-wrap:pretty}
.mgn-moment-tag{flex:none;display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;border:1px solid var(--mgn-card-tag-border);background:var(--mgn-card-tag-bg);font-family:var(--mgn-body);font-size:.75rem;font-weight:500;line-height:1.2;color:var(--mgn-card-pen);white-space:nowrap}
.mgn-moments-nav{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding-inline:clamp(10px,2.2cqi,22px)}
.mgn-moments-dots{display:flex;align-items:center;gap:0;flex-wrap:wrap}
.mgn-moments-dot{display:grid;place-items:center;min-width:28px;min-height:44px;padding:0 3px}
.mgn-moments-dot span{display:block;width:8px;height:8px;border-radius:999px;background:color-mix(in oklab,var(--fg) 26%,transparent);transition:width .32s cubic-bezier(.2,.8,.2,1),background-color .25s}
.mgn-moments-dot:hover span,.mgn-moments-dot:focus-visible span{background:color-mix(in oklab,var(--mgn-pen) 74%,transparent)}
.mgn-moments-dot[aria-current="true"] span{width:24px;background:var(--mgn-pen)}
.mgn-moments-controls{display:flex;align-items:center;gap:10px;margin-left:auto}
.mgn-moments-count{font-variant-numeric:tabular-nums;font-size:.9375rem;color:var(--muted);margin-right:4px}
.mgn-moments-btn{display:grid;place-items:center;width:44px;height:44px;border:1px solid var(--rule);border-radius:50%;background:color-mix(in oklab,var(--fg) 4%,transparent);color:var(--fg);transition:transform .2s cubic-bezier(.2,.8,.2,1),border-color .2s,background-color .2s,color .2s}
.mgn-moments-btn svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.mgn-moments-btn:hover,.mgn-moments-btn:focus-visible{transform:translateY(-2px);border-color:var(--mgn-pen);background:color-mix(in oklab,var(--mgn-pen) 14%,transparent);color:var(--mgn-pen-ink)}
.mgn-moments-btn:active{transform:translateY(1px) scale(.96)}

@media (hover:hover) and (pointer:fine){
  .mgn-coverflow-slide.swiper-slide-active .mgn-preview-card:hover{border-color:color-mix(in oklab,var(--mgn-pen) 82%,var(--rule));background:color-mix(in oklab,var(--fg) 10%,var(--mgn-surface-base,var(--theme-page,var(--mgn-night))))}
  .mgn-coverflow-slide.swiper-slide-active .mgn-preview-card:hover .mgn-preview-frame img{transform:scale(1.03)}
  .mgn-coverflow-slide.swiper-slide-active .mgn-preview-card:hover .mgn-preview-title{text-decoration-color:currentColor}
  .mgn-coverflow-slide.swiper-slide-active .mgn-preview-card:hover .mgn-preview-action{color:var(--theme-heading,var(--fg))}
  .mgn-coverflow-slide.swiper-slide-active .mgn-preview-card:hover .mgn-preview-action svg{transform:translateX(3px)}
  .mgn-coverflow-slide:not(.swiper-slide-active) .mgn-preview-card:hover{border-color:color-mix(in oklab,var(--fg) 30%,transparent)}
  .mgn-project-action:hover{transform:translateY(-1px);border-color:color-mix(in oklab,var(--fg) 48%,transparent);background:color-mix(in oklab,var(--fg) 8%,transparent)}
  .mgn-project-action:hover svg{transform:translateX(3px)}
  .mgn-project-action:active{transform:translateY(1px) scale(.985);transition-duration:90ms}
  .mgn-app-lesson:hover,.mgn-app-option:hover{border-color:color-mix(in oklab,var(--fg) 30%,transparent);background:color-mix(in oklab,var(--fg) 8%,transparent)}
  .mgn-app-lesson:active,.mgn-app-option:active{transform:scale(.99);transition-duration:90ms}
  .mgn-deck-card[data-top="true"]:not([data-dragging="true"]):hover .mgn-moment-photo img{transform:scale(1.025)}
  .mgn-moment-expand:hover{transform:translateY(-1px);background:rgba(16,19,22,.9);border-color:rgba(241,244,246,.42)}
  .mgn-moment-expand:active{transform:scale(.97)}
}
@container (max-width:960px){
  .mgn-project-entry{grid-template-columns:minmax(0,1fr);gap:24px}
}
@container (max-width:640px){
  .mgn-app-body{grid-template-columns:minmax(0,1fr)}
  .mgn-app-pane+.mgn-app-pane{border-left:0;border-top:1px solid var(--rule)}
  .mgn-coverflow-swiper{padding:14px 0 28px;-webkit-mask-image:linear-gradient(to right,transparent 0%,#000 3%,#000 97%,transparent 100%);mask-image:linear-gradient(to right,transparent 0%,#000 3%,#000 97%,transparent 100%)}
  .mgn-coverflow-slide{width:min(74%,320px)}
  .mgn-preview-body{padding:12px 14px;min-height:52px}
  .mgn-preview-title{font-size:.9375rem}
  .mgn-deck-stage{padding:4px 12px 26px}
  .mgn-moments-top,.mgn-moments-nav{padding-inline:4px}
  .mgn-moment-foot{flex-direction:column;align-items:flex-start;gap:8px;min-height:76px;padding:11px 2px 13px}
}

/* slide preview lightbox (portaled to body) */
.mgn-lightbox{--mgn-focus-ring:#93c5fd;position:fixed;inset:0;z-index:200;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;width:100%;height:100dvh;max-height:100dvh;padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));background:rgba(12,14,18,.88);color:#f1f4f6;font-family:var(--font-geist-sans),'Segoe UI',sans-serif;overscroll-behavior:contain;box-sizing:border-box}
.mgn-lightbox *,.mgn-lightbox *::before,.mgn-lightbox *::after{box-sizing:border-box}
.mgn-lightbox-dialog{display:grid;grid-template-rows:auto minmax(0,1fr) auto;width:min(100%,1120px);max-width:100%;min-width:0;max-height:min(92dvh,860px);border:1px solid rgba(241,244,246,.16);border-radius:14px;overflow:hidden;background:#16191e}
.mgn-lightbox-head{display:flex;align-items:center;justify-content:space-between;gap:14px;min-width:0;padding:12px 16px;border-bottom:1px solid rgba(241,244,246,.12)}
.mgn-lightbox-title-wrap{display:flex;align-items:baseline;gap:10px;min-width:0;flex:1}
.mgn-lightbox-title{margin:0;min-width:0;font-size:1rem;font-weight:600;line-height:1.35;color:#f1f4f6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mgn-lightbox-count{font-size:.8125rem;font-variant-numeric:tabular-nums;color:rgba(241,244,246,.68);flex:none}
.mgn-lightbox-stage{position:relative;width:100%;height:min(70dvh,640px);min-height:0;background:#0d0f12;touch-action:pan-y;user-select:none}
.mgn-lightbox-stage img{object-fit:contain;pointer-events:none;-webkit-user-drag:none}
.mgn-lightbox-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;min-width:0;padding:10px 16px;border-top:1px solid rgba(241,244,246,.12)}
.mgn-lightbox-nav{display:flex;align-items:center;gap:8px;min-width:0}
.mgn-lightbox-btn,.mgn-lightbox-link{display:inline-flex;align-items:center;justify-content:center;gap:6px;flex:none;min-height:44px;padding:0 14px;border:1px solid rgba(241,244,246,.22);border-radius:8px;background:rgba(241,244,246,.04);color:#f1f4f6;font-size:.875rem;font-weight:500;text-decoration:none;white-space:nowrap;cursor:pointer;touch-action:manipulation;transition:transform 150ms cubic-bezier(.2,.8,.2,1),background-color 150ms cubic-bezier(.2,.8,.2,1),border-color 150ms cubic-bezier(.2,.8,.2,1)}
.mgn-lightbox-btn:focus-visible,.mgn-lightbox-link:focus-visible{outline:2px solid var(--mgn-focus-ring);outline-offset:2px}
@media (hover:hover) and (pointer:fine){
  .mgn-lightbox-btn:hover,.mgn-lightbox-link:hover{transform:translateY(-1px);background:rgba(241,244,246,.12);border-color:rgba(241,244,246,.38)}
  .mgn-lightbox-btn:active,.mgn-lightbox-link:active{transform:translateY(1px) scale(.985);transition-duration:90ms}
}
@media (max-width:640px){
  .mgn-lightbox{padding:0;background:#0d0f12}
  .mgn-lightbox-dialog{width:100%;height:100%;max-height:100%;border:0;border-radius:0;background:#12151a}
  .mgn-lightbox-head{padding:max(12px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) 12px max(14px,env(safe-area-inset-left));gap:10px}
  .mgn-lightbox-title-wrap{flex-direction:column;align-items:flex-start;gap:2px}
  .mgn-lightbox-title{font-size:.9375rem;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
  .mgn-lightbox-stage{height:100%;min-height:0}
  .mgn-lightbox-foot{flex-direction:column;align-items:stretch;gap:8px;padding:10px max(14px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left))}
  .mgn-lightbox-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:100%}
  .mgn-lightbox-nav .mgn-lightbox-btn{width:100%;padding:0 10px}
  .mgn-lightbox-link{width:100%}
}
@media (max-height:520px) and (orientation:landscape){
  .mgn-lightbox{padding:0;background:#0d0f12}
  .mgn-lightbox-dialog{width:100%;height:100%;max-height:100%;border:0;border-radius:0}
  .mgn-lightbox-head{padding:8px max(14px,env(safe-area-inset-right)) 8px max(14px,env(safe-area-inset-left))}
  .mgn-lightbox-stage{height:100%;min-height:0}
  .mgn-lightbox-foot{flex-direction:row;align-items:center;padding:8px max(14px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left))}
  .mgn-lightbox-nav{display:flex;width:auto}
  .mgn-lightbox-link{width:auto}
}
.mgn-row{position:relative;flex:1;display:flex;justify-content:center;align-items:center;gap:clamp(14px,2.4cqi,40px);flex-wrap:nowrap;min-height:0}
.mgn-card{position:relative;flex:none;width:clamp(78px,14.2cqi,210px);display:flex;flex-direction:column;align-items:center;will-change:transform}
.mgn-card>button{display:block;width:100%;border-radius:16%/7.4%;transition:transform .45s cubic-bezier(.2,.9,.2,1.2)}
.mgn-card>button:hover,.mgn-card>button:focus-visible{transform:translateY(-12px) scale(1.04)}
.mgn-card-label{margin-top:clamp(12px,1.4cqi,20px);font-size:clamp(17px,1.9cqi,27px);white-space:nowrap}
.mgn-card-tag{position:absolute;bottom:calc(100% + 6px);left:50%;transform:translateX(-50%) rotate(-4deg);font-size:clamp(15px,1.6cqi,23px);white-space:nowrap;display:flex;flex-direction:column;align-items:center}
.mgn-card-tag svg{width:24px;height:30px}
.mgn-card:nth-child(even) .mgn-card-tag{transform:translateX(-50%) rotate(4deg)}

/* phone */
.mgn-phone{position:relative;width:100%;aspect-ratio:9/19.5;container-type:inline-size}
.mgn-phone-body{position:absolute;inset:0;border-radius:15cqw;background:#121214;padding:3.4cqw;box-shadow:0 0 0 .7cqw #3a3a3f inset,0 40px 70px -30px rgba(0,0,0,.55),0 14px 24px -14px rgba(0,0,0,.4)}
.mgn-screen{position:relative;width:100%;height:100%;border-radius:12cqw;overflow:hidden;background:#f7f6f3;color:#18181a;font-family:var(--mgn-body);font-weight:600;line-height:1.2;isolation:isolate}
.mgn-island{position:absolute;left:50%;top:2.6cqw;width:28cqw;height:8cqw;border-radius:99px;background:#0b0b0c;transform:translateX(-50%);z-index:5}
.mgn-status{position:absolute;left:0;right:0;top:0;height:13cqw;display:flex;justify-content:space-between;align-items:center;padding:1cqw 9cqw 0;font-size:4.2cqw;font-weight:600;z-index:4}
.mgn-status i{display:flex;gap:1.4cqw;align-items:center}
.mgn-status i b{display:block;width:6cqw;height:3.2cqw;border-radius:1cqw;border:.5cqw solid currentColor}
.mgn-status i s{display:block;width:4cqw;height:3cqw;background:currentColor;clip-path:polygon(0 100%,100% 0,100% 100%)}
.mgn-scr-img{position:absolute;width:100%;height:100%;max-width:none;object-fit:cover}
.mgn-tabbar{position:absolute;left:5cqw;right:5cqw;bottom:4cqw;height:13cqw;border-radius:99px;background:rgba(255,255,255,.92);box-shadow:0 2cqw 6cqw rgba(0,0,0,.12);display:flex;justify-content:space-around;align-items:center;z-index:3}
.mgn-tabbar span{width:4.4cqw;height:4.4cqw;border-radius:50%;background:#c9c8c3}
.mgn-bars{display:grid;gap:1.8cqw}
.mgn-bars span{display:block;height:2.4cqw;border-radius:2cqw;background:#dcdad4}
.mgn-chip{display:inline-block;padding:1.8cqw 4cqw;border-radius:99px;font-size:3.6cqw;background:#ebe9e3;white-space:nowrap}

/* case studies */
.mgn-case{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:clamp(32px,6cqi,110px);align-items:center;max-width:1560px;margin:0 auto}
.mgn-case-wrap[data-flip=true] .mgn-case-copy{order:2}
.mgn-eyebrow{font-size:clamp(19px,1.9cqi,27px)}
.mgn-case-title{font-size:clamp(56px,8.2cqi,140px);margin:.12em 0 0;color:var(--fg)}
.mgn-case-title em{font-style:normal;color:var(--mgn-pen)}
.mgn-case-copy .mgn-p{max-width:50ch;margin-top:clamp(16px,2cqi,28px)}
.mgn-challenge{position:relative;margin-top:clamp(22px,2.6cqi,38px);display:grid;grid-template-columns:auto minmax(0,1fr);gap:18px;align-items:start;max-width:34em}
.mgn-challenge-l{font-size:clamp(20px,2cqi,28px);white-space:nowrap;padding:2px 8px}
.mgn-challenge-t{font-size:clamp(13px,1.05cqi,15px);line-height:1.6;padding:4px 10px;border:1px solid var(--mgn-pen);border-radius:4px;color:var(--fg)}
.mgn-stats{display:flex;flex-wrap:wrap;gap:clamp(18px,3cqi,44px);margin-top:clamp(26px,3cqi,44px)}
.mgn-stat{display:flex;align-items:center;gap:12px;max-width:15em}
.mgn-stat-n{font-size:clamp(30px,3.4cqi,52px);padding:.06em .3em;white-space:nowrap}
.mgn-stat-l{font-size:clamp(14px,.95cqi,14px);line-height:1.45;color:var(--muted)}
.mgn-visit{display:inline-flex;align-items:center;gap:8px;margin-top:clamp(22px,2.6cqi,36px);font-family:var(--mgn-hand);font-size:clamp(20px,2cqi,28px);color:var(--mgn-pen-ink)}
.mgn-visit svg{width:34px;height:16px;transition:transform .3s}
.mgn-visit:hover svg{transform:translateX(6px)}
.mgn-trio{position:relative;width:100%;max-width:620px;aspect-ratio:1/1.08;margin:0 auto;perspective:1400px}
.mgn-trio-p{position:absolute}
.mgn-trio-p[data-slot="0"]{left:3%;top:13%;width:35%;z-index:1}
.mgn-trio-p[data-slot="1"]{left:31%;top:2%;width:38%;z-index:3}
.mgn-trio-p[data-slot="2"]{right:3%;top:16%;width:35%;z-index:2}
.mgn-tilt{transform-style:preserve-3d;will-change:transform}
.mgn-trio-p[data-slot="0"] .mgn-tilt{transform:rotate(-7deg)}
.mgn-trio-p[data-slot="2"] .mgn-tilt{transform:rotate(6deg)}
.mgn-case-note{position:absolute;z-index:4;font-size:clamp(19px,1.9cqi,27px);max-width:9em;line-height:1.05}
.mgn-case-note svg{display:block;width:60px;height:46px}
.mgn-case-wrap .mgn-case-note{left:-2%;bottom:2%;transform:rotate(-5deg)}
.mgn-case-wrap[data-flip=true] .mgn-case-note{left:auto;right:-2%;text-align:right;transform:rotate(5deg)}

/* testimonials */
.mgn-testi{max-width:1500px;margin:0 auto}
.mgn-testi-head{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;flex-wrap:wrap}
.mgn-testi-note{font-size:clamp(21px,2.2cqi,32px);max-width:16em;text-align:right;transform:rotate(-2deg);margin-bottom:.3em;text-wrap:balance}
.mgn-testi-carousel{margin-top:clamp(28px,4cqi,56px)}
.mgn-testi-stage{position:relative;overflow:hidden;border:1px solid var(--rule);border-radius:clamp(18px,2cqi,28px);background:color-mix(in oklab,var(--fg) 3%,var(--theme-page,var(--mgn-paper)));padding:clamp(26px,4.4cqi,68px) clamp(20px,4.8cqi,76px);touch-action:pan-y}
.mgn-testi-slide[data-dir="next"]{animation:mgn-testi-in-next .45s cubic-bezier(.2,.8,.2,1)}
.mgn-testi-slide[data-dir="prev"]{animation:mgn-testi-in-prev .45s cubic-bezier(.2,.8,.2,1)}
@keyframes mgn-testi-in-next{from{opacity:0;transform:translateX(26px)}to{opacity:1;transform:none}}
@keyframes mgn-testi-in-prev{from{opacity:0;transform:translateX(-26px)}to{opacity:1;transform:none}}
.mgn-testi-top{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
.mgn-testi-mark{display:block;width:clamp(38px,4.2cqi,58px);height:auto;color:var(--mgn-pen);opacity:.9}
.mgn-testi-context{font-size:clamp(19px,1.8cqi,26px);letter-spacing:.01em;transform:rotate(-1.5deg)}
.mgn-testi-quote{margin:clamp(16px,2.2cqi,28px) 0 0;font-family:var(--mgn-display);font-weight:500;font-size:clamp(1.375rem,2.55cqi,2.35rem);line-height:1.36;letter-spacing:-.012em;color:var(--fg);max-width:44ch;text-wrap:pretty}
.mgn-testi-meta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:20px 32px;margin-top:clamp(28px,3.8cqi,52px);padding-top:clamp(20px,2.6cqi,32px);border-top:1px solid var(--rule)}
.mgn-testi-author{display:flex;align-items:center;gap:clamp(14px,1.8cqi,22px);min-width:0}
.mgn-testi-avatar{position:relative;width:clamp(56px,5.2cqi,74px);aspect-ratio:1;flex:none}
.mgn-testi-avatar-img{position:relative;width:100%;height:100%;border-radius:50%;overflow:hidden;background:color-mix(in oklab,var(--fg) 10%,var(--theme-page,var(--mgn-paper)));display:grid;place-items:center;font-family:var(--mgn-display);font-size:clamp(18px,1.8cqi,24px);color:var(--fg)}
.mgn-testi-avatar-img img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.04);transition:filter .55s ease,transform .7s cubic-bezier(.2,.8,.2,1)}
.mgn-testi-stage:hover .mgn-testi-avatar-img img{filter:grayscale(0) contrast(1);transform:scale(1.05)}
.mgn-testi-id{display:grid;gap:3px;min-width:0}
.mgn-testi-name{font-size:clamp(1.05rem,1.3cqi,1.25rem);font-weight:600;line-height:1.25;color:var(--fg)}
.mgn-testi-role{font-size:clamp(.875rem,1cqi,.95rem);line-height:1.45;color:var(--muted)}
.mgn-testi-company{display:inline-flex;align-items:center;gap:10px;padding:10px 16px;border:1px solid var(--rule);border-radius:12px;background:color-mix(in oklab,var(--fg) 3.5%,transparent);color:var(--fg);max-width:100%}
.mgn-testi-logo-svg{width:26px;height:26px;flex:none;display:grid;place-items:center;color:var(--mgn-pen)}
.mgn-testi-logo-svg svg{display:block;width:100%;height:100%}
.mgn-testi-logo-img{height:26px;width:auto;max-width:120px;object-fit:contain}
.mgn-testi-company-name{font-size:clamp(.875rem,1cqi,.95rem);font-weight:600;letter-spacing:.01em;color:var(--fg);white-space:nowrap}
.mgn-testi-nav{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:clamp(18px,2.2cqi,28px)}
.mgn-testi-dots{display:flex;align-items:center;gap:2px}
.mgn-testi-dot{display:grid;place-items:center;min-width:44px;min-height:44px;padding:0 5px}
.mgn-testi-dot span{display:block;width:9px;height:9px;border-radius:999px;background:color-mix(in oklab,var(--fg) 26%,transparent);transition:width .32s cubic-bezier(.2,.8,.2,1),background-color .25s}
.mgn-testi-dot:hover span,.mgn-testi-dot:focus-visible span{background:color-mix(in oklab,var(--mgn-pen) 72%,transparent)}
.mgn-testi-dot[aria-current=true] span{width:30px;background:var(--mgn-pen)}
.mgn-testi-controls{display:flex;align-items:center;gap:12px}
.mgn-testi-count{font-variant-numeric:tabular-nums;font-size:.9375rem;color:var(--muted);margin-right:4px}
.mgn-testi-btn{display:grid;place-items:center;width:46px;height:46px;border:1px solid var(--rule);border-radius:50%;background:color-mix(in oklab,var(--fg) 3%,transparent);color:var(--fg);transition:transform .22s cubic-bezier(.2,.8,.2,1),border-color .22s,background-color .22s,color .22s}
.mgn-testi-btn svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.mgn-testi-btn:hover,.mgn-testi-btn:focus-visible{transform:translateY(-2px);border-color:var(--mgn-pen);background:color-mix(in oklab,var(--mgn-pen) 12%,transparent);color:var(--mgn-pen-ink)}

/* facts */
.mgn-facts{max-width:1400px;margin:0 auto}
.mgn-facts-head{display:flex;justify-content:space-between;align-items:flex-end;gap:24px}
.mgn-facts-note{font-size:clamp(21px,2.2cqi,32px);max-width:10em;transform:rotate(-4deg);margin-bottom:1.2em}
.mgn-facts-note svg{display:block;width:70px;height:50px;margin:6px 0 0 40%}
.mgn-fact-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(30px,5cqi,80px) clamp(20px,4cqi,64px);margin-top:clamp(40px,5cqi,80px)}
.mgn-fact{display:flex;flex-direction:column;align-items:flex-start;gap:10px;text-align:left}
.mgn-fact:nth-child(3n+2){transform:translateY(clamp(20px,3cqi,50px))}
.mgn-fact:nth-child(3n){transform:translateY(clamp(-10px,-1cqi,-4px))}
.mgn-fact svg{width:clamp(64px,7cqi,104px);height:auto;aspect-ratio:1;transform-origin:50% 80%}
.mgn-fact:hover svg,.mgn-fact:focus-visible svg{animation:mgn-wiggle .7s ease-in-out}
@keyframes mgn-wiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-9deg)}55%{transform:rotate(7deg)}80%{transform:rotate(-3deg)}}
.mgn-fact-t{font-size:clamp(21px,2.2cqi,32px);max-width:11em}
.mgn-fact:nth-child(odd) .mgn-fact-t{transform:rotate(-2deg)}
.mgn-fact:nth-child(even) .mgn-fact-t{transform:rotate(1.5deg)}

/* thanks */
.mgn-thanks{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(32px,6cqi,110px);align-items:center;max-width:1500px;margin:0 auto;min-height:calc(var(--mgn-h) - 220px)}
.mgn-avatar{position:relative;width:clamp(96px,10cqi,150px);aspect-ratio:1}
.mgn-avatar img{width:100%;height:100%;max-width:none;object-fit:cover;object-position:var(--mgn-portrait-position,center);border-radius:50%;filter:grayscale(1)}
.mgn-thanks-title{font-size:clamp(58px,7.8cqi,140px);margin:clamp(18px,2.4cqi,34px) 0 0;color:var(--fg)}
.mgn-touch{margin-top:clamp(18px,2.2cqi,30px);display:grid;gap:10px;font-size:clamp(13px,1.08cqi,16px)}
.mgn-touch b{font-weight:600}
.mgn-touch-addr{position:relative;justify-self:start;font-weight:500;font-size:clamp(1.0625rem,1.35cqi,1.25rem);color:var(--fg)}
.mgn-touch-actions{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:2px}
.mgn-email-cta{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:10px 18px;border-radius:999px;background:var(--mgn-pen-ink);color:var(--mgn-paper);font-size:.9375rem;font-weight:500;transition:transform .22s cubic-bezier(.2,.8,.2,1),background-color .22s,box-shadow .22s}
.mgn-email-cta:hover,.mgn-email-cta:focus-visible{transform:translateY(-2px);background:var(--mgn-ink);box-shadow:0 12px 24px -18px color-mix(in oklab,var(--mgn-pen) 75%,transparent)}
:root[data-theme=dark] .mgn-email-cta{color:var(--theme-page,#101316)}
:root[data-theme=dark] .mgn-email-cta:hover,:root[data-theme=dark] .mgn-email-cta:focus-visible{background:var(--theme-heading,#f1f4f6)}
.mgn-email{position:relative;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:8px 16px;border:1px solid var(--rule);border-radius:999px;background:color-mix(in oklab,var(--fg) 3.5%,var(--theme-page,var(--mgn-paper)));font-size:.9375rem;font-weight:500;text-align:left;color:var(--fg);transition:transform .22s cubic-bezier(.2,.8,.2,1),border-color .22s,background-color .22s}
.mgn-email:hover,.mgn-email:focus-visible{transform:translateY(-2px);border-color:color-mix(in oklab,var(--mgn-pen) 65%,var(--rule));background:color-mix(in oklab,var(--fg) 7%,var(--theme-page,var(--mgn-paper)))}
.mgn-email-cta svg,.mgn-email svg{width:17px;height:17px;flex:none}
.mgn-copied{font-family:var(--mgn-hand);font-size:20px;line-height:1;color:var(--mgn-pen-ink);white-space:nowrap;opacity:0;transform:translateY(4px) rotate(-3deg);transition:opacity .25s,transform .25s}
.mgn-copied[data-on=true]{opacity:1;transform:translateY(0) rotate(-3deg)}
.mgn-links{display:flex;flex-wrap:wrap;gap:10px 12px;margin-top:clamp(20px,2.6cqi,34px)}
.mgn-links a{position:relative;display:inline-flex;align-items:center;gap:9px;min-height:44px;padding:8px 15px 8px 10px;border:1px solid var(--rule);border-radius:999px;background:color-mix(in oklab,var(--fg) 3.5%,var(--theme-page,var(--mgn-paper)));font-size:.9375rem;font-weight:500;color:var(--fg);transition:transform .22s cubic-bezier(.2,.8,.2,1),border-color .22s,background-color .22s,box-shadow .22s}
.mgn-links a:hover,.mgn-links a:focus-visible{transform:translateY(-2px);border-color:color-mix(in oklab,var(--mgn-pen) 65%,var(--rule));background:color-mix(in oklab,var(--fg) 7%,var(--theme-page,var(--mgn-paper)));box-shadow:0 12px 24px -18px color-mix(in oklab,var(--mgn-pen) 75%,transparent)}
.mgn-link-icon{width:24px;height:24px;flex:none;display:grid;place-items:center;color:var(--fg)}
.mgn-link-icon svg{display:block;width:100%;height:100%}
.mgn-letter{font-size:clamp(21px,2.05cqi,30px);line-height:1.22;max-width:21em;justify-self:end}
.mgn-letter p{margin:0 0 .8em}
.mgn-signature{position:relative;display:inline-block;font-size:1.5em;margin-top:.2em;transform:rotate(-4deg)}
.mgn-foot{display:grid;gap:0;margin-top:clamp(40px,5.5cqi,78px);border-top:1px solid var(--rule);max-width:1500px;margin-left:auto;margin-right:auto;color:var(--muted)}
.mgn-foot-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:18px 28px;padding-block:clamp(20px,2.4cqi,28px)}
.mgn-foot-row+.mgn-foot-row{border-top:1px solid var(--rule);padding-bottom:0}
.mgn-foot-brand{display:inline-flex;align-items:center;gap:12px;min-height:44px;text-align:left;color:var(--fg)}
.mgn-foot-logo{width:30px;height:30px;flex:none;display:grid;place-items:center;border:1px solid color-mix(in oklab,var(--mgn-pen) 45%,var(--rule));border-radius:9px;background:color-mix(in oklab,var(--mgn-pen) 10%,transparent);color:var(--mgn-pen-ink);transition:transform .24s cubic-bezier(.2,.8,.2,1),border-color .24s}
.mgn-foot-logo svg{width:17px;height:17px;display:block}
.mgn-foot-brand:hover .mgn-foot-logo,.mgn-foot-brand:focus-visible .mgn-foot-logo{transform:rotate(-8deg) scale(1.05);border-color:var(--mgn-pen)}
.mgn-foot-brand-text{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.mgn-foot-wordmark{font-family:var(--mgn-display);font-size:clamp(1.2rem,1.5cqi,1.45rem);font-weight:500;line-height:1;letter-spacing:-.012em;color:var(--fg)}
.mgn-foot-sub{font-size:13px;color:var(--muted)}
.mgn-foot-nav{display:flex;flex-wrap:wrap;align-items:center;gap:4px clamp(16px,2.2cqi,28px)}
.mgn-foot-link{display:inline-flex;align-items:center;min-height:44px;padding-inline:4px;font-size:.92rem;font-weight:500;color:var(--muted);transition:color .2s}
.mgn-foot-link:hover,.mgn-foot-link:focus-visible{color:var(--mgn-pen-ink)}
.mgn-foot-copy{margin:0;font-size:13.5px;line-height:1.5;color:var(--muted)}
.mgn-foot-meta{display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px}
.mgn-sys-status{--st:var(--mgn-success);display:inline-flex;align-items:center;gap:9px;padding:6px 13px;border:1px solid var(--rule);border-radius:999px;background:color-mix(in oklab,var(--fg) 3%,transparent);font-size:13px;line-height:1.3;color:var(--fg)}
.mgn-sys-status[data-state=degraded]{--st:var(--mgn-warning)}
.mgn-sys-status[data-state=maintenance]{--st:var(--mgn-pen)}
.mgn-sys-dot{position:relative;width:8px;height:8px;flex:none;border-radius:50%;background:var(--st)}
.mgn-sys-dot::after{content:"";position:absolute;inset:-4px;border-radius:50%;background:var(--st);opacity:.38;animation:mgn-status-ping 2.4s cubic-bezier(0,0,.2,1) infinite}
@keyframes mgn-status-ping{0%{transform:scale(.65);opacity:.5}75%,100%{transform:scale(2.1);opacity:0}}
.mgn-sys-time{padding-left:8px;border-left:1px solid var(--rule);font-variant-numeric:tabular-nums;color:var(--muted)}
.mgn-visit-pill{display:inline-flex;align-items:center;gap:7px;padding:6px 13px;border:1px solid var(--rule);border-radius:999px;background:color-mix(in oklab,var(--fg) 3%,transparent);font-size:13px;line-height:1.3;color:var(--fg)}
.mgn-visit-pill svg{width:15px;height:15px;flex:none;color:var(--mgn-pen-ink)}
.mgn-visit-num{font-weight:600;font-variant-numeric:tabular-nums}
.mgn-foot-top-btn{font-family:var(--mgn-hand);font-size:21px;letter-spacing:0;color:var(--mgn-pen-ink);display:inline-flex;align-items:center;gap:6px;min-height:44px;padding-inline:4px}

@container (max-width:860px){
  .mgn-two,.mgn-edu,.mgn-skills-top,.mgn-skills-low,.mgn-tech-group,.mgn-case,.mgn-thanks{grid-template-columns:minmax(0,1fr)}
  .mgn-tech-note{display:none}
  .mgn-tech-inline-note{display:block}
  .mgn-case-wrap[data-flip=true] .mgn-case-copy{order:0}
  .mgn-books{justify-self:start;width:min(80%,320px)}
  .mgn-letter{justify-self:start}
  .mgn-hello-copy .mgn-p{text-align:left;hyphens:manual}
  .mgn-sig{right:2%}
  .mgn-row{flex-wrap:wrap;align-content:center;gap:34px 18px}
  .mgn-card{width:clamp(76px,25cqi,170px)}
  .mgn-deal-head,.mgn-facts-head,.mgn-testi-head{flex-direction:column;align-items:flex-start}
  .mgn-testi-note{text-align:left;max-width:none}
  .mgn-facts-head .mgn-hd{order:-1}
  .mgn-deal-note{text-align:left}
  .mgn-fact-grid{grid-template-columns:repeat(2,minmax(0,1fr));padding-bottom:28px}
  .mgn-fact:nth-child(n){transform:none}
  .mgn-fact:nth-child(even){transform:translateY(26px)}
}
@container (max-width:700px){.mgn-bar-name{display:none}}
@container (max-width:640px){
  .mgn-sheet:is([data-sheet=hello],[data-sheet=education],[data-sheet=skills],[data-sheet=projects],[data-sheet=testimonials],[data-sheet=facts],[data-sheet=thanks]){min-height:0;padding-block:76px 48px}
  .mgn-two{gap:24px}
  .mgn-traits{max-width:300px}
  .mgn-thanks{min-height:0}
}
@media (max-height:500px) and (orientation:landscape){
  .mgn-cover{padding-block:84px 76px}
  .mgn-title{font-size:clamp(3rem,min(17cqi,24svh),8rem)}
  .mgn-cover-meta{bottom:14px}
}
@container (max-width:520px){
  .mgn-tl{--k:.78}
  .mgn-bar{grid-template-columns:auto minmax(0,1fr);font-size:13px}
  .mgn-bar>:first-child{display:none}
  .mgn-bar>:nth-child(2){justify-self:start}
  .mgn-bar-right{gap:8px}
  .mgn-bar-sec{font-size:16px}
  .mgn-cover-meta{flex-wrap:wrap;justify-content:space-between;row-gap:10px;font-size:13px}
  .mgn-cover-meta .mgn-hint{order:3;width:100%;justify-content:center;padding-top:4px}
  .mgn-skill-list{columns:1}
  .mgn-index ol{grid-template-columns:minmax(0,1fr);grid-auto-flow:row;grid-template-rows:none}
  .mgn-card{width:23cqi}
  .mgn-row{gap:22px 12px}
  .mgn-deal-stage{padding-top:64px}
  .mgn-card-tag{display:none}
  .mgn-lang{grid-template-columns:minmax(0,1.4fr) auto minmax(56px,1fr)}
  .mgn-qr-wrap{grid-template-columns:minmax(0,1fr);justify-items:center;text-align:center}
  .mgn-qr{width:clamp(150px,46cqi,190px);margin-inline:auto}
  .mgn-cvnote{max-width:16ch;margin-inline:auto;text-align:center}
  .mgn-cvnote svg{margin:0 auto 6px;transform:rotate(38deg)}
}
@media (prefers-reduced-motion:reduce){
  .mgn-c,.mgn-lc{overflow:visible}
  .mgn-deal{height:auto}
  .mgn-deal-stage{position:relative;height:auto;min-height:var(--mgn-h)}
  .mgn-hint svg,.mgn-fact:hover svg,.mgn-note-swap,.mgn-tech-inline-note,.mgn-testi-slide[data-dir],.mgn-sys-dot::after,.mgn-preview-frame::before,.mgn-moment-photo::before,.mgn-deck-card[data-anim]{animation:none}
  .mgn-index,.mgn-index[data-open=true]{transition:none}
  .mgn-tl-card,.mgn-tl-chev,.mgn-tl-more,.mgn-tl-more-body{transition:none}
  .mgn-skip,.mgn-cover-cta,.mgn-cover-cta svg,.mgn-hint,.mgn-portrait-img img,.mgn-testi-avatar-img img,.mgn-testi-dot span,.mgn-testi-btn,.mgn-foot-logo,.mgn-foot-link,.mgn-tool,.mgn-tech-card,.mgn-links a,.mgn-card>button,.mgn-qr,.mgn-coverflow-slide,.mgn-coverflow-dot span,.mgn-coverflow-btn,.mgn-preview-card,.mgn-preview-frame img,.mgn-preview-action,.mgn-preview-action svg,.mgn-project-action,.mgn-project-action svg,.mgn-app-lesson,.mgn-app-option,.mgn-lightbox-btn,.mgn-lightbox-link,.mgn-deck-card,.mgn-moment-photo img,.mgn-moment-expand,.mgn-moments-dot span,.mgn-moments-btn{transition:none}
  .mgn-cover-cta:hover,.mgn-cover-cta:focus-visible,.mgn-cover-cta:hover svg,.mgn-cover-cta:focus-visible svg,.mgn-hint:hover,.mgn-hint:focus-visible,.mgn-tech-card:hover,.mgn-tech-card:focus-visible,.mgn-tech-card[data-on=true],.mgn-links a:hover,.mgn-links a:focus-visible,.mgn-testi-btn:hover,.mgn-testi-btn:focus-visible,.mgn-testi-stage:hover .mgn-testi-avatar-img img,.mgn-foot-brand:hover .mgn-foot-logo,.mgn-foot-brand:focus-visible .mgn-foot-logo{transform:none}
  .mgn-coverflow-slide.swiper-slide-active .mgn-preview-card:hover .mgn-preview-frame img,.mgn-coverflow-slide.swiper-slide-active .mgn-preview-card:hover .mgn-preview-action svg,.mgn-coverflow-btn:hover,.mgn-coverflow-btn:focus-visible,.mgn-project-action:hover,.mgn-project-action:active,.mgn-project-action:hover svg,.mgn-lightbox-btn:hover,.mgn-lightbox-link:hover,.mgn-deck-card[data-top="true"]:hover .mgn-moment-photo img,.mgn-moment-expand:hover,.mgn-moments-btn:hover,.mgn-moments-btn:focus-visible{transform:none}
}
`

/* ------------------------------------------------------------- primitives */

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, MorphSVGPlugin)

const useIso = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

function reducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function photo(url: string, w: number): string {
  if (!/^https:\/\/images\.unsplash\.com\//.test(url) || url.includes("?")) return url
  return url + "?auto=format&fit=crop&w=" + w + "&q=72"
}

type MarkKind = "oval" | "under" | "box"

/** A pen mark sized to its parent: an oval round it, a line under it, or a sketchy box. */
function PenMark({ kind, seed = 1, padX = 10, padY = 6 }: { kind: MarkKind; seed?: number; padX?: number; padY?: number }) {
  const ref = React.useRef(null as SVGSVGElement | null)
  const [box, setBox] = React.useState({ w: 0, h: 0 })
  useIso(() => {
    const host = ref.current && ref.current.parentElement
    if (!host) return
    const measure = () => {
      const w = host.offsetWidth
      const h = host.offsetHeight
      setBox((b) => (b.w === w && b.h === h ? b : { w, h }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(host)
    return () => ro.disconnect()
  }, [])
  const W = Math.max(1, box.w + padX * 2)
  const H = Math.max(1, box.h + padY * 2)
  const d =
    kind === "oval" ? ovalPath(W, H, seed) : kind === "under" ? underlinePath(W, H, seed) : boxPath(box.w, box.h, seed)
  const vb = kind === "box" ? -padX + " " + -padY + " " + W + " " + H : "0 0 " + W + " " + H
  return (
    <svg ref={ref} className="mgn-mark" aria-hidden="true" viewBox={vb} style={{ left: -padX, top: -padY, width: W, height: H }}>
      <path className="mgn-draw" pathLength={1} d={d} />
    </svg>
  )
}

/** Text with *underlined* and [circled] phrases, keeping trailing punctuation attached. */
function Marked({ text, seed = 1 }: { text: string; seed?: number }) {
  const runs = parseMarks(text)
  const nodes: React.ReactNode[] = []
  for (let i = 0; i < runs.length; i++) {
    const m = runs[i]
    if (!m.mark) {
      nodes.push(<React.Fragment key={i}>{m.text}</React.Fragment>)
      continue
    }
    let punct = ""
    const next = runs[i + 1]
    if (next && !next.mark) {
      const match = /^([.,;:!?…]+)/.exec(next.text)
      if (match) {
        punct = match[1]
        runs[i + 1] = { ...next, text: next.text.slice(punct.length) }
      }
    }
    const markEl = (
      <span className="mgn-mk">
        {m.text}
        <PenMark kind={m.mark} seed={seed + i} padX={m.mark === "oval" ? 9 : 1} padY={m.mark === "oval" ? 4 : 7} />
      </span>
    )
    nodes.push(
      punct ? (
        <span key={i} style={{ whiteSpace: "nowrap" }}>
          {markEl}
          {punct}
        </span>
      ) : (
        <React.Fragment key={i}>{markEl}</React.Fragment>
      ),
    )
  }
  return <>{nodes}</>
}

/** Word-wrapped text split into masked characters for the rise-in. */
function Split({ text }: { text: string }) {
  const words = text.split(" ")
  return (
    <span className="mgn-split" aria-hidden="true">
      {words.map((w, wi) => (
        <React.Fragment key={wi}>
          <span className="mgn-w">
            {Array.from(w.normalize("NFC")).map((c, ci) => (
              <span key={ci} className="mgn-c">
                <span className="mgn-ci">{c}</span>
              </span>
            ))}
          </span>
          {wi < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </span>
  )
}

/** A big serif heading whose pen underline morphs from a zig-zag into a swoosh. */
function Heading({ text, seed, className }: { text: string; seed: number; className?: string }) {
  const m = React.useMemo(() => underlineMorph(300, seed), [seed])
  return (
    <div className="mgn-hd">
      <h2 className={"mgn-display mgn-h2" + (className ? " " + className : "")} aria-label={text} tabIndex={-1}>
        <Split text={text} />
      </h2>
      <svg className="mgn-uline" viewBox="0 0 300 26" aria-hidden="true">
        <path className="mgn-morph mgn-draw" pathLength={1} d={m.to} data-from={m.from} data-to={m.to} />
      </svg>
    </div>
  )
}

function Arrow({ a, b, bend = 0.2, head = 9 }: { a: Pt; b: Pt; bend?: number; head?: number }) {
  const p = arrowPaths(a, b, bend, head)
  return (
    <g>
      <path className="mgn-draw" pathLength={1} d={p.shaft} />
      <path className="mgn-draw" pathLength={1} d={p.head} />
    </g>
  )
}

const DOODLES: { [k: string]: string[] } = {
  guitar: [
    "M25 33c-7-2-13 3-13 10 0 8 7 13 14 13 7 0 11-5 12-10 1-4 4-5 6-8 3-4 1-9-3-10-4-1-6 1-8 3-2 2-3 4-8 2z",
    "M30 44a4.5 4.5 0 1 1-9 0a4.5 4.5 0 1 1 9 0",
    "M33 38L51 20",
    "M36 41L54 23",
    "M50 15l7 7-3 3-7-7z",
    "M19 51L55 18",
  ],
  dumbbell: ["M21 32h22", "M9 23h6v18H9z", "M15 19h6v26h-6z", "M49 23h6v18h-6z", "M43 19h6v26h-6z", "M5 32h4M55 32h4"],
  music: [
    "M23 51c-3 0-6-2-6-4.5s3-4.5 6-4.5 6 2 6 4.5-3 4.5-6 4.5z",
    "M46 45c-3 0-6-2-6-4.5s3-4.5 6-4.5 6 2 6 4.5-3 4.5-6 4.5z",
    "M29 47V17",
    "M52 41V11",
    "M29 17L52 11",
    "M29 24L52 18",
  ],
  plane: ["M7 31L57 10L45 53L32 39Z", "M32 39L57 10", "M32 39v12l6-7", "M5 46c5 3 10 3 15 0", "M9 54c4 2 8 2 11 0"],
  coffee: [
    "M14 27h30v11c0 9-6 15-15 15S14 47 14 38z",
    "M44 31c6 0 8 3 8 6s-3 6-8 6",
    "M9 57h40",
    "M22 21c-3-3 3-6 0-10",
    "M30 21c-3-3 3-6 0-10",
    "M38 21c-3-3 3-6 0-10",
  ],
  camera: [
    "M12 21h40a4 4 0 0 1 4 4v23a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V25a4 4 0 0 1 4-4z",
    "M22 21l4-7h12l4 7",
    "M42 37a10 10 0 1 1-20 0a10 10 0 1 1 20 0",
    "M37 37a5 5 0 1 1-10 0a5 5 0 1 1 10 0",
    "M47 27h4",
  ],
  plant: [
    "M20 40h24l-3 17H23z",
    "M17 40h30",
    "M32 40V21",
    "M32 31c-9 0-15-6-15-15 9 0 15 6 15 15z",
    "M32 25c7 0 13-5 13-13-8 0-13 5-13 13z",
  ],
  book: [
    "M32 18c-6-4-14-5-24-4v34c10-1 18 0 24 4 6-4 14-5 24-4V14c-10-1-18 0-24 4z",
    "M32 18v34",
    "M14 24c4 0 8 0 12 2",
    "M14 31c4 0 8 0 12 2",
    "M38 26c4-2 8-2 12-2",
    "M38 33c4-2 8-2 12-2",
  ],
  headphones: [
    "M12 40v-8a20 20 0 0 1 40 0v8",
    "M10 38h6v15h-6a2 2 0 0 1-2-2V40a2 2 0 0 1 2-2z",
    "M48 38h6a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-6z",
  ],
  globe: [
    "M54 32a22 22 0 1 1-44 0a22 22 0 1 1 44 0",
    "M32 10c-9 6-9 38 0 44",
    "M32 10c9 6 9 38 0 44",
    "M11 25h42",
    "M11 39h42",
  ],
  cat: [
    "M14 24l4-13 10 8h8l10-8 4 13c3 5 4 10 2 15-3 9-12 13-20 13s-17-4-20-13c-2-5-1-10 2-15z",
    "M24 32v3",
    "M40 32v3",
    "M29 41l3 2 3-2",
    "M6 38l13 2M6 45l13-1",
    "M58 38l-13 2M58 45l-13-1",
  ],
  pencil: ["M12 52l4-13 27-27 9 9-27 27z", "M16 39l9 9", "M38 17l9 9", "M12 52l9-4", "M5 58c10-3 20 2 30-1"],
  mountain: ["M5 53L24 22l10 16 8-10 17 25z", "M50 16a6 6 0 1 1-12 0a6 6 0 1 1 12 0", "M18 32l6 5 5-5"],
  basketball: [
    "M54 32a22 22 0 1 1-44 0a22 22 0 1 1 44 0",
    "M32 10v44",
    "M10 32h44",
    "M16.5 16.5c8.5 8 8.5 23 0 31",
    "M47.5 16.5c-8.5 8-8.5 23 0 31",
  ],
  soccer: [
    "M54 32a22 22 0 1 1-44 0a22 22 0 1 1 44 0",
    "M32 23.5L40.1 29.4L37 38.9L27 38.9L23.9 29.4Z",
    "M32 23.5V16.5",
    "M25.2 11.1L32 16.5L38.8 11.1",
    "M40.1 29.4L46.7 27.2",
    "M49.8 19.1L46.7 27.2L54 32",
    "M37 38.9L41.1 44.5",
    "M49.8 44.9L41.1 44.5L38.8 52.9",
    "M27 38.9L22.9 44.5",
    "M25.2 52.9L22.9 44.5L14.2 44.9",
    "M23.9 29.4L17.3 27.2",
    "M10 32L17.3 27.2L14.2 19.1",
  ],
}

function Doodle({ kind }: { kind: MgnDoodle }) {
  const paths = kind === "heart" ? [heartPath(32, 32, 22)] : DOODLES[kind] || DOODLES.pencil
  return (
    <svg viewBox="0 0 64 64" className="mgn-ink" aria-hidden="true">
      {paths.map((d, i) => (
        <path key={i} className="mgn-draw" pathLength={1} d={d} />
      ))}
    </svg>
  )
}

function FigmaMark() {
  return (
    <svg viewBox="0 0 38 57" width="44%" aria-hidden="true">
      <path d="M19 0H9.5a9.5 9.5 0 0 0 0 19H19z" fill="#f24e1e" />
      <path d="M19 0h9.5a9.5 9.5 0 0 1 0 19H19z" fill="#ff7262" />
      <path d="M9.5 19a9.5 9.5 0 0 0 0 19H19V19z" fill="#a259ff" />
      <circle cx="28.5" cy="28.5" r="9.5" fill="#1abcfe" />
      <path d="M9.5 38a9.5 9.5 0 1 0 9.5 9.5V38z" fill="#0acf83" />
    </svg>
  )
}

function QRCode({ text }: { text: string }) {
  const g = React.useMemo(() => qrMatrix(text), [text])
  if (!g) return null
  const n = g.length
  let d = ""
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (g[y][x]) d += "M" + x + " " + y + "h1v1h-1z"
  return (
    <svg viewBox={"-2 -2 " + (n + 4) + " " + (n + 4)} shapeRendering="crispEdges" role="img" aria-label={"QR code: " + text}>
      <path d={d} fill="#141416" />
    </svg>
  )
}

function BookStack({ books }: { books: { title: string; color: string }[] }) {
  const list = books.slice(0, 7)
  const R = rand(5)
  const bh = 30
  const base = list.length * bh + 64
  return (
    <svg viewBox={"0 0 260 " + (base + 6)} aria-hidden="true">
      <g className="mgn-ink">
        <path className="mgn-draw" pathLength={1} d={handLine(6, 254, base + 2, 3)} />
      </g>
      {list.map((b, i) => {
        const w = 168 + R() * 56
        const x = (260 - w) / 2 + (R() - 0.5) * 22
        const y = base - (i + 1) * bh
        const rot = (R() - 0.5) * 5
        const dark = !isLight(b.color)
        const title = b.title.toUpperCase()
        return (
          <g key={i} transform={"rotate(" + rot.toFixed(2) + " " + (x + w / 2).toFixed(1) + " " + (y + bh / 2).toFixed(1) + ")"}>
            <rect x={x} y={y} width={w} height={bh - 3} rx={3} fill={b.color} stroke="rgba(0,0,0,.28)" strokeWidth={0.7} />
            <rect x={x + 9} y={y} width={4} height={bh - 3} fill={dark ? "rgba(255,255,255,.22)" : "rgba(0,0,0,.12)"} />
            <rect x={x + w - 13} y={y} width={4} height={bh - 3} fill={dark ? "rgba(255,255,255,.22)" : "rgba(0,0,0,.12)"} />
            <text
              x={x + w / 2}
              y={y + bh / 2 + 2}
              textAnchor="middle"
              fontSize={9}
              fill={dark ? "#f4f2ec" : "#232325"}
              textLength={Math.min(w - 42, title.length * 6.2)}
              lengthAdjust="spacingAndGlyphs"
              style={{ fontFamily: "var(--mgn-body)", fontWeight: 500, letterSpacing: ".06em" }}
            >
              {title}
            </text>
          </g>
        )
      })}
      <g className="mgn-ink" transform={"translate(104 " + (base - list.length * bh - 52) + ")"}>
        <path className="mgn-draw" pathLength={1} d="M10 22h30v10c0 8-6 13-15 13S10 40 10 32z" />
        <path className="mgn-draw" pathLength={1} d="M40 25c6 0 7 3 7 5s-2 6-7 6" />
        <path className="mgn-draw" pathLength={1} d="M19 16c-3-3 3-6 0-10M29 16c-3-3 3-6 0-10" />
      </g>
    </svg>
  )
}

/* ----------------------------------------------------------------- phones */

function Pic({ src, alt = "" }: { src: string; alt?: string }) {
  if (!src) return <div className="mgn-scr-img" style={{ background: "linear-gradient(160deg,#d9d6ce,#a9a59b)" }} />
  return <img className="mgn-scr-img" src={src} alt={alt} loading="lazy" decoding="async" draggable={false} />
}

function Status({ light }: { light?: boolean }) {
  return (
    <div className="mgn-status" style={{ color: light ? "#fff" : "#18181a" }}>
      <span>9:41</span>
      <i>
        <s />
        <b />
      </i>
    </div>
  )
}

function Tabbar({ accent, on = 0 }: { accent: string; on?: number }) {
  return (
    <div className="mgn-tabbar">
      {[0, 1, 2, 3].map((k) => (
        <span key={k} style={k === on ? { background: accent, width: "11cqw", borderRadius: "99px" } : undefined} />
      ))}
    </div>
  )
}

function Screen({ kind, p, shift }: { kind: MgnScreen; p: MgnProject; shift: number }) {
  const accent = p.accent || "#7d84ef"
  const n = Math.max(1, p.images.length)
  const im = (k: number) => photo(p.images[(shift + k) % n] || "", 520)
  const abs = { position: "absolute" } as React.CSSProperties

  if (kind === "cover")
    return (
      <div className="mgn-screen">
        <Pic src={im(0)} />
        <div style={{ ...abs, inset: 0, background: "linear-gradient(180deg,rgba(0,0,0,.3) 0%,rgba(0,0,0,0) 26%,rgba(0,0,0,.08) 48%,rgba(0,0,0,.84) 100%)" }} />
        <Status light />
        <div style={{ ...abs, left: "8cqw", right: "8cqw", bottom: "9cqw", color: "#fff" }}>
          <div style={{ fontFamily: "var(--mgn-display)", fontSize: "15cqw", lineHeight: 0.95 }}>{p.name}</div>
          <div style={{ fontSize: "4.4cqw", opacity: 0.86, marginTop: "3cqw", lineHeight: 1.35 }}>{p.tagline || p.kind}</div>
          <div style={{ marginTop: "7cqw", height: "13cqw", borderRadius: 99, background: accent, display: "grid", placeItems: "center", fontSize: "4.4cqw", fontWeight: 600 }}>
            Get started
          </div>
          <div style={{ display: "flex", gap: "1.6cqw", justifyContent: "center", marginTop: "5cqw" }}>
            {[0, 1, 2].map((k) => (
              <span key={k} style={{ width: k ? "1.8cqw" : "6cqw", height: "1.8cqw", borderRadius: 99, background: k ? "rgba(255,255,255,.5)" : "#fff" }} />
            ))}
          </div>
        </div>
      </div>
    )

  if (kind === "detail")
    return (
      <div className="mgn-screen">
        <div style={{ ...abs, left: 0, right: 0, top: 0, height: "58%" }}>
          <Pic src={im(0)} />
        </div>
        <Status light />
        <div style={{ ...abs, top: "15cqw", left: "6cqw", right: "6cqw", display: "flex", justifyContent: "space-between", zIndex: 2 }}>
          {["‹", "♡"].map((c) => (
            <span key={c} style={{ width: "10cqw", height: "10cqw", borderRadius: "50%", background: "rgba(255,255,255,.92)", display: "grid", placeItems: "center", fontSize: "5.4cqw", color: "#18181a" }}>
              {c}
            </span>
          ))}
        </div>
        <div style={{ ...abs, left: 0, right: 0, bottom: 0, height: "50%", background: "#fff", borderRadius: "9cqw 9cqw 0 0", padding: "5cqw 7cqw 0" }}>
          <div style={{ width: "12cqw", height: "1.4cqw", borderRadius: 99, background: "#ddd", margin: "0 auto 5cqw" }} />
          <div style={{ fontSize: "7.2cqw", fontWeight: 600, lineHeight: 1.1 }}>{p.name}</div>
          <div style={{ fontSize: "3.6cqw", color: "#8a8984", marginTop: "1.4cqw" }}>{p.kind || p.tagline}</div>
          <div style={{ display: "flex", alignItems: "center", gap: "2cqw", marginTop: "3.4cqw", fontSize: "4.2cqw" }}>
            <span style={{ color: accent, letterSpacing: ".1em" }}>★★★★★</span>
            <span style={{ color: "#8a8984", fontSize: "3.4cqw" }}>4.9 · 2.1k</span>
          </div>
          <div className="mgn-bars" style={{ marginTop: "4cqw" }}>
            <span />
            <span style={{ width: "88%" }} />
            <span style={{ width: "64%" }} />
          </div>
          <div style={{ ...abs, left: "7cqw", right: "7cqw", bottom: "7cqw", height: "13cqw", borderRadius: 99, background: accent, color: "#fff", display: "grid", placeItems: "center", fontSize: "4.4cqw", fontWeight: 600 }}>
            Continue
          </div>
        </div>
      </div>
    )

  if (kind === "stats") {
    const pct = 68
    const C = 2 * Math.PI * 40
    const bars = [42, 66, 50, 92, 72, 34, 80]
    return (
      <div className="mgn-screen">
        <Status />
        <div style={{ ...abs, left: "7cqw", right: "7cqw", top: "15cqw" }}>
          <div style={{ fontSize: "3.8cqw", color: "#8a8984" }}>This week</div>
          <div style={{ fontSize: "7.4cqw", fontWeight: 600, marginTop: ".6cqw" }}>Your progress</div>
          <div style={{ position: "relative", width: "52cqw", height: "52cqw", margin: "6cqw auto 0" }}>
            <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}>
              <circle cx="50" cy="50" r="40" fill="none" stroke="#e6e4de" strokeWidth="10" />
              <circle cx="50" cy="50" r="40" fill="none" stroke={accent} strokeWidth="10" strokeLinecap="round" strokeDasharray={(C * pct) / 100 + " " + C} />
            </svg>
            <div style={{ ...abs, inset: 0, display: "grid", placeContent: "center", textAlign: "center" }}>
              <div style={{ fontSize: "10cqw", fontWeight: 600 }}>{pct}%</div>
              <div style={{ fontSize: "3.4cqw", color: "#8a8984" }}>of your goal</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "2.6cqw", height: "22cqw", marginTop: "7cqw" }}>
            {bars.map((h, k) => (
              <span key={k} style={{ flex: 1, height: h + "%", borderRadius: "2cqw", background: accent, opacity: k === 3 ? 1 : 0.3 }} />
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "3cqw", color: "#8a8984", marginTop: "1.6cqw", padding: "0 1cqw" }}>
            {["M", "T", "W", "T", "F", "S", "S"].map((d, k) => (
              <span key={k}>{d}</span>
            ))}
          </div>
          {[0, 1].map((k) => (
            <div key={k} style={{ display: "flex", gap: "3cqw", alignItems: "center", marginTop: "5cqw" }}>
              <div style={{ position: "relative", width: "12cqw", height: "12cqw", borderRadius: "3cqw", overflow: "hidden", flex: "none" }}>
                <Pic src={im(k + 1)} />
              </div>
              <div className="mgn-bars" style={{ flex: 1 }}>
                <span style={{ width: k ? "62%" : "78%", background: "#cfccc5" }} />
                <span style={{ width: "44%" }} />
              </div>
            </div>
          ))}
        </div>
        <Tabbar accent={accent} on={2} />
      </div>
    )
  }

  // feed
  return (
    <div className="mgn-screen">
      <Status />
      <div style={{ ...abs, left: "7cqw", right: "7cqw", top: "15cqw" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "3.8cqw", color: "#8a8984" }}>Good morning</div>
            <div style={{ fontSize: "7.4cqw", fontWeight: 600, marginTop: ".6cqw" }}>{p.name}</div>
          </div>
          <span style={{ width: "10cqw", height: "10cqw", borderRadius: "50%", background: accent, opacity: 0.9 }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "2.4cqw", height: "11cqw", borderRadius: 99, background: "#ebe9e3", marginTop: "5cqw", padding: "0 4cqw", fontSize: "3.6cqw", color: "#8a8984" }}>
          <span style={{ width: "3.6cqw", height: "3.6cqw", borderRadius: "50%", border: ".6cqw solid #8a8984" }} />
          Search
        </div>
        <div style={{ display: "flex", gap: "2cqw", marginTop: "4cqw" }}>
          {["For you", "New", "Saved"].map((c, k) => (
            <span key={c} className="mgn-chip" style={k ? undefined : { background: accent, color: "#fff" }}>
              {c}
            </span>
          ))}
        </div>
        <div style={{ position: "relative", height: "66cqw", borderRadius: "7cqw", overflow: "hidden", marginTop: "4.6cqw" }}>
          <Pic src={im(0)} />
          <div style={{ ...abs, inset: 0, background: "linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(0,0,0,.7))" }} />
          <div style={{ ...abs, left: "5cqw", right: "5cqw", bottom: "4.6cqw", color: "#fff" }}>
            <div style={{ fontSize: "5.4cqw", fontWeight: 600 }}>{p.tagline ? p.tagline.split(/[,.]/)[0] : p.name}</div>
            <div style={{ fontSize: "3.4cqw", opacity: 0.8, marginTop: "1cqw" }}>Picked for you</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3cqw", marginTop: "3cqw" }}>
          {[1, 2].map((k) => (
            <div key={k} style={{ position: "relative", height: "34cqw", borderRadius: "5cqw", overflow: "hidden" }}>
              <Pic src={im(k)} />
            </div>
          ))}
        </div>
      </div>
      <Tabbar accent={accent} />
    </div>
  )
}

function Phone({ p, kind, shift = 0 }: { p: MgnProject; kind: MgnScreen; shift?: number }) {
  return (
    <div className="mgn-phone" role="img" aria-label={p.name + " — " + kind + " screen"}>
      <div className="mgn-phone-body">
        <Screen kind={kind} p={p} shift={shift} />
        <span className="mgn-island" />
      </div>
    </div>
  )
}

function TiltPhone({ slot, p, kind }: { slot: number; p: MgnProject; kind: MgnScreen }) {
  const inner = React.useRef(null as HTMLDivElement | null)
  const move = (e: React.PointerEvent) => {
    if (!inner.current || e.pointerType === "touch" || reducedMotion()) return
    const r = e.currentTarget.getBoundingClientRect()
    const dx = (e.clientX - r.left) / r.width - 0.5
    const dy = (e.clientY - r.top) / r.height - 0.5
    gsap.to(inner.current, { rotationY: dx * 22, rotationX: -dy * 16, duration: 0.6, ease: "power3.out", overwrite: "auto" })
  }
  const leave = () => {
    if (inner.current) gsap.to(inner.current, { rotationY: 0, rotationX: 0, duration: 1, ease: "elastic.out(1,0.5)", overwrite: "auto" })
  }
  return (
    <div className="mgn-trio-p" data-slot={slot} data-depth={[0.7, 1, 0.4][slot]}>
      <div className="mgn-tilt" ref={inner} onPointerMove={move} onPointerLeave={leave}>
        <Phone p={p} kind={kind} shift={slot} />
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------- sheets */

type SheetInfo = { id: string; label: string; tone: "paper" | "night"; morph: boolean }

function Sheet({ info, className, flip, children }: { info: SheetInfo; className?: string; flip?: boolean; children: React.ReactNode }) {
  return (
    <section
      id={info.id}
      className={"mgn-sheet" + (className ? " " + className : "")}
      data-tone={info.tone}
      data-sheet={info.id}
      data-sec=""
      data-label={info.label}
      data-flip={flip ? "true" : undefined}
    >
      {info.tone === "night" && <div className="mgn-sheet-bg" data-morph={info.morph ? "true" : undefined} />}
      <div className="mgn-grain" aria-hidden="true" />
      {children}
    </section>
  )
}

const ORBIT_TILT = (-18 * Math.PI) / 180

function Cover({ info, title, name, role, year, location, docLabel, inkTrail, scrollLabel, workLabel, onWork, onNext }: {
  info: SheetInfo; title: string; name: string; role: string; year: string; location: string; docLabel: string; inkTrail: boolean; scrollLabel: string
  workLabel: string; onWork?: () => void; onNext?: () => void
}) {
  const chars = Array.from(title)
  let orbitAt = title.toLowerCase().lastIndexOf("0")
  if (orbitAt < 0) orbitAt = chars.length - 1
  const sparkle = React.useMemo(() => sparklePath(0, 0, 13), [])
  const heart = React.useMemo(() => heartPath(0, 0, 13), [])
  const starRef = React.useRef(null as SVGPathElement | null)
  const canvasRef = React.useRef(null as HTMLCanvasElement | null)
  const start = orbitPoint(0.15, 92, 30, ORBIT_TILT)

  const morphStar = (toHeart: boolean) => {
    if (!starRef.current) return
    gsap.to(starRef.current, { morphSVG: toHeart ? heart : sparkle, duration: reducedMotion() ? 0 : 0.6, ease: "back.out(2)", overwrite: "auto" })
  }

  React.useEffect(() => {
    const cv = canvasRef.current
    const host = cv && cv.parentElement
    if (!inkTrail || !cv || !host || reducedMotion()) return
    const ctx = cv.getContext("2d")
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const resize = () => {
      cv.width = Math.round(host.clientWidth * dpr)
      cv.height = Math.round(host.clientHeight * dpr)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)
    const readPen = () => getComputedStyle(host).getPropertyValue("--mgn-pen").trim() || "#7d84ef"
    let pen = readPen()
    const themeObserver = new MutationObserver(() => { pen = readPen() })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })
    const LIFE = 950
    const pts = [] as { x: number; y: number; t: number; gap: boolean }[]
    let raf = 0
    const draw = () => {
      raf = 0
      const now = performance.now()
      while (pts.length && now - pts[0].t > LIFE) pts.shift()
      ctx.clearRect(0, 0, cv.width, cv.height)
      ctx.lineCap = "round"
      ctx.lineJoin = "round"
      ctx.strokeStyle = pen
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1]
        const b = pts[i]
        if (b.gap) continue
        const life = 1 - (now - b.t) / LIFE
        ctx.globalAlpha = clamp(life, 0, 1) * 0.9
        ctx.lineWidth = (0.5 + 2.1 * life) * dpr
        ctx.beginPath()
        ctx.moveTo(a.x * dpr, a.y * dpr)
        ctx.lineTo(b.x * dpr, b.y * dpr)
        ctx.stroke()
      }
      if (pts.length) raf = requestAnimationFrame(draw)
    }
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect()
      const now = performance.now()
      const last = pts[pts.length - 1]
      pts.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: now, gap: !last || now - last.t > 90 })
      if (!raf) raf = requestAnimationFrame(draw)
    }
    host.addEventListener("pointermove", onMove)
    return () => {
      host.removeEventListener("pointermove", onMove)
      themeObserver.disconnect()
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [inkTrail])

  return (
    <Sheet info={info} className="mgn-cover">
      <canvas ref={canvasRef} className="mgn-canvas" aria-hidden="true" />
      <div className="mgn-cover-in">
        <h1 className="mgn-display mgn-title" aria-label={title + " — " + name + ", " + role} tabIndex={-1}>
          {chars.map((c, i) => (
            <span key={i} className="mgn-l" aria-hidden="true">
              <span className="mgn-lc">
                <span className="mgn-li">{c === " " ? " " : c}</span>
              </span>
              {i === orbitAt && (
                <span className="mgn-orbit">
                  <svg className="mgn-orbit-back mgn-ink" viewBox="-100 -100 200 200" style={{ width: "1.32em", height: "1.32em", left: "-.66em", top: "-.66em" }}>
                    <g transform="rotate(-18)">
                      <path className="mgn-draw" pathLength={1} d="M-92 0A92 30 0 0 1 92 0" />
                    </g>
                  </svg>
                  <svg className="mgn-ink" viewBox="-100 -100 200 200" style={{ width: "1.32em", height: "1.32em", left: "-.66em", top: "-.66em", zIndex: 2 }}>
                    <g transform="rotate(-18)">
                      <path className="mgn-draw" pathLength={1} d="M92 0A92 30 0 0 1 -92 0" />
                    </g>
                    <g className="mgn-star-g" transform={"translate(" + start.x.toFixed(2) + " " + start.y.toFixed(2) + ")"}>
                      <g className="mgn-star-s">
                        <path ref={starRef} d={sparkle} style={{ fill: "var(--mgn-pen)", stroke: "none" }} />
                      </g>
                    </g>
                  </svg>
                </span>
              )}
            </span>
          ))}
          <span className="mgn-sig mgn-hand" onPointerEnter={() => morphStar(true)} onPointerLeave={() => morphStar(false)}>
            <svg className="mgn-sig-arrow mgn-ink" viewBox="0 0 150 110" aria-hidden="true">
              <path className="mgn-draw" pathLength={1} d="M146 14C128 34 104 30 101 17C98 4 120 2 117 24C114 48 70 74 24 96" />
              <path className="mgn-draw" pathLength={1} d="M30 80L22 97L41 99" />
            </svg>
            <span className="mgn-write">{name}</span>
          </span>
        </h1>
        <div className="mgn-pill-wrap">
          <span className="mgn-pill">
            {role}
            <PenMark kind="oval" seed={9} padX={12} padY={9} />
          </span>
        </div>
        {onWork && workLabel && (
          <button type="button" className="mgn-cover-cta" onClick={onWork}>
            <span>{workLabel}</span>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </button>
        )}
      </div>
      <div className="mgn-cover-meta">
        <span>
          {location} — {year}
        </span>
        {onNext ? (
          <button type="button" className="mgn-hint" onClick={onNext}>
            <span>{scrollLabel}</span>
            <svg viewBox="0 0 22 40" className="mgn-ink" aria-hidden="true">
              <path d="M11 2c-6 6 6 10 0 16s6 10 0 18" />
              <path d="M5 31l6 7 6-7" />
            </svg>
          </button>
        ) : (
          <span className="mgn-hint" aria-hidden="true">
            {scrollLabel}
            <svg viewBox="0 0 22 40" className="mgn-ink">
              <path d="M11 2c-6 6 6 10 0 16s6 10 0 18" />
              <path d="M5 31l6 7 6-7" />
            </svg>
          </span>
        )}
        <span>{docLabel}</span>
      </div>
    </Sheet>
  )
}

const TRAIT_SPOTS: { at: Pt; a: Pt; b: Pt; bend: number }[] = [
  { at: [104, 40], a: [122, 60], b: [150, 94], bend: 0.22 },
  { at: [398, 38], a: [380, 58], b: [352, 94], bend: -0.22 },
  { at: [64, 226], a: [84, 248], b: [126, 262], bend: -0.3 },
  { at: [438, 300], a: [418, 282], b: [374, 270], bend: -0.28 },
  { at: [112, 488], a: [130, 468], b: [158, 438], bend: 0.25 },
  { at: [392, 490], a: [372, 470], b: [342, 440], bend: -0.25 },
]

function Hello({ info, portrait, traits, greeting, bio, name }: {
  info: SheetInfo; portrait: string; traits: string[]; greeting: string; bio: string; name: string
}) {
  const layer = React.useRef(null as HTMLDivElement | null)
  const pic = React.useRef(null as HTMLDivElement | null)
  const move = (e: React.PointerEvent) => {
    if (e.pointerType === "touch" || reducedMotion()) return
    const r = e.currentTarget.getBoundingClientRect()
    const dx = (e.clientX - r.left) / r.width - 0.5
    const dy = (e.clientY - r.top) / r.height - 0.5
    gsap.to(layer.current, { x: dx * 18, y: dy * 14, duration: 0.8, ease: "power3.out", overwrite: "auto" })
    gsap.to(pic.current, { x: -dx * 8, y: -dy * 6, duration: 0.8, ease: "power3.out", overwrite: "auto" })
  }
  const leave = () => gsap.to([layer.current, pic.current], { x: 0, y: 0, duration: 1, ease: "power3.out", overwrite: "auto" })
  const list = traits.slice(0, TRAIT_SPOTS.length)
  return (
    <Sheet info={info}>
      <div className="mgn-two">
        <div className="mgn-traits" data-ink onPointerMove={move} onPointerLeave={leave}>
          <div className="mgn-portrait" ref={pic}>
            <div className="mgn-portrait-img">{portrait && <img src={photo(portrait, 720)} alt={name} loading="lazy" decoding="async" />}</div>
            <PenMark kind="box" seed={21} padX={10} padY={10} />
            <PenMark kind="box" seed={22} padX={16} padY={16} />
          </div>
          <div ref={layer} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <svg viewBox="0 0 500 520" className="mgn-ink" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
              {list.map((_, i) => (
                <Arrow key={i} a={TRAIT_SPOTS[i].a} b={TRAIT_SPOTS[i].b} bend={TRAIT_SPOTS[i].bend} head={8} />
              ))}
            </svg>
            {list.map((t, i) => (
              <span key={i} className="mgn-trait mgn-hand" style={{ left: TRAIT_SPOTS[i].at[0] / 5 + "%", top: TRAIT_SPOTS[i].at[1] / 5.2 + "%" }}>
                <span className="mgn-write">{t}</span>
              </span>
            ))}
          </div>
        </div>
        <div className="mgn-hello-copy">
          <Heading text={greeting} seed={10} />
          <p className="mgn-p" data-ink>
            <Marked text={bio} seed={100} />
          </p>
        </div>
      </div>
    </Sheet>
  )
}

/** One card on the journey graph: a summary that opens into details on hover (mouse) or click/tap/keyboard. */
function JourneyItem({ entry, index, first, last, lane, merge, fork }: {
  entry: MgnEducation; index: number; first: boolean; last: boolean; lane: "main" | "branch"; merge: boolean; fork: boolean
}) {
  const [hover, setHover] = React.useState(false)
  const [pinned, setPinned] = React.useState(first)
  const hoverTimer = React.useRef(0)
  React.useEffect(() => () => window.clearTimeout(hoverTimer.current), [])
  const id = React.useId()
  const note = entry.summary || entry.place
  const placeInMore = !!(entry.summary && entry.place)
  const hasMore = !!(entry.description || placeInMore || entry.tags?.length)
  const open = hasMore && (hover || pinned)
  const title = entry.circled ? (
    <span className="mgn-mk">
      {entry.title}
      <PenMark kind="oval" seed={30 + index} padX={12} padY={7} />
    </span>
  ) : (
    entry.title
  )
  const head = (
    <>
      <span>
        {entry.period && <span className="mgn-tl-period">{entry.period}</span>}
        <span className="mgn-tl-title mgn-edu-t">{title}</span>
        {note && <span className="mgn-tl-sum">{note}</span>}
      </span>
      {hasMore && (
        <span className="mgn-tl-chev" aria-hidden="true">
          <svg viewBox="0 0 16 16"><path d="M3 6l5 5 5-5" /></svg>
        </span>
      )}
    </>
  )
  return (
    <li
      className="mgn-tl-item"
      data-lane={lane}
      data-first={first || undefined}
      data-last={last || undefined}
      data-merge={merge || undefined}
      data-fork={fork || undefined}
    >
      <div className="mgn-tl-graph" aria-hidden="true">
        <span className="mgn-tl-line" data-lane="main" />
        {(lane === "branch" || merge) && <span className="mgn-tl-line" data-lane="branch" />}
        {merge && (
          <svg className="mgn-tl-curve" viewBox="0 0 55 62" preserveAspectRatio="none"><path pathLength={1} d="M14 29 C35 29 47 42 47 62" /></svg>
        )}
        {fork && (
          <svg className="mgn-tl-curve" viewBox="0 0 55 62" preserveAspectRatio="none"><path pathLength={1} d="M47 0 C47 17 35 29 14 29" /></svg>
        )}
        <span className="mgn-tl-node" />
      </div>
      <article
        className="mgn-tl-card"
        data-open={open}
        data-more={hasMore}
        onPointerEnter={(ev) => {
          if (ev.pointerType !== "mouse") return
          window.clearTimeout(hoverTimer.current)
          hoverTimer.current = window.setTimeout(() => setHover(true), 180)
        }}
        onPointerLeave={() => {
          window.clearTimeout(hoverTimer.current)
          setHover(false)
        }}
      >
        {hasMore ? (
          <button
            type="button"
            className="mgn-tl-head"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => {
              if (pinned) {
                setPinned(false)
                setHover(false)
              } else setPinned(true)
            }}
          >
            {head}
          </button>
        ) : (
          <div className="mgn-tl-head">{head}</div>
        )}
        {hasMore && (
          <div className="mgn-tl-more" id={id} role="region" inert={!open}>
            <div className="mgn-tl-more-in">
              <div className="mgn-tl-more-body">
                {placeInMore && <p className="mgn-tl-place">{entry.place}</p>}
                {entry.description && <p className="mgn-p mgn-tl-desc">{entry.description}</p>}
                {!!entry.tags?.length && (
                  <ul className="mgn-tl-tags">
                    {entry.tags.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
      </article>
    </li>
  )
}

function Education({ info, intro, education, lanes, cvUrl, qrImage, qrLink, cvNote, languages, labels }: {
  info: SheetInfo; intro: string; education: MgnEducation[]; lanes?: { main: string; branch: string }; cvUrl: string | null; qrImage?: string; qrLink?: string; cvNote: string; languages: MgnLanguage[]; labels: MgnLabels
}) {
  const laneOf = (e?: MgnEducation) => (e?.lane === "branch" ? "branch" : "main")
  return (
    <Sheet info={info}>
      <div className="mgn-edu">
        <div>
          <Heading text={cap(info.label)} seed={11} />
          {intro && (
            <p className="mgn-p mgn-edu-intro mgn-muted" data-rise>
              {intro}
            </p>
          )}
          {lanes && (
            <ul className="mgn-tl-legend" data-rise>
              <li data-lane="main">{lanes.main}</li>
              <li data-lane="branch">{lanes.branch}</li>
            </ul>
          )}
          <ol className="mgn-tl" data-ink aria-label={cap(info.label)}>
            {education.map((e, i) => {
              const lane = laneOf(e)
              return (
                <JourneyItem
                  key={i}
                  entry={e}
                  index={i}
                  lane={lane}
                  first={i === 0}
                  last={i === education.length - 1}
                  merge={lane === "main" && i + 1 < education.length && laneOf(education[i + 1]) === "branch"}
                  fork={lane === "main" && i > 0 && laneOf(education[i - 1]) === "branch"}
                />
              )
            })}
          </ol>
        </div>
        {(cvUrl || qrImage || languages.length > 0) && (
          <div>
            {(cvUrl || qrImage) && (
              <div className="mgn-qr-wrap" data-ink>
                <a className="mgn-qr" href={qrLink || cvUrl || qrImage} target="_blank" rel="noreferrer" aria-label={qrImage ? "Zalo" : labels.openCv}>
                  <span className="mgn-qr-tag">
                    <span className="mgn-write">{labels.scan}</span>
                  </span>
                  {qrImage ? <img src={qrImage} alt="QR Zalo" width={190} height={190} loading="lazy" decoding="async" /> : <QRCode text={cvUrl as string} />}
                </a>
                <div className="mgn-cvnote mgn-hand">
                  <svg viewBox="0 0 90 60" className="mgn-ink" aria-hidden="true">
                    <Arrow a={[84, 50]} b={[10, 16]} bend={-0.3} head={9} />
                  </svg>
                  <span className="mgn-write">{cvNote}</span>
                </div>
              </div>
            )}
            {languages.length > 0 && (
              <div className="mgn-langs" data-ink>
                <h3>{labels.languages}</h3>
                {languages.map((l, i) => (
                  <div className="mgn-lang" key={i}>
                    <b>{l.name}</b>
                    <span className="mgn-muted">{l.level}</span>
                    <svg viewBox="0 0 200 16" preserveAspectRatio="none" aria-label={l.name + ": " + Math.round(clamp(l.value, 0, 1) * 100) + "%"} role="img">
                      <path d="M2 9H198" style={{ stroke: "var(--rule)", strokeWidth: 1.2, fill: "none" }} />
                      <path className="mgn-draw" pathLength={1} d={handLine(2, 2 + 196 * clamp(l.value, 0.02, 1), 8.5, 40 + i)} style={{ stroke: "var(--mgn-pen)", strokeWidth: 2.4, fill: "none", strokeLinecap: "round" }} />
                    </svg>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Sheet>
  )
}

function Skills({ info, tools, techGroups, toolNote, intro, skills, books, booksNote, toolkitNote, techCountLabel }: {
  info: SheetInfo; tools: MgnTool[]; techGroups?: MgnTechGroup[]; toolNote: string; intro: string; skills: string[]; books: { title: string; color: string }[]; booksNote: string; toolkitNote: string; techCountLabel: string
}) {
  const [on, setOn] = React.useState(-1)
  const [hoverKey, setHoverKey] = React.useState<string | null>(null)
  const [pinnedKey, setPinnedKey] = React.useState<string | null>(null)
  const activeKey = hoverKey ?? pinnedKey
  const activeItem = React.useMemo(() => {
    if (!techGroups || !activeKey) return null
    for (let gi = 0; gi < techGroups.length; gi++) {
      const g = techGroups[gi]
      for (let ii = 0; ii < g.items.length; ii++) {
        if (`${gi}-${ii}` === activeKey) return g.items[ii]
      }
    }
    return null
  }, [techGroups, activeKey])

  if (techGroups && techGroups.length > 0) {
    const spotlight = activeItem ? activeItem.name + (activeItem.note ? " — " + activeItem.note : "") : toolNote
    return (
      <Sheet info={info}>
        <div className="mgn-skills">
          <div className="mgn-tech-head">
            <div>
              <Heading text={cap(info.label)} seed={12} />
              {intro && (
                <p className="mgn-p mgn-muted mgn-tech-intro" data-rise>
                  {intro}
                </p>
              )}
            </div>
            {spotlight && (
              <div className="mgn-tech-note mgn-hand" aria-live="polite">
                <span key={activeKey || "default"} className="mgn-note-swap">
                  {spotlight}
                </span>
              </div>
            )}
          </div>
          <div className="mgn-tech-groups" onPointerLeave={() => setHoverKey(null)}>
            {techGroups.map((group, gi) => {
              const groupActive = activeItem && activeKey?.startsWith(`${gi}-`) ? activeItem : null
              return (
                <section key={group.title} className="mgn-tech-group" aria-labelledby={`mgn-tg-${gi}`} data-rise>
                  <div className="mgn-tech-group-head">
                    <span className="mgn-tech-index mgn-hand">
                      {pad2(gi + 1)} · {group.items.length} {techCountLabel}
                    </span>
                    <h3 id={`mgn-tg-${gi}`} className="mgn-tech-group-title">
                      {group.title}
                    </h3>
                    {group.description && <p className="mgn-tech-group-desc">{group.description}</p>}
                  </div>
                  <div>
                    <div className="mgn-tech-grid">
                      {group.items.map((item, ii) => {
                        const key = `${gi}-${ii}`
                        const isOn = activeKey === key
                        return (
                          <button
                            key={item.name + "-" + ii}
                            type="button"
                            className="mgn-tech-card"
                            data-on={isOn}
                            aria-pressed={pinnedKey === key}
                            onPointerEnter={(ev) => {
                              if (ev.pointerType === "mouse") setHoverKey(key)
                            }}
                            onFocus={() => setHoverKey(key)}
                            onBlur={() => setHoverKey((prev) => (prev === key ? null : prev))}
                            onClick={() => {
                              setPinnedKey((prev) => (prev === key ? null : key))
                            }}
                          >
                            <span className="mgn-tech-icon">
                              <TechIcon name={item.icon} />
                            </span>
                            <span className="mgn-tech-name">{item.name}</span>
                          </button>
                        )
                      })}
                    </div>
                    {groupActive && (
                      <div className="mgn-tech-inline-note mgn-hand" aria-live="polite">
                        {groupActive.name + (groupActive.note ? " — " + groupActive.note : "")}
                      </div>
                    )}
                  </div>
                </section>
              )
            })}
          </div>
        </div>
      </Sheet>
    )
  }

  const note = on >= 0 && tools[on] ? tools[on].name + (tools[on].note ? " — " + tools[on].note : "") : toolNote
  return (
    <Sheet info={info}>
      <div className="mgn-skills">
        <div className="mgn-skills-top">
          <div>
            <Heading text={cap(info.label)} seed={12} />
            <div className="mgn-tools" data-ink onPointerLeave={() => setOn(-1)}>
              {tools.map((t, i) => (
                <button
                  key={i}
                  className="mgn-tool"
                  style={{ background: t.bg, color: t.fg }}
                  data-on={on === i}
                  aria-label={t.name}
                  onPointerEnter={() => setOn(i)}
                  onFocus={() => setOn(i)}
                  onBlur={() => setOn(-1)}
                  onClick={() => setOn(i)}
                >
                  {t.mark === "figma" ? <FigmaMark /> : t.mark}
                </button>
              ))}
              <PenMark kind="oval" seed={13} padX={6} padY={6} />
            </div>
            <div className="mgn-tool-note mgn-hand" aria-live="polite">
              <span key={on} className="mgn-note-swap">
                {note}
              </span>
            </div>
          </div>
          {books.length > 0 && (
            <div className="mgn-books" data-ink>
              <BookStack books={books} />
              <div className="mgn-books-note mgn-hand">
                <span className="mgn-write">{booksNote}</span>
                <svg viewBox="0 0 60 50" className="mgn-ink" aria-hidden="true" style={{ display: "block", width: 54, height: 44, marginLeft: "auto" }}>
                  <Arrow a={[44, 4]} b={[18, 44]} bend={-0.35} head={8} />
                </svg>
              </div>
            </div>
          )}
        </div>
        <div className="mgn-skills-low">
          <div>
            <p className="mgn-p mgn-muted" data-rise>
              {intro}
            </p>
            {toolkitNote && (
              <div className="mgn-more mgn-hand" data-ink>
                <Doodle kind="pencil" />
                <span className="mgn-write">{toolkitNote}</span>
              </div>
            )}
          </div>
          <ul className="mgn-skill-list" data-rise>
            {skills.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      </div>
    </Sheet>
  )
}

function AppPreviewFrame({ preview, labels }: { preview: MgnProjectAppPreview; labels: MgnLabels }) {
  const [lessonIdx, setLessonIdx] = React.useState(0)
  const [selectedOption, setSelectedOption] = React.useState<number | null>(null)
  const current = preview.lessons[lessonIdx] ?? preview.lessons[0]

  if (!current) return null

  const picked = selectedOption !== null ? current.options[selectedOption] : null

  return (
    <div className="mgn-app-frame">
      <div className="mgn-app-bar">
        <div className="mgn-app-bar-left">
          <span className="mgn-app-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="mgn-app-brand">{preview.brand}</span>
        </div>
        <span className="mgn-app-context">{preview.context}</span>
      </div>
      <div className="mgn-app-body">
        <div className="mgn-app-pane">
          <p className="mgn-app-label">{preview.lessonsLabel}</p>
          <div className="mgn-app-lessons">
            {preview.lessons.map((lesson, idx) => (
              <button
                key={lesson.title}
                type="button"
                className="mgn-app-lesson"
                aria-pressed={idx === lessonIdx}
                onClick={() => {
                  setLessonIdx(idx)
                  setSelectedOption(null)
                }}
              >
                <span className="mgn-app-lesson-tag">{lesson.tag}</span>
                <span className="mgn-app-lesson-title">{lesson.title}</span>
                <span className="mgn-app-lesson-topic">{lesson.topic}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="mgn-app-pane">
          <p className="mgn-app-label">{preview.practiceLabel}</p>
          <p className="mgn-app-question">{current.question}</p>
          <div className="mgn-app-options">
            {current.options.map((opt, idx) => {
              const isSelected = selectedOption === idx
              const state = isSelected ? (opt.correct ? "correct" : "wrong") : undefined
              return (
                <button
                  key={opt.text}
                  type="button"
                  className="mgn-app-option"
                  data-state={state}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedOption(idx)}
                >
                  <span>{opt.text}</span>
                  {isSelected && (
                    <span className="mgn-app-badge">
                      {opt.correct ? labels.correctAnswer : labels.tryAgainAnswer}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          <p className="mgn-app-feedback" aria-live="polite">
            {picked ? (picked.correct ? current.feedback : labels.tryAgainAnswer) : labels.selectAnswerHint}
          </p>
        </div>
      </div>
    </div>
  )
}

function PreviewLightbox({
  items,
  index,
  labels,
  onSelect,
  onClose,
}: {
  items: MgnProjectPreview[]
  index: number
  labels: MgnLabels
  onSelect: (nextIndex: number) => void
  onClose: () => void
}) {
  const closeRef = React.useRef<HTMLButtonElement>(null)
  const swipeRef = React.useRef<{ x: number; y: number; id: number } | null>(null)
  const titleId = React.useId()
  const item = items[index]

  React.useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        onClose()
      } else if (items.length > 1 && event.key === "ArrowLeft") {
        event.preventDefault()
        onSelect((index - 1 + items.length) % items.length)
      } else if (items.length > 1 && event.key === "ArrowRight") {
        event.preventDefault()
        onSelect((index + 1) % items.length)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [index, items.length, onClose, onSelect])

  const handleDialogKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return
    const focusables = event.currentTarget.querySelectorAll<HTMLElement>("button, a[href]")
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (!first || !last) return
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  if (!item || typeof document === "undefined") return null

  return createPortal(
    <div
      className="mgn-lightbox"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="mgn-lightbox-dialog" onKeyDown={handleDialogKey}>
        <div className="mgn-lightbox-head">
          <div className="mgn-lightbox-title-wrap">
            <h3 id={titleId} className="mgn-lightbox-title">{item.title}</h3>
            {items.length > 1 && (
              <span className="mgn-lightbox-count">
                {index + 1} / {items.length}
              </span>
            )}
          </div>
          <button ref={closeRef} type="button" className="mgn-lightbox-btn" onClick={onClose} aria-label={labels.closePreview}>
            {labels.close}
          </button>
        </div>
        <div
          className="mgn-lightbox-stage"
          onPointerDown={(event) => {
            if (items.length < 2) return
            if (event.pointerType === "mouse" && event.button !== 0) return
            swipeRef.current = { x: event.clientX, y: event.clientY, id: event.pointerId }
          }}
          onPointerUp={(event) => {
            const start = swipeRef.current
            swipeRef.current = null
            if (!start || start.id !== event.pointerId || items.length < 2) return
            const dx = event.clientX - start.x
            const dy = event.clientY - start.y
            if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.2) {
              if (dx < 0) onSelect((index + 1) % items.length)
              else onSelect((index - 1 + items.length) % items.length)
            }
          }}
          onPointerCancel={() => {
            swipeRef.current = null
          }}
        >
          <Image src={item.src} alt={item.alt} fill sizes="100vw" loading="eager" />
        </div>
        <div className="mgn-lightbox-foot">
          <div className="mgn-lightbox-nav">
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  className="mgn-lightbox-btn"
                  onClick={() => onSelect((index - 1 + items.length) % items.length)}
                  aria-label={labels.prevPreview}
                >
                  ← {labels.prevPreview}
                </button>
                <button
                  type="button"
                  className="mgn-lightbox-btn"
                  onClick={() => onSelect((index + 1) % items.length)}
                  aria-label={labels.nextPreview}
                >
                  {labels.nextPreview} →
                </button>
              </>
            )}
          </div>
          <a className="mgn-lightbox-link" href={encodeURI(item.src)} target="_blank" rel="noreferrer">
            {labels.openOriginal}
          </a>
        </div>
      </div>
    </div>,
    document.body,
  )
}

type MomentStackSlot = { x: number; y: number; r: number; s: number; o: number }
const MOMENT_SLOTS: readonly MomentStackSlot[] = [
  { x: 0, y: 0, r: 0, s: 1, o: 1 },
  { x: 14, y: 8, r: 2.8, s: 0.962, o: 0.96 },
  { x: -12, y: 15, r: -2.4, s: 0.924, o: 0.88 },
  { x: 18, y: 22, r: 4.1, s: 0.888, o: 0.72 },
]

function lerpSlot(a: MomentStackSlot, b: MomentStackSlot, t: number): MomentStackSlot {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    r: a.r + (b.r - a.r) * t,
    s: a.s + (b.s - a.s) * t,
    o: a.o + (b.o - a.o) * t,
  }
}

function MomentsDeck({
  moments,
  label,
  labels,
  loadedSrcs,
  onImageLoad,
  onOpenLightbox,
}: {
  moments: MgnProjectMoment[]
  label: string
  labels: MgnLabels
  loadedSrcs: Record<string, boolean>
  onImageLoad: (src: string) => void
  onOpenLightbox: (index: number, trigger: HTMLButtonElement | null, onSync: (idx: number) => void) => void
}) {
  const total = moments.length
  const [active, setActive] = React.useState(0)
  const [drag, setDrag] = React.useState({ dx: 0, dy: 0, active: false, width: 460 })
  const [leaving, setLeaving] = React.useState<{ idx: number; dir: -1 | 1; x: number; y: number; r: number; seq: number } | null>(null)
  const [returning, setReturning] = React.useState<{ idx: number; x: string; y: string; r: string; o: number; seq: number } | null>(null)
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const expandBtnRef = React.useRef<HTMLButtonElement | null>(null)
  const seqRef = React.useRef(0)
  const leaveTimerRef = React.useRef<number | null>(null)
  const returnTimerRef = React.useRef<number | null>(null)
  const pointerRef = React.useRef({
    id: -1,
    down: false,
    axis: "none" as "none" | "x" | "y",
    startX: 0,
    startY: 0,
    dx: 0,
    dy: 0,
    lastX: 0,
    lastT: 0,
    vx: 0,
    width: 460,
    moved: false,
  })

  const safeActive = total > 0 ? ((active % total) + total) % total : 0
  const prevIdx = total > 1 ? (safeActive - 1 + total) % total : 0

  React.useEffect(() => {
    return () => {
      if (leaveTimerRef.current) window.clearTimeout(leaveTimerRef.current)
      if (returnTimerRef.current) window.clearTimeout(returnTimerRef.current)
    }
  }, [])

  const clearTimers = React.useCallback(() => {
    if (leaveTimerRef.current) {
      window.clearTimeout(leaveTimerRef.current)
      leaveTimerRef.current = null
    }
    if (returnTimerRef.current) {
      window.clearTimeout(returnTimerRef.current)
      returnTimerRef.current = null
    }
  }, [])

  const syncIndex = React.useCallback((nextIdx: number) => {
    if (total <= 0) return
    clearTimers()
    setLeaving(null)
    setReturning(null)
    setActive(((nextIdx % total) + total) % total)
  }, [clearTimers, total])

  const goNext = React.useCallback((fromX = 0, fromY = 0, dir: -1 | 1 = -1) => {
    if (total < 2) return
    const nextIdx = (safeActive + 1) % total
    clearTimers()
    setReturning(null)
    if (reducedMotion()) {
      setLeaving(null)
      setActive(nextIdx)
      return
    }
    const seq = ++seqRef.current
    setLeaving({ idx: safeActive, dir, x: fromX, y: fromY, r: fromX * 0.042, seq })
    setActive(nextIdx)
    leaveTimerRef.current = window.setTimeout(() => {
      setLeaving((cur) => (cur && cur.seq === seq ? null : cur))
      leaveTimerRef.current = null
    }, 360)
  }, [clearTimers, safeActive, total])

  const goPrev = React.useCallback((enter?: { x: string; y: string; r: string; o: number }) => {
    if (total < 2) return
    const targetIdx = (safeActive - 1 + total) % total
    clearTimers()
    setLeaving(null)
    if (reducedMotion()) {
      setReturning(null)
      setActive(targetIdx)
      return
    }
    const seq = ++seqRef.current
    setReturning({
      idx: targetIdx,
      x: enter?.x ?? "-88%",
      y: enter?.y ?? "-12px",
      r: enter?.r ?? "-10deg",
      o: enter?.o ?? 0,
      seq,
    })
    setActive(targetIdx)
    returnTimerRef.current = window.setTimeout(() => {
      setReturning((cur) => (cur && cur.seq === seq ? null : cur))
      returnTimerRef.current = null
    }, 380)
  }, [clearTimers, safeActive, total])

  const goTo = React.useCallback((target: number) => {
    if (total < 2 || target === safeActive) return
    const forwardDist = (target - safeActive + total) % total
    const backwardDist = (safeActive - target + total) % total
    clearTimers()
    if (reducedMotion()) {
      setLeaving(null)
      setReturning(null)
      setActive(target)
      return
    }
    const seq = ++seqRef.current
    if (forwardDist <= backwardDist) {
      setReturning(null)
      setLeaving({ idx: safeActive, dir: -1, x: 0, y: 0, r: 0, seq })
      setActive(target)
      leaveTimerRef.current = window.setTimeout(() => {
        setLeaving((cur) => (cur && cur.seq === seq ? null : cur))
        leaveTimerRef.current = null
      }, 360)
    } else {
      setLeaving(null)
      setReturning({ idx: target, x: "-88%", y: "-12px", r: "-10deg", o: 0, seq })
      setActive(target)
      returnTimerRef.current = window.setTimeout(() => {
        setReturning((cur) => (cur && cur.seq === seq ? null : cur))
        returnTimerRef.current = null
      }, 380)
    }
  }, [clearTimers, safeActive, total])

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") return
    if ((event.target as HTMLElement).closest("button")) return
    const width = stageRef.current?.offsetWidth || 460
    const now = performance.now()
    pointerRef.current = {
      id: event.pointerId,
      down: true,
      axis: "none",
      startX: event.clientX,
      startY: event.clientY,
      dx: 0,
      dy: 0,
      lastX: event.clientX,
      lastT: now,
      vx: 0,
      width,
      moved: false,
    }
  }

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const p = pointerRef.current
    if (!p.down || event.pointerId !== p.id || total < 2) return
    const dx = event.clientX - p.startX
    const dy = event.clientY - p.startY

    if (p.axis === "none") {
      const absX = Math.abs(dx)
      const absY = Math.abs(dy)
      if (absX < 7 && absY < 7) return
      if (absY > absX * 1.15) {
        p.axis = "y"
        p.down = false
        return
      }
      p.axis = "x"
      p.moved = true
      try {
        event.currentTarget.setPointerCapture(event.pointerId)
      } catch {
        // Ignore if capture is unsupported
      }
    }

    if (p.axis !== "x") return
    const now = performance.now()
    const dt = Math.max(1, now - p.lastT)
    p.vx = (event.clientX - p.lastX) / dt
    p.lastX = event.clientX
    p.lastT = now
    p.dx = dx
    p.dy = clamp(dy * 0.28, -42, 42)
    setDrag({ dx: p.dx, dy: p.dy, active: true, width: p.width })
  }

  const finishPointer = (event: React.PointerEvent<HTMLElement>, cancelled: boolean) => {
    const p = pointerRef.current
    if (!p.down || event.pointerId !== p.id) return
    p.down = false
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId)
      } catch {
        // Ignore
      }
    }

    const wasHorizontal = p.axis === "x"
    const dx = p.dx
    const dy = p.dy
    const vx = p.vx
    const width = p.width
    const moved = p.moved
    p.axis = "none"
    p.dx = 0
    p.dy = 0

    if (wasHorizontal) {
      setDrag({ dx: 0, dy: 0, active: false, width })
      if (!cancelled && total > 1) {
        const threshold = Math.min(82, width * 0.16)
        if (dx < -threshold || (dx < -24 && vx < -0.32)) {
          goNext(dx, dy, -1)
          return
        }
        if (dx > threshold || (dx > 24 && vx > 0.32)) {
          const pull = clamp(dx / Math.max(160, width * 0.42), 0, 1)
          const startX = -width * 0.88 + dx * 0.92
          const startY = -12 * (1 - pull)
          const startR = -10 * (1 - pull)
          goPrev({
            x: `${Math.round(startX)}px`,
            y: `${Math.round(startY)}px`,
            r: `${startR.toFixed(1)}deg`,
            o: clamp(pull * 1.35, 0.2, 1),
          })
          return
        }
      }
      return
    }

    if (!cancelled && !moved) {
      onOpenLightbox(safeActive, expandBtnRef.current, syncIndex)
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (total < 2) return
    if (event.key === "ArrowRight") {
      event.preventDefault()
      goNext()
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      goPrev()
    }
  }

  if (total === 0) return null

  const maxVisibleDepth = Math.min(MOMENT_SLOTS.length - 1, total - 1)
  const leftProgress = drag.active && drag.dx < 0 ? clamp(Math.abs(drag.dx) / Math.max(140, drag.width * 0.36), 0, 1) : 0
  const rightProgress = drag.active && drag.dx > 0 ? clamp(drag.dx / Math.max(160, drag.width * 0.42), 0, 1) : 0

  // Collect cards to render: visible stack (0..maxVisibleDepth), plus optional leaving or dragging-in prev card
  const renderIndices = new Set<number>()
  for (let d = 0; d <= maxVisibleDepth; d++) {
    renderIndices.add((safeActive + d) % total)
  }
  if (total > 1) renderIndices.add(prevIdx)
  if (leaving) renderIndices.add(leaving.idx)
  if (returning) renderIndices.add(returning.idx)

  const currentMoment = moments[safeActive]
  const sizerMoment = moments.reduce((longest, item) => (item.caption.length > longest.caption.length ? item : longest), moments[0])

  return (
    <div
      className="mgn-moments"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={handleKeyDown}
    >
      {total > 1 && (
        <div className="mgn-moments-top">
          <span className="mgn-moments-hint" aria-hidden="true">
            <svg viewBox="0 0 24 16">
              <path d="M5 8h14M15 4l4 4-4 4M9 4 5 8l4 4" />
            </svg>
            <span>{labels.momentsHint}</span>
          </span>
        </div>
      )}

      <div className="mgn-deck-stage" ref={stageRef}>
        <div className="mgn-deck-stack">
          {/* Flow sizer keeps exact Polaroid proportions without layout shift */}
          <figure className="mgn-moment-card mgn-deck-sizer" aria-hidden="true">
            <div className="mgn-moment-photo" />
            <figcaption className="mgn-moment-foot">
              <p className="mgn-moment-caption">{sizerMoment.caption}</p>
              {sizerMoment.tag && <span className="mgn-moment-tag">{sizerMoment.tag}</span>}
            </figcaption>
          </figure>

          {Array.from(renderIndices).map((idx) => {
            const item = moments[idx]
            const offset = (idx - safeActive + total) % total
            const isLeaving = leaving?.idx === idx
            const isReturning = returning?.idx === idx
            const isIncomingDrag = drag.active && drag.dx > 0 && idx === prevIdx && idx !== safeActive && !isLeaving
            const isTop = offset === 0 && !isLeaving
            const isVisibleBack = offset > 0 && offset <= maxVisibleDepth && !isLeaving && !isIncomingDrag

            // Keep prevIdx pre-mounted & hidden when idle so pulling it from the left is instant
            const isHiddenPreload = !isTop && !isVisibleBack && !isLeaving && !isIncomingDrag

            let zIndex = 1
            let anim: "leave" | "return" | undefined
            const cardStyle: React.CSSProperties & Record<string, string | number> = {}

            if (isLeaving && leaving) {
              zIndex = 7
              anim = "leave"
              cardStyle["--leave-x"] = `${Math.round(leaving.x)}px`
              cardStyle["--leave-y"] = `${Math.round(leaving.y)}px`
              cardStyle["--leave-r"] = `${leaving.r.toFixed(1)}deg`
              cardStyle["--leave-dir"] = leaving.dir
            } else if (isIncomingDrag) {
              zIndex = 6
              const x = -drag.width * 0.88 + drag.dx * 0.92
              const y = -12 * (1 - rightProgress)
              const r = -10 * (1 - rightProgress)
              cardStyle.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${r.toFixed(2)}deg) scale(${(0.97 + 0.03 * rightProgress).toFixed(3)})`
              cardStyle.opacity = clamp(rightProgress * 1.35, 0, 1)
            } else if (isTop) {
              zIndex = 4
              if (isReturning && returning) {
                anim = "return"
                cardStyle["--enter-x"] = returning.x
                cardStyle["--enter-y"] = returning.y
                cardStyle["--enter-r"] = returning.r
                cardStyle["--enter-o"] = returning.o
              } else if (drag.active && drag.dx < 0) {
                cardStyle.transform = `translate3d(${drag.dx.toFixed(1)}px, ${drag.dy.toFixed(1)}px, 0) rotate(${(drag.dx * 0.042).toFixed(2)}deg)`
                cardStyle.opacity = 1
              } else if (drag.active && drag.dx > 0) {
                const slot = lerpSlot(MOMENT_SLOTS[0], MOMENT_SLOTS[1], rightProgress)
                cardStyle.transform = `translate3d(${slot.x.toFixed(1)}px, ${slot.y.toFixed(1)}px, 0) rotate(${slot.r.toFixed(2)}deg) scale(${slot.s.toFixed(3)})`
                cardStyle.opacity = slot.o
              } else {
                cardStyle.transform = "translate3d(0px, 0px, 0) rotate(0deg) scale(1)"
                cardStyle.opacity = 1
              }
            } else if (isVisibleBack) {
              zIndex = Math.max(1, 4 - offset)
              const baseSlot = MOMENT_SLOTS[Math.min(offset, MOMENT_SLOTS.length - 1)]
              let slot = baseSlot
              if (leftProgress > 0) {
                const targetSlot = MOMENT_SLOTS[Math.max(0, offset - 1)]
                slot = lerpSlot(baseSlot, targetSlot, leftProgress)
              } else if (rightProgress > 0) {
                const nextSlot = MOMENT_SLOTS[Math.min(MOMENT_SLOTS.length - 1, offset + 1)]
                slot = lerpSlot(baseSlot, nextSlot, rightProgress)
              }
              cardStyle.transform = `translate3d(${slot.x.toFixed(1)}px, ${slot.y.toFixed(1)}px, 0) rotate(${slot.r.toFixed(2)}deg) scale(${slot.s.toFixed(3)})`
              cardStyle.opacity = slot.o
            } else {
              zIndex = idx === prevIdx ? 5 : 0
              cardStyle.transform = idx === prevIdx
                ? "translate3d(-88%, -12px, 0) rotate(-10deg) scale(0.97)"
                : `translate3d(${MOMENT_SLOTS[MOMENT_SLOTS.length - 1].x}px, ${MOMENT_SLOTS[MOMENT_SLOTS.length - 1].y}px, 0) rotate(${MOMENT_SLOTS[MOMENT_SLOTS.length - 1].r}deg) scale(${MOMENT_SLOTS[MOMENT_SLOTS.length - 1].s})`
              cardStyle.opacity = 0
            }

            cardStyle.zIndex = zIndex
            const depthAttr = isTop ? "0" : isVisibleBack ? String(offset) : "3"
            const eager = offset <= 1 || idx === prevIdx

            return (
              <figure
                key={item.src}
                className="mgn-moment-card mgn-deck-card"
                data-top={isTop ? "true" : undefined}
                data-depth={depthAttr}
                data-dragging={drag.active && (isTop || isIncomingDrag || isVisibleBack) ? "true" : undefined}
                data-passive={!isTop || isHiddenPreload ? "true" : undefined}
                data-anim={anim}
                style={cardStyle}
                aria-hidden={!isTop}
                onPointerDown={isTop ? onPointerDown : undefined}
                onPointerMove={isTop ? onPointerMove : undefined}
                onPointerUp={isTop ? (event) => finishPointer(event, false) : undefined}
                onPointerCancel={isTop ? (event) => finishPointer(event, true) : undefined}
              >
                <div className="mgn-moment-photo" data-loaded={loadedSrcs[item.src] ? "true" : undefined}>
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 640px) 92vw, (max-width: 960px) 78vw, 560px"
                    loading={eager ? "eager" : "lazy"}
                    draggable={false}
                    style={item.position ? { objectPosition: item.position } : undefined}
                    onLoad={() => onImageLoad(item.src)}
                  />
                  {isTop && (
                    <button
                      ref={expandBtnRef}
                      type="button"
                      className="mgn-moment-expand"
                      aria-label={`${labels.viewPreview}: ${item.caption}`}
                      onClick={(event) => {
                        event.stopPropagation()
                        onOpenLightbox(idx, event.currentTarget, syncIndex)
                      }}
                    >
                      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10 2.5h3.5V6M6 13.5H2.5V10M13.5 2.5 9.2 6.8M2.5 13.5l4.3-4.3" />
                      </svg>
                      <span>{labels.expandMoment}</span>
                    </button>
                  )}
                </div>
                <figcaption className="mgn-moment-foot">
                  <p className="mgn-moment-caption">{item.caption}</p>
                  {item.tag && <span className="mgn-moment-tag">{item.tag}</span>}
                </figcaption>
              </figure>
            )
          })}
        </div>
      </div>

      {total > 1 && (
        <div className="mgn-moments-nav">
          <div className="mgn-moments-dots" role="group" aria-label={label}>
            {moments.map((item, idx) => (
              <button
                key={item.src}
                type="button"
                className="mgn-moments-dot"
                aria-label={labels.goToMoment(idx + 1)}
                aria-current={idx === safeActive ? "true" : undefined}
                onClick={() => goTo(idx)}
              >
                <span aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="mgn-moments-controls">
            <span className="mgn-moments-count" aria-live="polite" aria-atomic="true">
              {pad2(safeActive + 1)} / {pad2(total)}
            </span>
            <button
              type="button"
              className="mgn-moments-btn"
              aria-label={labels.prevMoment}
              onClick={() => goPrev()}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 5 7.5 10l5 5" /></svg>
            </button>
            <button
              type="button"
              className="mgn-moments-btn"
              aria-label={labels.nextMoment}
              onClick={() => goNext()}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 5 12.5 10l-5 5" /></svg>
            </button>
          </div>
        </div>
      )}
      <span className="sr-only" aria-live="polite">{currentMoment.caption}</span>
    </div>
  )
}

function PreviewsCoverflow({
  previews,
  label,
  labels,
  loadedSrcs,
  onImageLoad,
  onOpenLightbox,
}: {
  previews: MgnProjectPreview[]
  label: string
  labels: MgnLabels
  loadedSrcs: Record<string, boolean>
  onImageLoad: (src: string) => void
  onOpenLightbox: (index: number, trigger: HTMLButtonElement | null, onSync: (idx: number) => void) => void
}) {
  const total = previews.length
  const initialIndex = total >= 3 ? Math.floor((total - 1) / 2) : 0
  const [active, setActive] = React.useState(initialIndex)
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const swiperRef = React.useRef<Swiper | null>(null)
  const draggedRef = React.useRef(false)
  const dragResetTimerRef = React.useRef<number | null>(null)

  const safeActive = total > 0 ? clamp(active, 0, total - 1) : 0
  const keysSig = previews.map((item) => item.href || item.title).join("|")

  const syncIndex = React.useCallback((nextIdx: number) => {
    if (total <= 0) return
    const target = ((nextIdx % total) + total) % total
    setActive(target)
    if (swiperRef.current && !swiperRef.current.destroyed) {
      swiperRef.current.slideTo(target)
    }
  }, [total])

  useIso(() => {
    const el = containerRef.current
    if (!el || total === 0) return

    const reduce = reducedMotion()
    const startIdx = total >= 3 ? Math.floor((total - 1) / 2) : 0

    const instance = new Swiper(el, {
      modules: [EffectCoverflow],
      effect: "coverflow",
      grabCursor: total > 1,
      centeredSlides: true,
      slidesPerView: "auto",
      initialSlide: startIdx,
      rewind: total > 1,
      speed: reduce ? 0 : 420,
      threshold: 6,
      allowTouchMove: total > 1,
      preventClicks: true,
      preventClicksPropagation: true,
      watchSlidesProgress: true,
      observer: true,
      observeParents: true,
      coverflowEffect: reduce
        ? {
            rotate: 0,
            stretch: 0,
            depth: 0,
            scale: 0.94,
            modifier: 1,
            slideShadows: false,
          }
        : {
            rotate: 42,
            stretch: 36,
            depth: 125,
            modifier: 1,
            slideShadows: true,
          },
      on: {
        touchStart() {
          if (dragResetTimerRef.current) {
            window.clearTimeout(dragResetTimerRef.current)
            dragResetTimerRef.current = null
          }
          draggedRef.current = false
        },
        sliderMove() {
          draggedRef.current = true
        },
        touchEnd() {
          if (dragResetTimerRef.current) window.clearTimeout(dragResetTimerRef.current)
          dragResetTimerRef.current = window.setTimeout(() => {
            draggedRef.current = false
            dragResetTimerRef.current = null
          }, 80)
        },
        activeIndexChange(sw) {
          setActive(sw.activeIndex)
        },
      },
    })

    swiperRef.current = instance
    setActive(instance.activeIndex)

    const ro = new ResizeObserver(() => {
      if (!instance.destroyed) instance.update()
    })
    ro.observe(el)

    return () => {
      if (dragResetTimerRef.current) {
        window.clearTimeout(dragResetTimerRef.current)
        dragResetTimerRef.current = null
      }
      ro.disconnect()
      swiperRef.current = null
      if (!instance.destroyed) instance.destroy(true, true)
    }
  }, [total, keysSig])

  const goPrev = React.useCallback(() => {
    if (total < 2) return
    swiperRef.current?.slidePrev()
  }, [total])

  const goNext = React.useCallback(() => {
    if (total < 2) return
    swiperRef.current?.slideNext()
  }, [total])

  const goTo = React.useCallback((idx: number) => {
    if (total < 2) return
    swiperRef.current?.slideTo(idx)
  }, [total])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (total < 2) return
    if (event.key === "ArrowRight") {
      event.preventDefault()
      goNext()
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      goPrev()
    }
  }

  if (total === 0) return null

  const currentItem = previews[safeActive]

  return (
    <div
      className="mgn-coverflow"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={handleKeyDown}
    >
      {total > 1 && (
        <div className="mgn-coverflow-top">
          <span className="mgn-coverflow-hint" aria-hidden="true">
            <svg viewBox="0 0 24 16">
              <path d="M5 8h14M15 4l4 4-4 4M9 4 5 8l4 4" />
            </svg>
            <span>{labels.previewsHint}</span>
          </span>
        </div>
      )}

      <div
        ref={containerRef}
        className="swiper mgn-coverflow-swiper"
        data-single={total === 1 ? "true" : undefined}
      >
        <div className="swiper-wrapper">
          {previews.map((item, idx) => {
            const actionText = item.actionLabel || labels.previewAction
            const isActive = idx === safeActive
            const eager = Math.abs(idx - safeActive) <= 1
            const cardContent = (
              <>
                <span className="mgn-preview-frame" data-loaded={item.src ? (loadedSrcs[item.src] ? "true" : undefined) : "true"}>
                  {item.src && (
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 640px) 74vw, (max-width: 960px) 60vw, 400px"
                      loading={eager ? "eager" : "lazy"}
                      draggable={false}
                      onLoad={() => onImageLoad(item.src)}
                    />
                  )}
                  {item.badge && (
                    <span
                      className="mgn-preview-badge"
                      data-status={item.actionLabel === "Chơi ngay" ? "ready" : "pending"}
                    >
                      <span className="mgn-preview-badge-dot" aria-hidden="true" />
                      {item.badge}
                    </span>
                  )}
                </span>
                <span className="mgn-preview-body">
                  <span className="mgn-preview-title">{item.title}</span>
                  <span className="mgn-preview-action" aria-hidden="true">
                    <span>{actionText}</span>
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8h10M9 4l4 4-4 4" />
                    </svg>
                  </span>
                </span>
              </>
            )

            return (
              <div className="swiper-slide mgn-coverflow-slide" key={item.href || item.title}>
                {item.href ? (
                  <Link
                    href={item.href}
                    className="mgn-preview-card"
                    draggable={false}
                    aria-label={`${actionText} ${item.title}`}
                    aria-current={isActive ? "true" : undefined}
                    onFocus={() => {
                      if (!isActive) goTo(idx)
                    }}
                    onClick={(event) => {
                      if (draggedRef.current) {
                        event.preventDefault()
                        event.stopPropagation()
                        return
                      }
                      if (!isActive) {
                        event.preventDefault()
                        goTo(idx)
                      }
                    }}
                  >
                    {cardContent}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="mgn-preview-card"
                    aria-label={`${labels.viewPreview} ${item.title}`}
                    aria-current={isActive ? "true" : undefined}
                    onFocus={() => {
                      if (!isActive) goTo(idx)
                    }}
                    onClick={(event) => {
                      if (draggedRef.current) {
                        event.preventDefault()
                        event.stopPropagation()
                        return
                      }
                      if (!isActive) {
                        goTo(idx)
                        return
                      }
                      onOpenLightbox(idx, event.currentTarget, syncIndex)
                    }}
                  >
                    {cardContent}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {total > 1 && (
        <div className="mgn-coverflow-nav">
          <div className="mgn-coverflow-dots" role="group" aria-label={label}>
            {previews.map((item, idx) => (
              <button
                key={item.href || item.title}
                type="button"
                className="mgn-coverflow-dot"
                aria-label={labels.goToPreview(idx + 1, item.title)}
                aria-current={idx === safeActive ? "true" : undefined}
                onClick={() => goTo(idx)}
              >
                <span aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="mgn-coverflow-controls">
            <span className="mgn-coverflow-count" aria-live="polite" aria-atomic="true">
              {pad2(safeActive + 1)} / {pad2(total)}
            </span>
            <button
              type="button"
              className="mgn-coverflow-btn"
              aria-label={labels.prevPreview}
              onClick={goPrev}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 5 7.5 10l5 5" /></svg>
            </button>
            <button
              type="button"
              className="mgn-coverflow-btn"
              aria-label={labels.nextPreview}
              onClick={goNext}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 5 12.5 10l-5 5" /></svg>
            </button>
          </div>
        </div>
      )}
      <span className="sr-only" aria-live="polite">{currentItem.title}</span>
    </div>
  )
}

function ProjectList({ info, projects, note, labels }: { info: SheetInfo; projects: MgnProject[]; note?: string; labels: MgnLabels }) {
  const [lightbox, setLightbox] = React.useState<{
    items: MgnProjectPreview[]
    index: number
    onSync?: (idx: number) => void
  } | null>(null)
  const [loadedSrcs, setLoadedSrcs] = React.useState<Record<string, boolean>>({})
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)

  const markLoaded = React.useCallback((src: string) => {
    setLoadedSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }))
  }, [])

  const closeLightbox = React.useCallback(() => {
    setLightbox(null)
    window.requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }))
  }, [])

  return (
    <Sheet info={info}>
      <div className="mgn-projects-list">
        <div className="mgn-projects-list-head">
          <Heading text={labels.projectsHeading} seed={14} />
          {note && <p className="mgn-projects-list-note">{note}</p>}
        </div>
        <div className="mgn-project-entries">
          {projects.map((project, i) => {
            const hasPreviews = Boolean(project.previews && project.previews.length > 0)
            const hasMoments = Boolean(project.moments && project.moments.length > 0)
            const hasApp = Boolean(project.appPreview)
            const hasMedia = hasPreviews || hasMoments || hasApp

            return (
              <article className="mgn-project-entry" data-media={hasMedia} key={project.name}>
                <div className="mgn-project-meta">
                  <p className="mgn-project-kicker">
                    <span className="mgn-project-num">{pad2(i + 1)}</span>
                    {project.kind && <span>· {project.kind}</span>}
                    {project.year && <span>· {project.year}</span>}
                  </p>
                  <h3 className="mgn-display mgn-project-name">{project.name}</h3>
                  <p className="mgn-p" data-ink>
                    <Marked text={project.summary} seed={200 + i * 11} />
                  </p>
                  {project.highlights && project.highlights.length > 0 && (
                    <ul className="mgn-project-facts">
                      {project.highlights.map((fact) => (
                        <li key={fact}>{fact}</li>
                      ))}
                    </ul>
                  )}
                  {project.href && (
                    <a className="mgn-project-action" href={project.href} target="_blank" rel="noreferrer">
                      <span>{labels.visitProject}</span>
                      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8h10M9 4l4 4-4 4" />
                      </svg>
                    </a>
                  )}
                </div>

                {hasMedia && (
                  <div className="mgn-project-media">
                    {project.appPreview && <AppPreviewFrame preview={project.appPreview} labels={labels} />}
                    {project.previews && project.previews.length > 0 && (
                      <PreviewsCoverflow
                        previews={project.previews}
                        label={project.name}
                        labels={labels}
                        loadedSrcs={loadedSrcs}
                        onImageLoad={markLoaded}
                        onOpenLightbox={(idx, trigger, onSync) => {
                          triggerRef.current = trigger
                          setLightbox({
                            items: project.previews!,
                            index: idx,
                            onSync,
                          })
                        }}
                      />
                    )}
                    {project.moments && project.moments.length > 0 && (
                      <MomentsDeck
                        moments={project.moments}
                        label={project.name}
                        labels={labels}
                        loadedSrcs={loadedSrcs}
                        onImageLoad={markLoaded}
                        onOpenLightbox={(idx, trigger, onSync) => {
                          triggerRef.current = trigger
                          setLightbox({
                            items: project.moments!.map((m) => ({
                              title: m.tag ? `${m.caption} · ${m.tag}` : m.caption,
                              src: m.src,
                              alt: m.alt,
                            })),
                            index: idx,
                            onSync,
                          })
                        }}
                      />
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </div>
      {lightbox && (
        <PreviewLightbox
          items={lightbox.items}
          index={lightbox.index}
          labels={labels}
          onSelect={(nextIndex) => {
            lightbox.onSync?.(nextIndex)
            setLightbox((prev) => (prev ? { ...prev, index: nextIndex } : null))
          }}
          onClose={closeLightbox}
        />
      )}
    </Sheet>
  )
}

function Deal({ info, projects, note, emptyMessage, labels, onOpen }: {
  info: SheetInfo; projects: MgnProject[]; note: string; emptyMessage: string; labels: MgnLabels; onOpen: (i: number) => void
}) {
  if (!projects.length) {
    return (
      <Sheet info={info}>
        <div className="mgn-projects-empty">
          <Heading text={labels.projectsHeading} seed={14} />
          <p className="mgn-p mgn-muted" data-rise>{emptyMessage}</p>
        </div>
      </Sheet>
    )
  }

  return (
    <Sheet info={info} className="mgn-deal">
      <div className="mgn-deal-stage">
        <div className="mgn-deal-head">
          <Heading text={labels.projectsHeading} seed={14} />
          {note && (
            <div className="mgn-deal-note mgn-hand" data-ink>
              <span className="mgn-write">{note}</span>
              <svg viewBox="0 0 60 50" className="mgn-ink" aria-hidden="true" style={{ display: "block", width: 54, height: 44, marginLeft: "auto", marginRight: "20%" }}>
                <Arrow a={[40, 4]} b={[22, 46]} bend={0.3} head={8} />
              </svg>
            </div>
          )}
        </div>
        <div className="mgn-row">
          {projects.map((p, i) => (
            <div className="mgn-card" key={i}>
              {p.tag && (
                <span className="mgn-card-tag mgn-hand" aria-hidden="true">
                  <span className="mgn-card-write">{p.tag}</span>
                  <svg viewBox="0 0 24 30" className="mgn-ink">
                    <Arrow a={[12, 2]} b={[12, 27]} bend={i % 2 ? 0.25 : -0.25} head={6} />
                  </svg>
                </span>
              )}
              <button onClick={() => onOpen(i)} aria-label={labels.openProject(p.name)}>
                <Phone p={p} kind="cover" />
              </button>
              <span className="mgn-card-label mgn-hand">
                <span className="mgn-card-write">
                  {i + 1}. {p.name}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </Sheet>
  )
}

function Case({ info, p, i, flip, labels }: { info: SheetInfo; p: MgnProject; i: number; flip: boolean; labels: MgnLabels }) {
  const kinds = p.screens && p.screens.length ? p.screens : (["feed", "cover", "detail"] as MgnScreen[])
  const trio = [kinds[0], kinds[1] || kinds[0], kinds[2] || kinds[0]]
  const meta = [p.kind, p.year].filter(Boolean).join(", ")
  return (
    <Sheet info={info} className="mgn-case-wrap" flip={flip}>
      <div className="mgn-case">
        <div className="mgn-case-copy">
          <div className="mgn-eyebrow mgn-hand" data-ink>
            <span className="mgn-write">
              {pad2(i + 1)}
              {meta ? " — " + meta : ""}
            </span>
          </div>
          <Heading text={p.name} seed={40 + i} className="mgn-case-title" />
          <p className="mgn-p" data-ink>
            <Marked text={p.summary} seed={200 + i * 11} />
          </p>
          {p.challenge && (
            <div className="mgn-challenge" data-ink>
              <span className="mgn-challenge-l mgn-hand mgn-mk">
                <span className="mgn-write">{labels.challenge}</span>
                <PenMark kind="oval" seed={60 + i} padX={4} padY={4} />
              </span>
              <span className="mgn-challenge-t">{p.challenge}</span>
            </div>
          )}
          {p.stats && p.stats.length > 0 && (
            <div className="mgn-stats" data-ink>
              {p.stats.slice(0, 3).map((s, k) => (
                <div className="mgn-stat" key={k}>
                  <span className="mgn-stat-n mgn-hand mgn-mk">
                    <span className="mgn-count" data-value={s.value} data-decimals={s.decimals || 0}>
                      {formatCount(s.value, s.decimals || 0)}
                    </span>
                    {s.suffix}
                    <PenMark kind="oval" seed={70 + i * 3 + k} padX={8} padY={3} />
                  </span>
                  <span className="mgn-stat-l">{s.label}</span>
                </div>
              ))}
            </div>
          )}
          {p.href && (
            <a className="mgn-visit" href={p.href} target="_blank" rel="noreferrer">
              {labels.visitProject}
              <svg viewBox="0 0 34 16" className="mgn-ink" aria-hidden="true">
                <path d="M2 9c8-3 18-3 29-1" />
                <path d="M25 3l6 5-6 5" />
              </svg>
            </a>
          )}
        </div>
        <div className="mgn-trio">
          {trio.map((k, slot) => (
            <TiltPhone key={slot} slot={slot} p={p} kind={k} />
          ))}
          {p.note && (
            <div className="mgn-case-note mgn-hand" data-ink>
              <svg viewBox="0 0 60 46" className="mgn-ink" aria-hidden="true" style={flip ? { marginLeft: "auto", transform: "scaleX(-1)" } : undefined}>
                <Arrow a={[8, 44]} b={[46, 6]} bend={-0.3} head={8} />
              </svg>
              <span className="mgn-write">{p.note}</span>
            </div>
          )}
        </div>
      </div>
    </Sheet>
  )
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function Testimonials({ info, testimonials, note, labels }: {
  info: SheetInfo; testimonials: MgnTestimonial[]; note: string; labels: MgnLabels
}) {
  const [idx, setIdx] = React.useState(0)
  const [dir, setDir] = React.useState<"next" | "prev" | "">("")
  const [brokenAvatars, setBrokenAvatars] = React.useState<Record<number, boolean>>({})
  const swipeStart = React.useRef<number | null>(null)
  const total = testimonials.length
  const safeIdx = total > 0 ? idx % total : 0
  const current = testimonials[safeIdx]

  if (!current) return null

  const go = (nextIdx: number, direction: "next" | "prev") => {
    setDir(direction)
    setIdx((nextIdx + total) % total)
  }
  const prev = () => go(safeIdx - 1, "prev")
  const next = () => go(safeIdx + 1, "next")

  const onKeyDown = (ev: React.KeyboardEvent<HTMLDivElement>) => {
    if (total <= 1) return
    if (ev.key === "ArrowLeft") {
      ev.preventDefault()
      prev()
    } else if (ev.key === "ArrowRight") {
      ev.preventDefault()
      next()
    }
  }

  return (
    <Sheet info={info}>
      <div className="mgn-testi">
        <div className="mgn-testi-head">
          <Heading text={labels.testimonialsHeading} seed={14} />
          {note && (
            <div className="mgn-testi-note mgn-hand" data-ink>
              <span className="mgn-write">{note}</span>
            </div>
          )}
        </div>

        <div
          className="mgn-testi-carousel"
          role="region"
          aria-roledescription="carousel"
          aria-label={labels.testimonialsHeading}
          tabIndex={total > 1 ? 0 : undefined}
          onKeyDown={onKeyDown}
          data-rise
        >
          <div
            className="mgn-testi-stage"
            onPointerDown={(ev) => {
              if (ev.pointerType === "touch") swipeStart.current = ev.clientX
            }}
            onPointerUp={(ev) => {
              if (swipeStart.current === null || total <= 1) return
              const dx = ev.clientX - swipeStart.current
              swipeStart.current = null
              if (dx <= -42) next()
              else if (dx >= 42) prev()
            }}
            onPointerCancel={() => {
              swipeStart.current = null
            }}
          >
            <article
              key={safeIdx}
              className="mgn-testi-slide"
              data-dir={dir || undefined}
              aria-live="polite"
            >
              <div className="mgn-testi-top">
                <svg className="mgn-testi-mark" viewBox="0 0 56 42" fill="none" aria-hidden="true">
                  <path
                    d="M23.2 4.5C12.6 8.2 6.8 16.5 6.8 27.6c0 6.4 4.2 10.6 9.8 10.6 5.4 0 9.4-3.8 9.4-9.1 0-5.1-3.7-8.7-8.7-8.7-1.4 0-2.7.3-3.7.8.9-5.8 4.8-10.3 11.4-12.7l-1.8-4Zm28 0C40.6 8.2 34.8 16.5 34.8 27.6c0 6.4 4.2 10.6 9.8 10.6 5.4 0 9.4-3.8 9.4-9.1 0-5.1-3.7-8.7-8.7-8.7-1.4 0-2.7.3-3.7.8.9-5.8 4.8-10.3 11.4-12.7l-1.8-4Z"
                    fill="currentColor"
                  />
                </svg>
                {current.context && <span className="mgn-testi-context mgn-hand">{current.context}</span>}
              </div>

              <blockquote className="mgn-testi-quote">
                <Marked text={current.quote} seed={140 + safeIdx} />
              </blockquote>

              <footer className="mgn-testi-meta">
                <div className="mgn-testi-author">
                  <div className="mgn-testi-avatar">
                    <div className="mgn-testi-avatar-img">
                      {current.avatar && !brokenAvatars[safeIdx] ? (
                        <img
                          src={photo(current.avatar, 240)}
                          alt={current.name}
                          loading="lazy"
                          decoding="async"
                          onError={() => setBrokenAvatars((prevMap) => ({ ...prevMap, [safeIdx]: true }))}
                        />
                      ) : (
                        <span aria-hidden="true">{initialsOf(current.name)}</span>
                      )}
                    </div>
                    <PenMark kind="oval" seed={160 + safeIdx} padX={5} padY={5} />
                  </div>
                  <div className="mgn-testi-id">
                    <strong className="mgn-testi-name">{current.name}</strong>
                    <span className="mgn-testi-role">{current.role}</span>
                  </div>
                </div>

                {current.company && (
                  <div className="mgn-testi-company">
                    {typeof current.companyLogo === "string" ? (
                      <img className="mgn-testi-logo-img" src={current.companyLogo} alt={current.company} loading="lazy" decoding="async" />
                    ) : current.companyLogo ? (
                      <>
                        <span className="mgn-testi-logo-svg" aria-hidden="true">
                          {current.companyLogo}
                        </span>
                        <span className="mgn-testi-company-name">{current.company}</span>
                      </>
                    ) : (
                      <span className="mgn-testi-company-name">{current.company}</span>
                    )}
                  </div>
                )}
              </footer>
            </article>
          </div>

          {total > 1 && (
            <div className="mgn-testi-nav">
              <div className="mgn-testi-dots" role="group" aria-label={labels.testimonialsHeading}>
                {testimonials.map((t, i) => (
                  <button
                    key={t.name + "-" + i}
                    type="button"
                    className="mgn-testi-dot"
                    aria-label={labels.goToTestimonial(i + 1)}
                    aria-current={i === safeIdx ? "true" : undefined}
                    onClick={() => {
                      if (i === safeIdx) return
                      go(i, i > safeIdx ? "next" : "prev")
                    }}
                  >
                    <span aria-hidden="true" />
                  </button>
                ))}
              </div>

              <div className="mgn-testi-controls">
                <span className="mgn-testi-count" aria-hidden="true">
                  {pad2(safeIdx + 1)} / {pad2(total)}
                </span>
                <button type="button" className="mgn-testi-btn" onClick={prev} aria-label={labels.prevTestimonial}>
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M12.5 4.5L7 10l5.5 5.5" />
                  </svg>
                </button>
                <button type="button" className="mgn-testi-btn" onClick={next} aria-label={labels.nextTestimonial}>
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M7.5 4.5L13 10l-5.5 5.5" />
                  </svg>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Sheet>
  )
}

function Facts({ info, facts, note, labels }: { info: SheetInfo; facts: MgnFact[]; note: string; labels: MgnLabels }) {
  const redraw = (e: React.MouseEvent) => {
    if (reducedMotion()) return
    const paths = e.currentTarget.querySelectorAll(".mgn-draw")
    gsap.fromTo(paths, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, stagger: 0.1, ease: "power2.inOut", overwrite: true })
  }
  return (
    <Sheet info={info}>
      <div className="mgn-facts">
        <div className="mgn-facts-head">
          {note ? (
            <div className="mgn-facts-note mgn-hand" data-ink>
              <span className="mgn-write">{note}</span>
              <svg viewBox="0 0 70 50" className="mgn-ink" aria-hidden="true">
                <Arrow a={[6, 4]} b={[60, 44]} bend={0.3} head={8} />
              </svg>
            </div>
          ) : (
            <span />
          )}
          <Heading text={labels.factsHeading} seed={15} />
        </div>
        <div className="mgn-fact-grid">
          {facts.map((f, i) => (
            <button className="mgn-fact" key={i} data-ink onClick={redraw} aria-label={`${f.text} (${labels.drawAgain})`}>
              <Doodle kind={f.doodle} />
              <span className="mgn-fact-t mgn-hand">
                <span className="mgn-write">{f.text}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </Sheet>
  )
}

function inferSocialIcon(link: MgnLink): SocialIconKey {
  const s = `${link.label} ${link.href}`.toLowerCase()
  if (s.includes("github")) return "github"
  if (s.includes("facebook")) return "facebook"
  if (s.includes("instagram")) return "instagram"
  if (s.includes("tiktok")) return "tiktok"
  if (s.includes("zalo")) return "zalo"
  return "link"
}

function SystemStatusPill({ status, labels }: { status?: MgnSystemStatus; labels: MgnLabels }) {
  const [online, setOnline] = React.useState(true)
  const [clock, setClock] = React.useState("")
  const showClock = status?.showClock !== false

  React.useEffect(() => {
    const syncOnline = () => setOnline(typeof navigator === "undefined" ? true : navigator.onLine)
    syncOnline()
    window.addEventListener("online", syncOnline)
    window.addEventListener("offline", syncOnline)

    let id = 0
    if (showClock) {
      const fmt = new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })
      const tick = () => setClock(fmt.format(new Date()))
      tick()
      id = window.setInterval(tick, 1000)
    }

    return () => {
      window.removeEventListener("online", syncOnline)
      window.removeEventListener("offline", syncOnline)
      if (id) window.clearInterval(id)
    }
  }, [showClock])

  const state: "operational" | "degraded" | "maintenance" = !online ? "degraded" : (status?.state ?? "operational")
  const text = !online
    ? labels.statusOffline
    : status?.label || (state === "maintenance" ? labels.statusMaintenance : labels.statusOperational)

  return (
    <div className="mgn-sys-status" data-state={state}>
      <span className="mgn-sys-dot" aria-hidden="true" />
      <span role="status" aria-live="polite">
        {text}
      </span>
      {showClock && clock && <time className="mgn-sys-time">{clock}</time>}
    </div>
  )
}

function Thanks({ info, thanks, portrait, name, role, email, links, letter, signature, title, year, docLabel, locale, labels, navItems, footerLinks, footerStatus, showVisitCount, onJump, onTop }: {
  info: SheetInfo; thanks: string; portrait: string; name: string; role: string; email: string; links: MgnLink[]; letter: string
  signature: string; title: string; year: string; docLabel: string; locale: "en" | "vi"; labels: MgnLabels
  navItems: { id: string; label: string }[]; footerLinks?: MgnFooterLink[]; footerStatus?: MgnSystemStatus; showVisitCount?: boolean
  onJump: (id: string) => void; onTop: () => void
}) {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef(0)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  const copy = () => {
    const done = () => {
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 1800)
    }
    const mail = () => {
      window.location.href = "mailto:" + email
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(email).then(done, mail)
    else mail()
  }
  const paras = letter.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean)
  const resolvedFooterLinks: MgnFooterLink[] = footerLinks && footerLinks.length > 0
    ? footerLinks
    : navItems
        .filter((it) => it.id !== "cover" && it.id !== "thanks")
        .slice(0, 5)
        .map((it) => ({ label: it.label, section: it.id as MgnSection }))
  return (
    <Sheet info={info}>
      <div className="mgn-thanks">
        <div>
          {portrait && (
            <div className="mgn-avatar" data-ink>
              <img src={photo(portrait, 320)} alt={name} loading="lazy" decoding="async" />
              <PenMark kind="oval" seed={80} padX={9} padY={9} />
            </div>
          )}
          <Heading text={thanks} seed={16} className="mgn-thanks-title" />
          {email && (
            <div className="mgn-touch">
              <b>{labels.contact}</b>
              <span className="mgn-touch-addr">
                {email}
                <PenMark kind="under" seed={81} padX={1} padY={6} />
              </span>
              <div className="mgn-touch-actions">
                <a className="mgn-email-cta" href={"mailto:" + email}>
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="m3.5 6 6.5 4.8L16.5 6" />
                  </svg>
                  <span>{labels.sendEmail}</span>
                </a>
                <button type="button" className="mgn-email" onClick={copy} aria-label={`${labels.copyEmail} ${email}`}>
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <rect x="7" y="7" width="9.5" height="9.5" rx="1.8" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 13H4a1.5 1.5 0 0 1-1.5-1.5V4A1.5 1.5 0 0 1 4 2.5h7.5A1.5 1.5 0 0 1 13 4v.5" />
                  </svg>
                  <span>{labels.copyEmail}</span>
                </button>
                <span className="mgn-copied" data-on={copied} aria-live="polite">
                  {copied ? labels.copied : ""}
                </span>
              </div>
            </div>
          )}
          {links.length > 0 && (
            <div className="mgn-links">
              {links.map((l, i) => {
                const key = l.icon || inferSocialIcon(l)
                return (
                  <a key={i} href={l.href} target="_blank" rel="noreferrer">
                    <span className="mgn-link-icon">
                      <SocialIcon name={key} />
                    </span>
                    <span>{l.label}</span>
                  </a>
                )
              })}
            </div>
          )}
        </div>
        <div className="mgn-letter mgn-hand" data-ink>
          {paras.map((t, i) => (
            <p key={i} className="mgn-write-v">
              {t}
            </p>
          ))}
          {signature && (
            <span className="mgn-signature">
              <span className="mgn-write">{signature}</span>
              <PenMark kind="under" seed={82} padX={4} padY={9} />
            </span>
          )}
        </div>
      </div>
      <footer className="mgn-foot">
        <div className="mgn-foot-row">
          <button type="button" className="mgn-foot-brand" onClick={onTop} aria-label={`${title} — ${labels.backToTop}`}>
            <span className="mgn-foot-logo" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d={sparklePath(12, 12, 9)} fill="currentColor" />
              </svg>
            </span>
            <span className="mgn-foot-brand-text">
              <span className="mgn-foot-wordmark">{title}</span>
              <span className="mgn-foot-sub">{role || docLabel}</span>
            </span>
          </button>

          {resolvedFooterLinks.length > 0 && (
            <nav className="mgn-foot-nav" aria-label={labels.footerNavLabel}>
              {resolvedFooterLinks.map((fl, i) =>
                fl.section ? (
                  <button key={fl.label + "-" + i} type="button" className="mgn-foot-link" onClick={() => onJump(fl.section!)}>
                    {fl.label}
                  </button>
                ) : fl.href ? (
                  <a key={fl.label + "-" + i} className="mgn-foot-link" href={fl.href} target="_blank" rel="noreferrer">
                    {fl.label}
                  </a>
                ) : null,
              )}
            </nav>
          )}
        </div>

        <div className="mgn-foot-row">
          <p className="mgn-foot-copy">
            © {year} {name}. {labels.allRightsReserved}
          </p>
          <div className="mgn-foot-meta">
            {showVisitCount && <VisitCounter locale={locale} />}
            {footerStatus && footerStatus.enabled !== false && (
              <SystemStatusPill status={footerStatus} labels={labels} />
            )}
            <button type="button" className="mgn-foot-top-btn" onClick={onTop}>
              {labels.backToTop}
              <svg viewBox="0 0 16 22" width="14" height="20" className="mgn-ink" aria-hidden="true">
                <path d="M8 20C6 14 10 8 8 3" />
                <path d="M3 8l5-5 5 5" />
              </svg>
            </button>
          </div>
        </div>
      </footer>
    </Sheet>
  )
}

function Chrome({ year, docLabel, name, items, activeId, secRef, labels, open, setOpen, onJump }: {
  year: string; docLabel: string; name: string; items: { id: string; label: string }[]; activeId?: string
  secRef: React.MutableRefObject<HTMLSpanElement | null>; labels: MgnLabels
  open: boolean; setOpen: (open: boolean) => void; onJump: (id: string) => void
}) {
  const menuId = React.useId()
  const menuButtonRef = React.useRef<HTMLButtonElement>(null)
  const closeButtonRef = React.useRef<HTMLButtonElement>(null)
  const restoreFocus = React.useRef(false)

  useIso(() => {
    if (open) {
      closeButtonRef.current?.focus({ preventScroll: true })
    } else if (restoreFocus.current) {
      restoreFocus.current = false
      menuButtonRef.current?.focus({ preventScroll: true })
    }
  }, [open])

  function dismiss() {
    restoreFocus.current = true
    setOpen(false)
  }

  function handleMenuKey(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      event.preventDefault()
      dismiss()
    } else if (event.key === "Tab") {
      const buttons = event.currentTarget.querySelectorAll("button")
      const first = buttons[0]
      const last = buttons[buttons.length - 1]
      if (event.shiftKey && event.target === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && event.target === last) {
        event.preventDefault()
        first?.focus()
      }
    }
  }

  return (
    <>
      <a href="#mgn-main" className="mgn-skip">
        {labels.skipToContent}
      </a>
      <div className="mgn-top" inert={open}>
        <header className="mgn-bar">
          <span>{year}</span>
          <button ref={menuButtonRef} type="button" className="mgn-bar-btn" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(true)}>
            <svg className="mgn-bar-btn-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path strokeLinecap="round" d="M2.5 4.5h11M2.5 8h11M2.5 11.5h7.5" />
            </svg>
            <span>{labels.menuLabel ?? docLabel}</span>
            <PenMark kind="oval" seed={4} padX={2} padY={2} />
          </button>
          <span className="mgn-bar-right">
            <span className="mgn-bar-name">{name}</span>
            <span className="mgn-bar-sec" ref={secRef}>
              {items[0] ? items[0].label.toLowerCase() : ""}
            </span>
            <ThemeToggle label={labels.darkMode} lightHint={labels.switchToLight} darkHint={labels.switchToDark} />
          </span>
          <span className="mgn-progress" />
        </header>
      </div>
      <div className="mgn-hold">
        <nav id={menuId} className="mgn-index" data-open={open} inert={!open} aria-label={labels.contents} onKeyDown={handleMenuKey}>
          <button ref={closeButtonRef} className="mgn-index-close" onClick={dismiss}>
            {labels.close}
          </button>
          <ol style={{ "--rows": Math.ceil(items.length / 2) } as React.CSSProperties}>
            {items.map((it, i) => (
              <li key={it.id}>
                <button
                  aria-current={it.id === activeId ? "location" : undefined}
                  onClick={() => {
                    setOpen(false)
                    onJump(it.id)
                  }}
                >
                  <small>{pad2(i + 1)}</small>
                  <span className="mgn-mk">
                    {it.label}
                    <PenMark kind="under" seed={20 + i} padX={1} padY={6} />
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="mgn-index-foot">
            {docLabel} — {name}
          </div>
        </nav>
      </div>
    </>
  )
}

/* ---------------------------------------------------------------- template */

function cap(s: string): string {
  return s ? s[0].toUpperCase() + s.slice(1) : s
}

export default function MarginaliaPortfolioTemplate(props: MarginaliaPortfolioTemplateProps) {
  const {
    locale = "en",
    name = DEFAULTS.name,
    role = DEFAULTS.role,
    year = DEFAULTS.year,
    location = DEFAULTS.location,
    title = DEFAULTS.title,
    docLabel = DEFAULTS.docLabel,
    portrait = DEFAULTS.portrait,
    portraitPosition,
    traits = DEFAULTS.traits,
    greeting = DEFAULTS.greeting,
    bio = DEFAULTS.bio,
    educationIntro = DEFAULTS.educationIntro,
    education = DEFAULTS.education,
    educationLanes,
    cvNote = DEFAULTS.cvNote,
    languages = DEFAULTS.languages,
    tools = DEFAULTS.tools,
    techGroups,
    toolNote = DEFAULTS.toolNote,
    skillsIntro = DEFAULTS.skillsIntro,
    skills = DEFAULTS.skills,
    books = DEFAULTS.books,
    booksNote = DEFAULTS.booksNote,
    projectsNote = DEFAULTS.projectsNote,
    projects = DEFAULT_PROJECTS,
    projectsLayout = "cards",
    projectsEmptyMessage = "",
    testimonials = DEFAULTS.testimonials,
    testimonialsNote = DEFAULTS.testimonialsNote,
    facts = DEFAULTS.facts,
    factsNote = DEFAULTS.factsNote,
    thanks = DEFAULTS.thanks,
    email = DEFAULTS.email,
    links = DEFAULTS.links,
    letter = DEFAULTS.letter,
    footerLinks,
    footerStatus,
    showVisitCount = false,
    sections = DEFAULTS.sections,
    inkTrail = true,
    height = "100svh",
    className,
  } = props
  const labels = LABELS[locale]
  const cvUrl = props.cvUrl === undefined ? DEFAULTS.cvUrl : props.cvUrl
  const signature = props.signature ?? name
  const colors = { paper: "#ecebe7", night: "#2b2b2e", ink: "#242426", pen: "#7d84ef", ...props.colors }
  const fonts = props.fonts || {}
  const fontHref = fonts.href === undefined ? DEFAULT_FONT : fonts.href
  const rootRef = React.useRef(null as HTMLDivElement | null)
  const secRef = React.useRef(null as HTMLSpanElement | null)
  const [indexOpen, setIndexOpen] = React.useState(false)
  const [activeId, setActiveId] = React.useState<string>("")

  // every sheet in order, with its tone; a night sheet only grows out of a card when it follows paper
  const sheets = [] as { info: SheetInfo; kind: MgnSection; i: number }[]
  let prev = ""
  const push = (kind: MgnSection, id: string, label: string, tone: "paper" | "night", i = 0) => {
    sheets.push({ kind, i, info: { id, label, tone, morph: tone === "night" && prev !== "night" } })
    prev = tone
  }
  for (const s of sections) {
    if (s === "cases") {
      if (projectsLayout === "cards") projects.forEach((p, i) => push("cases", "case-" + i, p.name.toLowerCase(), p.tone || (i % 2 === 0 ? "night" : "paper"), i))
    } else if (s === "projects") {
      if (projects.length || projectsEmptyMessage) push(s, s, labels.sections[s], "night")
    } else if (s === "testimonials") {
      if (testimonials.length) push(s, s, labels.sections[s], "paper")
    } else if (s === "facts") {
      if (facts.length) push(s, s, labels.sections[s], "night")
    }
    else push(s, s, labels.sections[s], "paper")
  }
  const previewCounts = projectsLayout === "list" ? projects.map((project) => (project.previews?.length ?? 0) + (project.moments?.length ?? 0)).join(",") : ""
  const techCounts = techGroups ? techGroups.map((g) => g.items.length).join(",") : ""
  const animKey = sheets.map((s) => s.info.id + s.info.tone).join("|") + "|" + traits.length + "|" + testimonials.length + "|" + facts.length + "|" + Number(projects.length > 0) + "|" + projectsLayout + "|" + previewCounts + "|" + techCounts

  const jump = React.useCallback((id: string) => {
    const el = rootRef.current && (rootRef.current.querySelector('[data-sheet="' + id + '"]') as HTMLElement | null)
    if (!el) return
    const y = el.getBoundingClientRect().top + window.scrollY
    const focusDestination = () => window.requestAnimationFrame(() => {
      el.querySelector<HTMLElement>("h1, h2")?.focus({ preventScroll: true })
    })
    if (reducedMotion()) {
      window.scrollTo(0, y)
      focusDestination()
    } else {
      gsap.to(window, { scrollTo: { y, autoKill: true }, duration: 1.3, ease: "power3.inOut", onComplete: focusDestination, overwrite: "auto" })
    }
  }, [])

  const toTop = React.useCallback(() => {
    const root = rootRef.current
    if (!root) return
    const y = root.getBoundingClientRect().top + window.scrollY
    if (reducedMotion()) window.scrollTo(0, y)
    else gsap.to(window, { scrollTo: { y, autoKill: true }, duration: 1.6, ease: "power3.inOut" })
  }, [])

  useIso(() => {
    const root = rootRef.current
    if (!root) return
    const q = (s: string) => Array.from(root.querySelectorAll(s)) as HTMLElement[]
    // a staggered fromTo inside a timeline only pre-renders its first target, so
    // set every target's start state up front and tween from there
    const play = (tl: gsap.core.Timeline, els: ArrayLike<Element>, from: gsap.TweenVars, to: gsap.TweenVars, at?: gsap.Position) => {
      const list = Array.from(els)
      if (!list.length) return
      gsap.set(list, from)
      tl.to(list, to, at)
    }
    const W0 = "inset(-40% 100% -40% -6%)"
    const W1 = "inset(-40% -14% -40% -6%)"
    const mm = gsap.matchMedia()
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" }, (c) => {
      const motion = !!(c.conditions && c.conditions.motion)

      // where you are, and how far
      q("[data-sec]").forEach((el) =>
        ScrollTrigger.create({
          trigger: el,
          start: "top 40%",
          end: "bottom 40%",
          onToggle: (s) => {
            if (s.isActive) {
              if (secRef.current) secRef.current.textContent = el.dataset.label || ""
              if (el.dataset.sheet) setActiveId(el.dataset.sheet)
            }
          },
        }),
      )
      const bar = root.querySelector(".mgn-progress")
      if (bar) gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true } })
      q(".mgn-count").forEach((el) => {
        el.textContent = formatCount(parseFloat(el.dataset.value || "0"), parseInt(el.dataset.decimals || "0", 10))
      })
      if (!motion) return

      // the cover: letters rise, the name writes itself, the pen marks follow
      const cover = root.querySelector(".mgn-cover")
      if (cover) {
        const intro = gsap.timeline({ delay: 0.15 })
        play(intro, cover.querySelectorAll(".mgn-li"), { yPercent: 118, rotate: 8 }, { yPercent: 0, rotate: 0, duration: 1.2, ease: "expo.out", stagger: 0.055 }, 0)
        play(intro, cover.querySelectorAll(".mgn-write"), { clipPath: W0 }, { clipPath: W1, duration: 1.2, ease: "power1.inOut" }, 0.6)
        play(intro, cover.querySelectorAll(".mgn-draw"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut", stagger: 0.12 }, 1)
        play(intro, cover.querySelectorAll(".mgn-pill"), { scale: 0.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.9, ease: "back.out(2.2)" }, 0.75)
        play(intro, cover.querySelectorAll(".mgn-cover-cta"), { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: "power3.out" }, 0.95)
        play(intro, cover.querySelectorAll(".mgn-cover-meta > *"), { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: "power3.out", stagger: 0.08 }, 1.1)
        play(intro, cover.querySelectorAll(".mgn-star-s"), { scale: 0, rotate: -180, svgOrigin: "0 0" }, { scale: 1, rotate: 0, svgOrigin: "0 0", duration: 0.8, ease: "back.out(3)" }, 1.5)

        // …and drift apart as you leave
        const letters = cover.querySelectorAll(".mgn-l")
        const n = letters.length
        const out = gsap.timeline({ scrollTrigger: { trigger: cover, start: "top top", end: "bottom top", scrub: 0.6 } })
        letters.forEach((l, i) => {
          const R = rand(i + 3)
          out.to(l, { x: (i - (n - 1) / 2) * 26, y: -70 - R() * 170, rotation: (R() - 0.5) * 36, ease: "none" }, 0)
        })
        out.to(cover.querySelectorAll(".mgn-pill-wrap, .mgn-sig, .mgn-cover-cta"), { y: -110, autoAlpha: 0, ease: "none" }, 0)
        out.to(cover.querySelectorAll(".mgn-cover-in"), { scale: 0.9, ease: "none" }, 0)

        // the star orbits its letter, dimming when it passes behind
        const star = cover.querySelector(".mgn-star-g") as SVGGElement | null
        if (star) {
          const ph = { t: 0.15 }
          const spin = gsap.to(ph, {
            t: 1.15,
            duration: 7,
            ease: "none",
            repeat: -1,
            onUpdate: () => {
              const o = orbitPoint(ph.t % 1, 92, 30, ORBIT_TILT)
              star.setAttribute("transform", "translate(" + o.x.toFixed(2) + " " + o.y.toFixed(2) + ")")
              star.style.opacity = o.front ? "1" : "0.3"
            },
          })
          ScrollTrigger.create({ trigger: cover, start: "top bottom", end: "bottom top", onToggle: (s) => (s.isActive ? spin.play() : spin.pause()) })
        }
      }

      // On restored scroll, `once` can remove a timeline trigger during GSAP's
      // nested refresh. Play on entry and let the matchMedia context remove it.
      const playOnEnter = "play none none none"

      // headings: characters rise, the underline goes from nervous to sure
      q(".mgn-hd").forEach((hd) => {
        const chars = hd.querySelectorAll(".mgn-c")
        play(
          gsap.timeline({
            scrollTrigger: { trigger: hd, start: "top 88%", toggleActions: playOnEnter },
            onComplete: () => {
              gsap.set(chars, { overflow: "visible" })
            },
          }),
          hd.querySelectorAll(".mgn-ci"),
          { yPercent: 118, rotate: 6 },
          { yPercent: 0, rotate: 0, duration: 1.05, ease: "expo.out", stagger: 0.035 },
        )
        const path = hd.querySelector(".mgn-morph") as SVGPathElement | null
        if (path && path.dataset.from && path.dataset.to) {
          gsap.set(path, { attr: { d: path.dataset.from } })
          gsap
            .timeline({ scrollTrigger: { trigger: hd, start: "top 90%", end: "top 30%", scrub: 0.8 } })
            .fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, ease: "none" }, 0)
            .to(path, { morphSVG: path.dataset.to, duration: 1, ease: "none" }, 0)
        }
      })

      // the pen: every [data-ink] group writes, then draws, once
      q("[data-ink]").forEach((g) => {
        const own = (s: string) => Array.from(g.querySelectorAll(s)).filter((el) => el.closest("[data-ink]") === g)
        const writes = own(".mgn-write")
        const lines = own(".mgn-write-v")
        const strokes = own(".mgn-draw")
        const tl = gsap.timeline({ scrollTrigger: { trigger: g, start: "top 84%", toggleActions: playOnEnter } })
        play(tl, lines, { clipPath: "inset(-10% -6% 100% -6%)" }, { clipPath: "inset(-10% -6% -10% -6%)", duration: 1.5, ease: "power1.inOut", stagger: 0.55 }, 0)
        play(tl, writes, { clipPath: W0 }, { clipPath: W1, duration: 0.95, ease: "power1.inOut", stagger: 0.16 }, lines.length ? ">-0.3" : 0)
        play(tl, strokes, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut", stagger: 0.1 }, lines.length ? ">-0.4" : 0.2)
      })

      // the numbers count up
      q(".mgn-count").forEach((el) => {
        const v = parseFloat(el.dataset.value || "0")
        const d = parseInt(el.dataset.decimals || "0", 10)
        const o = { v: 0 }
        el.textContent = formatCount(0, d)
        gsap.to(o, {
          v,
          duration: 1.8,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => {
            el.textContent = formatCount(o.v, d)
          },
        })
      })

      // the journey: each card appears as you reach it (and goes away as you scroll back up);
      // the graph lines draw themselves in step with the scroll
      q(".mgn-tl-item").forEach((item) => {
        const card = item.querySelector(".mgn-tl-card")
        const node = item.querySelector(".mgn-tl-node")
        const curves = item.querySelectorAll(".mgn-tl-curve path")
        const lines = item.querySelectorAll(".mgn-tl-line")
        if (!card || !node) return
        gsap.set(card, { autoAlpha: 0, y: 48, scale: 0.97 })
        gsap.set(node, { scale: 0 })
        const tl = gsap.timeline({ scrollTrigger: { trigger: item, start: "top 86%", toggleActions: "play none none reverse" } })
        tl.to(node, { scale: 1, duration: 0.45, ease: "back.out(3)" }, 0)
        tl.to(card, { autoAlpha: 1, y: 0, scale: 1, duration: 0.85, ease: "power3.out" }, 0.1)
        if (curves.length) {
          gsap.set(curves, { strokeDashoffset: 1 })
          tl.to(curves, { strokeDashoffset: 0, duration: 0.6, ease: "power2.out" }, 0.15)
        }
        if (lines.length) {
          gsap.set(lines, { scaleY: 0 })
          gsap.to(lines, { scaleY: 1, ease: "none", scrollTrigger: { trigger: item, start: "top 86%", end: "bottom 86%", scrub: 0.4 } })
        }
      })

      // plain blocks rise
      const rise = q("[data-rise]")
      if (rise.length) {
        gsap.set(rise, { autoAlpha: 0, y: 36 })
        ScrollTrigger.batch(rise, {
          start: "top 92%",
          once: true,
          onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, overwrite: true }),
        })
      }

      // night sheets grow from a rounded card into full bleed
      q('.mgn-sheet-bg[data-morph="true"]').forEach((bg) => {
        gsap.fromTo(
          bg,
          { clipPath: "inset(80px 4% 0px 4% round 56px)" },
          { clipPath: "inset(0px 0% 0px 0% round 0px)", ease: "none", scrollTrigger: { trigger: bg.parentElement, start: "top bottom", end: "top 8%", scrub: 0.5 } },
        )
      })

      // the projects: a shuffled pile deals itself into a row while the sheet holds still
      q(".mgn-deal").forEach((sec) => {
        const cards = Array.from(sec.querySelectorAll(".mgn-card")) as HTMLElement[]
        if (!cards.length) return
        const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: "top top", end: "bottom bottom", scrub: 0.7, invalidateOnRefresh: true } })
        dealFromPile(tl, cards)
        play(tl, sec.querySelectorAll(".mgn-card-write"), { clipPath: W0 }, { clipPath: W1, duration: 0.5, stagger: 0.08, ease: "none" }, ">-0.3")
        play(tl, sec.querySelectorAll(".mgn-card-tag .mgn-draw"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, stagger: 0.04, ease: "none" }, "<0.1")
        tl.to({}, { duration: 0.4 })
      })

      // case studies: the side phones fan out from behind, the front one turns to face you, all parallax
      q(".mgn-case-wrap").forEach((sec) => {
        const scrub = { trigger: sec, start: "top 85%", end: "top 15%", scrub: 0.8 }
        sec.querySelectorAll(".mgn-trio-p").forEach((p) => {
          const d = parseFloat((p as HTMLElement).dataset.depth || "0.5")
          gsap.fromTo(p, { y: 80 * d }, { y: -80 * d, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: 0.6 } })
        })
        const front = sec.querySelector('.mgn-trio-p[data-slot="1"]')
        if (front) gsap.fromTo(front, { rotationY: -40, rotationX: 12, scale: 0.86 }, { rotationY: 0, rotationX: 0, scale: 1, ease: "power2.out", scrollTrigger: scrub })
        const sides = sec.querySelectorAll('.mgn-trio-p:not([data-slot="1"])')
        sides.forEach((el, i) => gsap.fromTo(el, { xPercent: i ? -70 : 70 }, { xPercent: 0, ease: "power3.out", scrollTrigger: { ...scrub } }))
      })
    })

    let t = 0
    const refresh = () => {
      window.clearTimeout(t)
      t = window.setTimeout(() => ScrollTrigger.refresh(), 160)
    }
    const ro = new ResizeObserver(refresh)
    ro.observe(root)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh)
    window.addEventListener("load", refresh)
    return () => {
      window.clearTimeout(t)
      ro.disconnect()
      window.removeEventListener("load", refresh)
      mm.revert()
    }
  }, [animKey])

  const style = {
    "--mgn-paper": `var(--theme-page, ${colors.paper})`,
    "--mgn-night": colors.night,
    "--mgn-ink": `var(--theme-body, ${colors.ink})`,
    "--mgn-pen": colors.pen,
    "--mgn-pen-ink": props.colors?.pen ?? "#4f55cc",
    "--mgn-pen-night": props.colors?.pen ?? "#b1adff",
    "--mgn-h": height,
    "--mgn-portrait-position": portraitPosition,
    "--mgn-display": fonts.display || "'DM Serif Display', 'Bodoni 72', Didot, Georgia, serif",
    "--mgn-hand": fonts.hand || "Caveat, 'Bradley Hand', 'Segoe Print', 'Comic Sans MS', cursive",
    "--mgn-body": fonts.body || "Poppins, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
  } as React.CSSProperties

  const items = sheets.map((s) => ({ id: s.info.id, label: s.kind === "cases" ? projects[s.i].name : cap(s.info.label) }))
  const hasWorkLink = projects.length > 0 && items.some((item) => item.id === "projects")
  const nextAfterCoverId = sheets.find((s) => s.kind !== "cover")?.info.id
  let caseN = 0

  return (
    <div ref={rootRef} className={"mgn-root" + (className ? " " + className : "")} style={style} lang={locale}>
      {fontHref && <link rel="stylesheet" href={fontHref} />}
      <style>{CSS}</style>
      <Chrome year={year} docLabel={docLabel} name={name} items={items} activeId={activeId || items[0]?.id} secRef={secRef} labels={labels} open={indexOpen} setOpen={setIndexOpen} onJump={jump} />
      <main id="mgn-main" inert={indexOpen}>
      {sheets.map(({ info, kind, i }) => {
        switch (kind) {
          case "cover":
            return <Cover key={info.id} info={info} title={title} name={name} role={role} year={year} location={location} docLabel={docLabel} inkTrail={inkTrail} scrollLabel={labels.scroll} workLabel={labels.viewWork} onWork={hasWorkLink ? () => jump("projects") : undefined} onNext={nextAfterCoverId ? () => jump(nextAfterCoverId) : undefined} />
          case "hello":
            return <Hello key={info.id} info={info} portrait={portrait} traits={traits} greeting={greeting} bio={bio} name={name} />
          case "education":
            return <Education key={info.id} info={info} intro={educationIntro} education={education} lanes={educationLanes} cvUrl={cvUrl} qrImage={props.qrImage} qrLink={props.qrLink} cvNote={cvNote} languages={languages} labels={labels} />
          case "skills":
            return <Skills key={info.id} info={info} tools={tools} techGroups={techGroups} toolNote={toolNote} intro={skillsIntro} skills={skills} books={books} booksNote={booksNote} toolkitNote={labels.toolkitNote} techCountLabel={locale === "vi" ? "công nghệ" : "items"} />
          case "projects":
            if (projectsLayout === "list" && projects.length) {
              return <ProjectList key={info.id} info={info} projects={projects} note={props.projectsNote} labels={labels} />
            }
            return <Deal key={info.id} info={info} projects={projects} note={projectsNote} emptyMessage={projectsEmptyMessage} labels={labels} onOpen={(k) => jump("case-" + k)} />
          case "cases":
            return <Case key={info.id} info={info} p={projects[i]} i={i} flip={caseN++ % 2 === 1} labels={labels} />
          case "testimonials":
            return <Testimonials key={info.id} info={info} testimonials={testimonials} note={testimonialsNote} labels={labels} />
          case "facts":
            return <Facts key={info.id} info={info} facts={facts} note={factsNote} labels={labels} />
          case "thanks":
            return (
              <Thanks key={info.id} info={info} thanks={thanks} portrait={portrait} name={name} role={role} email={email} links={links} letter={letter}
                signature={signature} title={title} year={year} docLabel={docLabel} locale={locale} labels={labels} navItems={items} footerLinks={footerLinks} footerStatus={footerStatus} showVisitCount={showVisitCount} onJump={jump} onTop={toTop} />
            )
          default:
            return null
        }
      })}
      </main>
    </div>
  )
}
