import type { Metadata } from "next";
import { Geist, Pangolin, Playfair_Display } from "next/font/google";
import { THEME_BOOTSTRAP } from "@/src/lib/theme";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair-display",
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  display: "swap",
});

const pangolin = Pangolin({
  variable: "--font-pangolin",
  subsets: ["latin", "vietnamese"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dương Tấn Nam · dnam2810",
  description:
    "Tôi là Dương Tấn Nam, giáo viên Tin học ở Dương Hòa, Hà Nội. Tôi chia sẻ hành trình từ lập trình đến giảng dạy và những sản phẩm, học liệu tôi thực hiện.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      data-theme="light"
      suppressHydrationWarning
      className={`${geistSans.variable} ${playfairDisplay.variable} ${pangolin.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
      </head>
      {/* ColorZilla may add a shortcut attribute to the body before hydration. */}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
