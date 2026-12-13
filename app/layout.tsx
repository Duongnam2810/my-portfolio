import type { Metadata } from "next";
import { Geist, Pangolin, Playfair_Display } from "next/font/google";
import { getSupabaseUrl } from "@/src/lib/supabase";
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
    "Dương Tấn Nam: sáu năm viết code, giờ dạy Tin học THCS ở Dương Hòa, Hà Nội. Đây là nơi tôi để lại những thứ mình làm cho lớp học.",
};

function getSupabaseOrigin(): string | null {
  const raw = getSupabaseUrl();
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  const supabaseOrigin = getSupabaseOrigin();

  return (
    <html
      lang="vi"
      data-theme="light"
      suppressHydrationWarning
      className={`${geistSans.variable} ${playfairDisplay.variable} ${pangolin.variable} h-full antialiased`}
    >
      <head>
        {supabaseOrigin && (
          <>
            <link rel="preconnect" href={supabaseOrigin} crossOrigin="anonymous" />
            <link rel="dns-prefetch" href={supabaseOrigin} />
          </>
        )}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
      </head>
      {/* ColorZilla may add a shortcut attribute to the body before hydration. */}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
