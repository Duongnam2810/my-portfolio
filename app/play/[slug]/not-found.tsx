import Link from "next/link";
import "@/src/components/game-player.css";

export default function GameNotFound() {
  return (
    <main className="gp-page gp-not-found">
      <div className="gp-not-found-card">
        <p className="gp-not-found-kicker">404 · Trò chơi PowerPoint</p>
        <h1 className="gp-not-found-title">Không tìm thấy trò chơi này</h1>
        <p className="gp-not-found-desc">
          Đường dẫn trò chơi không tồn tại hoặc đã được ẩn khỏi danh sách học liệu.
        </p>
        <Link href="/#projects" className="gp-btn gp-btn-primary">
          <svg
            width="15"
            height="15"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 8H3m4-4L3 8l4 4" />
          </svg>
          <span>Quay lại mục Giảng dạy</span>
        </Link>
      </div>
    </main>
  );
}
