"use client"

import MarginaliaPortfolioTemplate, { type MgnProjectMoment } from "./dnam-portfolio-template"
import type { PowerPointGame } from "@/src/lib/games-shared"

const TEACHING_MOMENTS: MgnProjectMoment[] = [
  {
    src: "/moments/image (6).webp",
    alt: "Thầy cô chụp ảnh lưu niệm cùng tập thể học sinh trong chuyến trải nghiệm ngoài trời",
    caption: "Thầy cô và học sinh đi trải nghiệm ở Đền thờ Nguyễn Bỉnh Khiêm",
    tag: "Ngoại khóa",
    position: "50% 56%",
  },
  {
    src: "/moments/image (2).webp",
    alt: "Học sinh lớp 9A12 tươi cười trước màn hình trao thưởng trò chơi Ai là triệu phú trên lớp",
    caption: "Lớp 9A12 ẵm giải Ai là triệu phú",
    tag: "Lớp 9A12",
    position: "50% 42%",
  },
  {
    src: "/moments/image (3).webp",
    alt: "Học sinh lớp 7A11 hào hứng bên bảng trao thưởng trò chơi Ai là triệu phú trong tiết Tin học 7",
    caption: "7A11 xuất sắc 'phá đảo' game, vui tới mức không nói nên lời",
    tag: "Lớp 7A11",
    position: "50% 45%",
  },
  {
    src: "/moments/image.webp",
    alt: "Học sinh cầm micro thuyết trình bài trình chiếu nhóm chủ đề Bạo lực học đường tại phòng Tin học",
    caption: "Cầm mic, tự tin nói về bạo lực học đường trước cả lớp",
    tag: "Tiết thực hành",
    position: "50% 52%",
  },
  {
    src: "/moments/image (4).webp",
    alt: "Học sinh trình bày slide nhóm trước lớp trong phòng Tin học",
    caption: "Bài thuyết trình nhóm tự làm, tự lên trình bày",
    tag: "Thuyết trình",
    position: "50% 50%",
  },
  {
    src: "/moments/image (5).webp",
    alt: "Học sinh đứng thuyết trình và dẫn dắt nội dung thảo luận tại phòng máy tính",
    caption: "Chiếu video xong, để các em tự nói",
    tag: "Lớp học",
    position: "50% 54%",
  },
  {
    src: "/moments/image (1).webp",
    alt: "Toàn cảnh phòng Tin học trường THCS Cát Quế A trong một buổi học và thực hành trên máy tính",
    caption: "Một buổi ở phòng máy",
    tag: "Phòng máy",
    position: "50% 62%",
  },
  {
    src: "/moments/image (7).webp",
    alt: "Các học viên tập trung thao tác và thực hành với máy tính, tai nghe trong phòng Tin học",
    caption: "Thầy cô các trường tập trung thi khảo sát trên máy",
    tag: "Thực hành",
    position: "50% 58%",
  },
]

