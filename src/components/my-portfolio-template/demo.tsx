"use client"

import MarginaliaPortfolioTemplate from "./dnam-portfolio-template"

export default function Demo() {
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
      traits={["dnam2810", "Dạy Tin học", "Lập trình", "Khối 6–9"]}
      greeting="Chào bạn."
      bio="Tôi là Dương Tấn Nam, thường dùng tên dnam2810 trên mạng. Tôi từng làm lập trình viên và hiện dạy Tin học ở bậc THCS. Tôi dành trang này để giới thiệu công việc của mình và chia sẻ những sản phẩm, học liệu có thể công khai."
      educationIntro="Tôi đến với lớp học sau một chặng làm phần mềm."
      education={[
        {
          title: "Lập trình viên",
          period: "2019–2025",
          description: "Tôi học cách biến ý tưởng thành những chức năng người khác có thể sử dụng.",
        },
        {
          title: "Giáo viên Tin học",
          period: "Từ tháng 9/2026",
          place: "Trường THCS Dương Hòa I – Phân hiệu Cát Quế A",
          description: "Tôi dạy từ khối 6 đến khối 9. Việc đứng lớp giúp tôi nhìn lại những khái niệm và thao tác Tin học quen thuộc từ góc độ của học sinh mới bắt đầu.",
        },
      ]}
      cvUrl={null}
      languages={[]}
      tools={[
        { name: "HTML", mark: "HTML", bg: "#a6381a", fg: "#fff", note: "Cấu trúc trang web" },
        { name: "CSS", mark: "CSS", bg: "#254eaa", fg: "#fff", note: "Trình bày và bố cục trang web" },
        { name: "JavaScript", mark: "JS", bg: "#f3d54e", fg: "#242426", note: "Tương tác trên trang web" },
        { name: "Python", mark: "Py", bg: "#275777", fg: "#fff", note: "Ngôn ngữ lập trình" },
        { name: "Angular", mark: "Ng", bg: "#a12151", fg: "#fff", note: "Khung phát triển ứng dụng web" },
        { name: "React", mark: "React", bg: "#183744", fg: "#a3eaff", note: "Thư viện xây dựng giao diện" },
        { name: "PHP", mark: "PHP", bg: "#4e5082", fg: "#fff", note: "Ngôn ngữ lập trình phía máy chủ" },
        { name: "SQL Server", mark: "SQL", bg: "#50565d", fg: "#fff", note: "Hệ quản trị cơ sở dữ liệu" },
        { name: "PostgreSQL", mark: "Pg", bg: "#305671", fg: "#fff", note: "Hệ quản trị cơ sở dữ liệu" },
        { name: "Oracle", mark: "Ora", bg: "#9e2b28", fg: "#fff", note: "Hệ quản trị cơ sở dữ liệu" },
      ]}
      toolNote="Chọn một công nghệ để xem thêm."
      skillsIntro="Tôi dùng các công nghệ này để xây dựng ứng dụng web và làm việc với dữ liệu."
      skills={[
        "Giao diện web · HTML, CSS, JavaScript, Angular, React",
        "Lập trình · Python, PHP",
        "Cơ sở dữ liệu · SQL Server, PostgreSQL, Oracle",
      ]}
      books={[]}
      projectsLayout="list"
      projects={[
        {
          name: "Cùng học Tin",
          kind: "Website học Tin học",
          summary: "Tôi xây dựng Cùng học Tin để học sinh có thể học môn Tin học, làm bài tập và làm bài kiểm tra trực tuyến.",
          images: [],
        },
        {
          name: "Trò chơi PowerPoint",
          kind: "Học liệu Tin học",
          summary: "Tôi thiết kế các trò chơi PowerPoint để học sinh vừa học vừa chơi và hào hứng hơn trong tiết Tin học.",
          images: [],
          previews: [
            {
              title: "Ai là triệu phú",
              src: "/portfolio/powerpoint/ai-la-trieu-phu.webp",
              alt: "Trang mở đầu với logo tròn màu tím và các dấu hỏi màu vàng.",
            },
            {
              title: "Hát cùng thần tượng",
              src: "/portfolio/powerpoint/hat-cung-than-tuong.webp",
              alt: "Trang mở đầu với hai nhân vật cầm micro trên sân khấu.",
            },
            {
              title: "Lật hình ghi nhớ",
              src: "/portfolio/powerpoint/lat-hinh-ghi-nho.webp",
              alt: "Trang mở đầu với ba thẻ hình minh họa nhiều màu.",
            },
            {
              title: "Hang man",
              src: "/portfolio/powerpoint/hang-man.webp",
              alt: "Trang mở đầu trò đoán chữ trên nền giấy kẻ ô.",
            },
          ],
        },
      ]}
      factsNote="Ngoài giờ lên lớp"
      facts={[
        { doodle: "camera", text: "Xem phim" },
        { doodle: "headphones", text: "Nghe nhạc" },
        { doodle: "dumbbell", text: "Bóng rổ và bóng đá" },
        { doodle: "pencil", text: "Lập trình" },
      ]}
      thanks="Kết nối"
      email="dnam2810@gmail.com"
      links={[
        { label: "GitHub", href: "https://github.com/Duongnam2810" },
        { label: "Facebook (mẫu)", href: "https://www.facebook.com/" },
        { label: "Instagram (mẫu)", href: "https://www.instagram.com/" },
        { label: "TikTok (mẫu)", href: "https://www.tiktok.com/" },
        { label: "Zalo (mẫu)", href: "https://zalo.me/" },
      ]}
      letter={"Cảm ơn bạn đã ghé qua.\n\nNếu muốn trao đổi về việc dạy Tin học hoặc một sản phẩm công nghệ, bạn có thể gửi email cho tôi."}
      fonts={{
        href: "https://fonts.googleapis.com/css2?family=Patrick+Hand&family=Playfair+Display:wght@400&display=swap",
        display: "'Playfair Display', Georgia, serif",
        hand: "'Patrick Hand', 'Segoe Print', 'Segoe UI', cursive",
        body: "var(--font-geist-sans), 'Segoe UI', sans-serif",
      }}
    />
  )
}
