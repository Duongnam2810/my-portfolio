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
      traits={["dnam2810", "Dạy Tin học", "Lập trình", "Khối 6–9", "Học sinh giỏi"]}
      greeting="Chào bạn."
      bio="Tôi là Dương Tấn Nam (dnam2810), từng là lập trình viên và hiện là giáo viên Tin học THCS, dạy các lớp từ 6 đến 9 và bồi dưỡng học sinh giỏi. Tôi mong được đồng hành lâu dài cùng học sinh THCS trong hành trình làm quen với máy tính và tư duy lập trình. Tôi theo đuổi cách dạy “học qua làm”: đi từ ví dụ thực tế, để các em tự thử, sửa lỗi và tạo ra sản phẩm của mình."
      educationIntro="Tôi đến với lớp học sau một chặng làm phần mềm."
      educationLanes={{ main: "Công nghệ thông tin", branch: "Nghiệp vụ sư phạm" }}
      education={[
        {
          title: "Giáo viên Tin học",
          period: "Từ 09/2026",
          summary: "Dạy Tin học khối 6–9 tại trường THCS.",
          place: "Trường THCS Dương Hòa I – Phân hiệu Cát Quế A",
          description: "Tôi dạy từ khối 6 đến khối 9. Việc đứng lớp giúp tôi nhìn lại những khái niệm và thao tác Tin học quen thuộc từ góc độ của học sinh mới bắt đầu.",
        },
        {
          title: "Chứng chỉ nghiệp vụ sư phạm",
          period: "2025",
          lane: "branch",
          summary: "Tốt nghiệp loại giỏi, chuẩn bị chuyển sang giảng dạy.",
          place: "Đại học Sư phạm Hà Nội 2",
          description: "Tôi được trang bị phương pháp tổ chức lớp học, thiết kế bài giảng và đánh giá học sinh để chuyển từ nghề lập trình sang giảng dạy.",
        },
        {
          title: "Lập trình viên Full stack",
          period: "2019–2025",
          summary: "6 năm, hơn 20 dự án phần mềm.",
          place: "Công ty phần mềm (outsource)",
          description: "Tôi xây dựng chức năng, sửa lỗi, làm việc nhóm và trao đổi trực tiếp với khách hàng. Công việc dạy tôi chia một yêu cầu lớn thành các bước nhỏ, tìm lỗi có hệ thống và giải thích kỹ thuật bằng ngôn ngữ dễ hiểu. Tôi mang những thói quen đó vào lớp học để dạy học sinh phân tích vấn đề, thử và sửa lỗi.",
          tags: [".NET", "Angular", "React"],
        },
        {
          title: "Cử nhân Công nghệ thông tin",
          period: "Tốt nghiệp 2019",
          summary: "Nền tảng lập trình và tư duy giải quyết vấn đề.",
          description: "Tôi được học nền tảng về lập trình, cơ sở dữ liệu và tư duy giải quyết vấn đề. Đó là gốc cho cả công việc lập trình lẫn giảng dạy Tin học.",
        },
      ]}
      cvUrl={null}
      qrImage="/zalo-qr.png"
      cvNote="Quét mã để kết nối Zalo với tôi"
      languages={[{ name: "Tiếng Anh – Chứng chỉ B1", level: "B1", value: 0.7 }]}
      techGroups={[
        {
          title: "Ngôn ngữ lập trình",
          description: "Các ngôn ngữ cốt lõi dùng cho web, backend và giảng dạy lập trình.",
          items: [
            { name: "TypeScript", icon: "typescript", note: "JavaScript có kiểm soát kiểu dữ liệu" },
            { name: "JavaScript", icon: "javascript", note: "Tương tác và xử lý phía trình duyệt" },
            { name: "Python", icon: "python", note: "Ngôn ngữ lập trình và giảng dạy thuật toán" },
            { name: "C#", icon: "csharp", note: "Phát triển ứng dụng và API trên .NET" },
            { name: "PHP", icon: "php", note: "Lập trình web phía máy chủ" },
            { name: "HTML", icon: "html5", note: "Ngôn ngữ đánh dấu cấu trúc trang web" },
            { name: "CSS", icon: "css3", note: "Trình bày giao diện và bố cục web" },
          ],
        },
        {
          title: "Framework",
          description: "Thư viện, framework và môi trường phát triển ứng dụng web.",
          items: [
            { name: "React", icon: "react", note: "Thư viện xây dựng giao diện tương tác" },
            { name: "Node.js", icon: "nodejs", note: "Môi trường chạy JavaScript phía máy chủ" },
            { name: "Angular", icon: "angular", note: "Framework xây dựng ứng dụng web SPA" },
            { name: "AngularJS", icon: "angularjs", note: "Framework JavaScript thế hệ đầu" },
          ],
        },
        {
          title: "Tools",
          description: "Cơ sở dữ liệu, trình soạn thảo, hạ tầng triển khai và thiết kế học liệu.",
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
          ],
        },
        {
          title: "AI Agent",
          description: "Các trợ lý AI hỗ trợ lập trình, rà soát mã nguồn và xây dựng sản phẩm.",
          items: [
            { name: "Codex", icon: "codex", note: "Tác tử lập trình của OpenAI" },
            { name: "Antigravity", icon: "antigravity", note: "Môi trường phát triển cùng tác tử AI của Google" },
            { name: "Cursor", icon: "cursor", note: "Trình soạn thảo tích hợp AI hỗ trợ viết mã" },
            { name: "Claude", icon: "claude", note: "Trợ lý AI phân tích và lập trình của Anthropic" },
          ],
        },
      ]}
      toolNote="Chọn một công nghệ để xem mô tả."
      skillsIntro="Các ngôn ngữ, framework, công cụ và AI Agent tôi sử dụng trong phát triển phần mềm và xây dựng học liệu."
      books={[]}
      projectsLayout="list"
      projectsNote="Các sản phẩm web và học liệu tôi xây dựng phục vụ giảng dạy môn Tin học bậc THCS."
      projects={[
        {
          name: "Cùng học Tin",
          kind: "Website học Tin học",
          summary: "Tôi xây dựng Cùng học Tin để học sinh THCS tự học bài mới, làm bài tập thực hành và làm bài kiểm tra trực tuyến môn Tin học.",
          highlights: [
            "Dành cho học sinh Tin học khối 6–9",
            "Bài học bám sát chương trình trên lớp",
            "Bài tập luyện tập và kiểm tra trực tuyến",
          ],
          appPreview: {
            brand: "Cùng học Tin",
            context: "Tin học THCS · Khối 6–9",
            lessonsLabel: "Chủ đề học tập",
            practiceLabel: "Câu hỏi luyện tập nhanh",
            lessons: [
              {
                tag: "Khối 6",
                title: "Thông tin và dữ liệu",
                topic: "Đơn vị đo dung lượng lưu trữ",
                question: "Trong tin học, đơn vị cơ bản dùng để đo dung lượng lưu trữ dữ liệu là gì?",
                options: [
                  { text: "Byte (B)", correct: true },
                  { text: "Hertz (Hz)" },
                  { text: "Pixel (px)" },
                ],
                feedback: "1 Byte gồm 8 bit, là đơn vị cơ bản để đo dung lượng lưu trữ dữ liệu.",
              },
              {
                tag: "Khối 7",
                title: "Công thức bảng tính",
                topic: "Sử dụng hàm tính toán cơ bản",
                question: "Để tính giá trị trung bình của vùng ô từ B2 đến B6, ta dùng hàm nào?",
                options: [
                  { text: "=SUM(B2:B6)" },
                  { text: "=AVERAGE(B2:B6)", correct: true },
                  { text: "=MAX(B2:B6)" },
                ],
                feedback: "Hàm AVERAGE tính trung bình cộng các giá trị số trong vùng ô đã chọn.",
              },
              {
                tag: "Khối 8",
                title: "Thuật toán và rẽ nhánh",
                topic: "Điều khiển luồng thực hiện chương trình",
                question: "Cấu trúc nào thực hiện một khối lệnh tùy theo điều kiện cho trước đúng hay sai?",
                options: [
                  { text: "Cấu trúc tuần tự" },
                  { text: "Cấu trúc rẽ nhánh", correct: true },
                  { text: "Cấu trúc lặp vô hạn" },
                ],
                feedback: "Cấu trúc rẽ nhánh chọn nhánh xử lý phù hợp dựa trên kết quả kiểm tra điều kiện.",
              },
            ],
          },
          images: [],
        },
        {
          name: "Trò chơi PowerPoint",
          kind: "Học liệu Tin học",
          summary: "Tôi thiết kế bộ trò chơi tương tác trên PowerPoint để học sinh vừa học vừa chơi, dễ chiếu trực tiếp trên lớp và thay đổi câu hỏi theo từng bài.",
          highlights: [
            "4 mẫu trò chơi định dạng 16:9",
            "Trình chiếu trực tiếp trên PowerPoint",
            "Dễ thay câu hỏi theo nội dung tiết học",
          ],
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
      testimonialsNote="Từ khách hàng và đồng nghiệp từng đồng hành"
      testimonials={[
        {
          quote:
            "Nam luôn biết cách chia một yêu cầu phức tạp thành từng bước *rõ ràng và dễ kiểm soát*. Trong dự án cổng quản trị nội bộ kéo dài 8 tháng, tiến độ và chất lượng bàn giao gần như chưa từng làm nhóm sản phẩm phải lo lắng.",
          name: "Nguyễn Minh Quang",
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
          name: "Trần Thu Hà",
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
          name: "Lê Hoàng Anh",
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
      factsNote="Ngoài giờ lên lớp"
      facts={[
        { doodle: "camera", text: "Xem phim" },
        { doodle: "headphones", text: "Nghe nhạc" },
        { doodle: "dumbbell", text: "Gym" },
        { doodle: "basketball", text: "Bóng rổ" },
        { doodle: "soccer", text: "Bóng đá" },
        { doodle: "pencil", text: "Lập trình" },
      ]}
      thanks="Kết nối"
      email="dnam2810@gmail.com"
      links={[
        { label: "GitHub", href: "https://github.com/Duongnam2810", icon: "github" },
        { label: "Facebook", href: "https://www.facebook.com/", icon: "facebook" },
        { label: "Instagram", href: "https://www.instagram.com/", icon: "instagram" },
        { label: "TikTok", href: "https://www.tiktok.com/", icon: "tiktok" },
        { label: "Zalo", href: "https://zalo.me/", icon: "zalo" },
      ]}
      letter={"Cảm ơn bạn đã ghé qua.\n\nNếu muốn trao đổi về việc dạy Tin học hoặc một sản phẩm công nghệ, bạn có thể gửi email cho tôi."}
      footerLinks={[
        { label: "Giới thiệu", section: "hello" },
        { label: "Hành trình", section: "education" },
        { label: "Công nghệ", section: "skills" },
        { label: "Sản phẩm", section: "projects" },
        { label: "Lời chứng thực", section: "testimonials" },
      ]}
      footerStatus={{
        label: "Hệ thống hoạt động ổn định",
        state: "operational",
        showClock: true,
      }}
      fonts={{
        href: "https://fonts.googleapis.com/css2?family=Patrick+Hand&family=Playfair+Display:wght@600;700&display=swap",
        display: "'Playfair Display', Georgia, serif",
        hand: "'Patrick Hand', 'Segoe Print', 'Segoe UI', cursive",
        body: "var(--font-geist-sans), 'Segoe UI', sans-serif",
      }}
    />
  )
}