export default function Demo({
  powerPointGames = [],
}: {
  powerPointGames?: PowerPointGame[]
}) {
  const gameCount = powerPointGames.length
  const hasPlayableGames = powerPointGames.some((game) => game.isPlayable)
  return (
    <MarginaliaPortfolioTemplate
      locale="vi"
      title="dnam2810"
      name="Dương Tấn Nam"
      role="Giáo viên Tin học"
      location="Dương Hòa, Hà Nội"
      year="2026"
      docLabel="Trang cá nhân"
      portrait="/duong-tan-nam.webp"
      portraitPosition="50% 72%"
      traits={["dnam2810", "Dạy Tin học", "Lập trình", "Khối 6–9", "Học sinh giỏi"]}
      greeting="Chào bạn."
      bio="Tôi là Nam. Sáu năm ngồi code cho các công ty phần mềm, rồi tôi rẽ sang đứng lớp. Giờ tôi dạy Tin học cho học sinh THCS từ lớp 6 đến lớp 9, kèm thêm đội tuyển học sinh giỏi. Trên lớp tôi ít nói lý thuyết suông: cho các em bắt tay vào làm, sai thì sửa, chạy được rồi mới thấm. Với tôi, một tiết học ổn là tiết các em ra về với thứ gì đó *tự tay làm ra*."
      educationIntro="Đường lên bục giảng của tôi đi vòng qua sáu năm viết code."
      educationLanes={{ main: "Công nghệ thông tin", branch: "Nghiệp vụ sư phạm" }}
      education={[
        {
          title: "Giáo viên Tin học",
          period: "Từ 09/2026",
          summary: "Dạy Tin học từ lớp 6 đến lớp 9.",
          place: "Trường THCS Dương Hòa I – Phân hiệu Cát Quế A",
          description: "Đứng lớp rồi mới thấy: những thứ mình quen tay suốt bao năm, với một đứa lớp 6 lại hoàn toàn mới. Mỗi tiết học là một lần tôi tập giải thích lại cho thật đơn giản.",
        },
        {
          title: "Chứng chỉ nghiệp vụ sư phạm",
          period: "2025",
          lane: "branch",
          summary: "Tốt nghiệp loại giỏi, chính thức chuyển nghề.",
          place: "Đại học Sư phạm Hà Nội 2",
          description: "Code thì tôi biết, nhưng dạy người khác là chuyện khác hẳn. Khóa học này cho tôi cách soạn một tiết học, giữ nhịp cả lớp và chấm điểm sao cho công bằng.",
        },
        {
          title: "Lập trình viên Full stack",
          period: "2019–2025",
          summary: "6 năm, hơn 20 dự án.",
          place: "Công ty phần mềm (outsource)",
          description: "Làm outsource là deadline dí liên tục, yêu cầu đổi xoành xoạch, và khách hàng không phải ai cũng rành kỹ thuật. Tôi học được cách chẻ việc lớn thành việc nhỏ, dò lỗi có đầu có đuôi, và nói chuyện kỹ thuật bằng tiếng người. Giờ tôi dạy lại học sinh đúng mấy thói quen đó.",
          tags: [".NET", "Angular", "React"],
        },
        {
          title: "Cử nhân Công nghệ thông tin",
          period: "Tốt nghiệp 2019",
          summary: "Nơi tôi viết những dòng code đầu tiên.",
          description: "Những năm học lập trình, cơ sở dữ liệu và những đêm ngồi debug tới khuya. Cả nghề code lẫn nghề dạy sau này đều bắt đầu từ đây.",
        },
      ]}
      cvUrl={null}
      qrImage="/zalo-qr.png"
      cvNote="Quét mã, nhắn Zalo cho tôi"
      languages={[{ name: "Tiếng Anh – Chứng chỉ B1", level: "B1", value: 0.7 }]}
      techGroups={[
        {
          title: "Ngôn ngữ lập trình",
          description: "Viết web, làm backend, và dạy học sinh lập trình.",
          items: [
            { name: "TypeScript", icon: "typescript", note: "JavaScript có kiểm soát kiểu dữ liệu" },
            { name: "JavaScript", icon: "javascript", note: "Tương tác và xử lý phía trình duyệt" },
            { name: "Python", icon: "python", note: "Lập trình và giảng dạy thuật toán" },
            { name: "C#", icon: "csharp", note: "Phát triển ứng dụng và API trên .NET" },
            { name: "PHP", icon: "php", note: "Lập trình web phía máy chủ" },
            { name: "HTML", icon: "html5", note: "Ngôn ngữ đánh dấu cấu trúc trang web" },
            { name: "CSS", icon: "css3", note: "Trình bày giao diện và bố cục web" },
          ],
        },
        {
          title: "Framework",
          description: "Bộ đồ nghề để dựng ứng dụng web.",
          items: [
            { name: "React", icon: "react", note: "Thư viện xây dựng giao diện tương tác" },
            { name: "Node.js", icon: "nodejs", note: "Môi trường chạy JavaScript phía máy chủ" },
            { name: "Angular", icon: "angular", note: "Framework xây dựng ứng dụng web SPA" },
            { name: "AngularJS", icon: "angularjs", note: "Framework JavaScript thế hệ đầu" },
          ],
        },
        {
          title: "Tools",
          description: "Từ database, deploy cho tới làm slide bài giảng: mấy thứ tôi mở thường xuyên nhất.",
          items: [
            { name: "PostgreSQL", icon: "postgresql", note: "Hệ quản trị cơ sở dữ liệu quan hệ" },
            { name: "SQL Server", icon: "sqlserver", note: "Hệ quản trị cơ sở dữ liệu của Microsoft" },
            { name: "GitHub", icon: "github", note: "Lưu trữ mã nguồn và cộng tác dự án" },
            { name: "Postman", icon: "postman", note: "Kiểm thử và tài liệu hóa API" },
            { name: "VS Code", icon: "vscode", note: "Trình soạn thảo mã nguồn chính" },
            { name: "PyCharm", icon: "pycharm", note: "IDE phát triển và dạy học Python" },
            { name: "Figma", icon: "figma", note: "Thiết kế giao diện và nguyên mẫu UI" },
            { name: "Vercel", icon: "vercel", note: "Triển khai và lưu trữ ứng dụng Next.js" },
            { name: "Supabase", icon: "supabase", note: "Cơ sở dữ liệu Postgres và xác thực" },
            { name: "Cloudflare", icon: "cloudflare", note: "DNS, bảo mật và phân phối nội dung" },
            { name: "SourceTree", icon: "sourcetree", note: "Quản lý nhánh Git trực quan" },
            { name: "PowerPoint", icon: "powerpoint", note: "Soạn bài giảng và trò chơi trên lớp" },
            { name: "Canva", icon: "canva", note: "Thiết kế học liệu và hình ảnh trực quan" },
            { name: "Adobe Photoshop", icon: "photoshop", note: "Xử lý và chỉnh sửa hình ảnh" },
            { name: "Adobe Illustrator", icon: "illustrator", note: "Thiết kế đồ họa vector" },
            { name: "Ispring", icon: "ispring", note: "Thiết kế bài giảng tương tác" },
          ],
        },
        {
          title: "AI Agent",
          description: "Trợ thủ giúp tôi code nhanh hơn và soát lỗi kỹ hơn.",
          items: [
            { name: "Codex", icon: "codex", note: "Tác tử lập trình của OpenAI" },
            { name: "Antigravity", icon: "antigravity", note: "Môi trường phát triển cùng tác tử AI của Google" },
            { name: "Cursor", icon: "cursor", note: "Trình soạn thảo tích hợp AI hỗ trợ viết mã" },
            { name: "Claude", icon: "claude", note: "Trợ lý AI phân tích và lập trình của Anthropic" },
          ],
        },
      ]}
      toolNote="Bấm vào một món để xem tôi dùng nó làm gì."
      skillsIntro="Những thứ tôi dùng để viết phần mềm, soạn bài và làm trò chơi cho học sinh."
      books={[]}
      projectsLayout="list"
      projectsNote="Mấy thứ tôi làm ra cho lớp học, và những lúc đáng nhớ cùng học trò."
      projects={[
        {
          name: "Trò chơi PowerPoint",
          kind: "Học liệu Tin học",
          summary: "Học sinh ngồi nghe giảng lâu là bắt đầu lơ đãng, nên tôi làm game. Tất cả chạy trên PowerPoint: chiếu lên là chơi, sang bài mới thì thay bộ câu hỏi là xong.",
          highlights: [
            gameCount > 0 ? `${gameCount} trò chơi, khung hình 16:9` : "Trò chơi khung hình 16:9",
            hasPlayableGames
              ? "Chơi được ngay trên trình duyệt"
              : "Chơi trên trình duyệt, toàn màn hình 16:9",
            "Đổi câu hỏi theo từng bài, không cần làm lại từ đầu",
          ],
          images: [],
          previews: powerPointGames.map((game) => ({
            title: game.title,
            src: game.thumbnailUrl,
            alt: game.alt,
            href: `/play/${game.slug}`,
            actionLabel: game.isPlayable ? "Chơi ngay" : "Xem trước",
            badge: game.isPlayable ? "Chơi trực tiếp" : "Đang cập nhật",
          })),
        },
        {
          name: "Khoảnh khắc",
          kind: "Nhật ký đứng lớp",
          summary: "Ảnh chụp vội giữa giờ: lúc các em lên thuyết trình, lúc cả lớp hò reo vì thắng game, lúc cả đám kéo nhau đi trải nghiệm. Không có trong giáo án, nhưng là phần tôi muốn nhớ nhất.",
          highlights: [
            `${TEACHING_MOMENTS.length} tấm ảnh, trên lớp lẫn ngoại khóa`,
            "Thuyết trình, thực hành, chơi game, đi trải nghiệm",
            "Vuốt để lật, bấm vào ảnh để xem to",
          ],
          images: [],
          moments: TEACHING_MOMENTS,
        },
      ]}
      testimonialsNote="Từ khách hàng và đồng nghiệp từng đồng hành"
      testimonials={[
        {
          quote:
            "Nam luôn biết cách chia một yêu cầu phức tạp thành từng bước *rõ ràng và dễ kiểm soát*. Trong dự án cổng quản trị nội bộ kéo dài 8 tháng, tiến độ và chất lượng bàn giao gần như chưa từng làm nhóm sản phẩm phải lo lắng.",
          name: "Codex",
          role: "Product Manager",
          company: "NovaSoft Labs",
          context: "Dự án Enterprise Web · 2024",
          avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d",
          companyLogo: (
            <svg viewBox="0 0 28 28" fill="none">
              <rect x="2" y="2" width="24" height="24" rx="6" stroke="currentColor" strokeWidth="2" />
              <path d="M9 19V9l10 10V9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ),
        },
        {
          quote:
            "Điểm tôi đánh giá cao nhất ở Nam là khả năng [giải thích kỹ thuật dễ hiểu] cho cả phía khách hàng lẫn lập trình viên mới. Cách xử lý lỗi có hệ thống giúp đội ngũ rút ngắn đáng kể thời gian rà soát trước mỗi đợt phát hành.",
          name: "Antigravity",
          role: "Engineering Manager",
          company: "FinBridge Digital",
          context: "Hệ thống thanh toán · 2023",
          avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2",
          companyLogo: (
            <svg viewBox="0 0 28 28" fill="none">
              <path d="M4 19c2.5-6.5 6.5-10 10-10s7.5 3.5 10 10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M8 19c1.6-3.6 3.8-5.5 6-5.5s4.4 1.9 6 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="14" cy="19" r="2.2" fill="currentColor" />
            </svg>
          ),
        },
        {
          quote:
            "Website *Cùng học Tin* và bộ trò chơi PowerPoint do thầy Nam xây dựng giúp tiết thực hành trở nên sinh động hơn hẳn. Học sinh hào hứng tự thử, tự sửa lỗi và nắm chắc bài ngay tại lớp.",
          name: "Cursor",
          role: "Tổ trưởng chuyên môn",
          company: "THCS Dương Hòa I",
          context: "Học liệu Tin học · 2026",
          avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e",
          companyLogo: (
            <svg viewBox="0 0 28 28" fill="none">
              <path d="M4 10.5 14 5.5l10 5-10 5-10-5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              <path d="M8 13v5.5c0 1.8 2.7 3.5 6 3.5s6-1.7 6-3.5V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M23 11.5v7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          ),
        },
      ]}
      factsNote="Hết giờ dạy thì tôi…"
      facts={[
        { doodle: "camera", text: "Cày phim" },
        { doodle: "headphones", text: "Đeo tai nghe, bật nhạc" },
        { doodle: "dumbbell", text: "Tập gym" },
        { doodle: "basketball", text: "Ném vài quả bóng rổ" },
        { doodle: "soccer", text: "Đá bóng với anh em" },
        { doodle: "pencil", text: "Code dự án riêng" },
      ]}
      thanks="Kết nối"
      email="dnam2810@gmail.com"
      links={[
        { label: "GitHub", href: "https://github.com/Duongnam2810", icon: "github" },
        { label: "Facebook", href: "https://www.facebook.com/", icon: "facebook" },
        { label: "Instagram", href: "https://www.instagram.com/", icon: "instagram" },
        { label: "TikTok", href: "https://www.tiktok.com/@dnam2810?_r=1&_t=ZS-9C9ouUEb6bC", icon: "tiktok" },
        { label: "Zalo", href: "https://zalo.me/84357590993", icon: "zalo" },
      ]}
      letter={"Cảm ơn bạn đã đọc tới đây.\n\nMuốn bàn chuyện dạy Tin, làm phần mềm, hay đơn giản là rủ đi chơi bóng, cứ nhắn tôi. Email hay Zalo đều được, tôi sẽ trả lời."}
      footerLinks={[
        { label: "Giới thiệu", section: "hello" },
        { label: "Hành trình", section: "education" },
        { label: "Công nghệ", section: "skills" },
        { label: "Giảng dạy", section: "projects" },
        { label: "Lời chứng thực", section: "testimonials" },
      ]}
      showVisitCount={true}
      fonts={{
        href: null,
        display: "var(--font-playfair-display), Georgia, serif",
        hand: "var(--font-pangolin), 'Segoe Print', 'Segoe UI', cursive",
        body: "var(--font-geist-sans), 'Segoe UI', sans-serif",
      }}
    />
  )
}
