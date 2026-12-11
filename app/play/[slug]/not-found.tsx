import Link from "next/link";

export default function GameNotFound() {
  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        padding: 24,
        background: "var(--background)",
        color: "var(--foreground)",
        fontFamily: "var(--font-geist-sans), 'Segoe UI', sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: 440,
          textAlign: "center",
          padding: "28px 24px",
          borderRadius: 14,
          border: "1px solid color-mix(in oklab, currentColor 16%, transparent)",
        }}
      >
        <p style={{ margin: "0 0 8px", fontSize: "0.8125rem", opacity: 0.68 }}>404 · Trò chơi PowerPoint</p>
        <h1 style={{ margin: "0 0 10px", fontSize: "1.35rem", fontWeight: 600 }}>
          Không tìm thấy trò chơi này
        </h1>
        <p style={{ margin: "0 0 20px", fontSize: "0.92rem", lineHeight: 1.55, opacity: 0.78 }}>
          Đường dẫn trò chơi không tồn tại hoặc đã được ẩn khỏi danh sách học liệu.
        </p>
        <Link
          href="/#projects"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            height: 40,
            padding: "0 16px",
            borderRadius: 9,
            background: "currentColor",
            textDecoration: "none",
          }}
        >
          <span style={{ color: "var(--background)", fontSize: "0.875rem", fontWeight: 500 }}>
            ← Quay lại mục Sản phẩm và học liệu
          </span>
        </Link>
      </div>
    </main>
  );
}
