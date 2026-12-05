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
        href: "https://fonts.googleapis.com/css2?family=Patrick+Hand&family=Playfair+Display:wght@600;700&display=swap",
        display: "'Playfair Display', Georgia, serif",
        hand: "'Patrick Hand', 'Segoe Print', 'Segoe UI', cursive",
        body: "var(--font-geist-sans), 'Segoe UI', sans-serif",
      }}
    />
  )
}
