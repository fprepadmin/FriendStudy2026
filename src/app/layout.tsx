import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { FriendProvider } from "@/context/FriendContext";
import { ThemeProvider, THEME_INIT_SCRIPT } from "@/context/ThemeContext";
import { AppShell } from "@/components/layout/AppShell";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FriendStudy — Phòng Học Chung, Lịch Học & Ngân Hàng Đề Bạn Bè",
  description:
    "Không gian học tập chung sáng đẹp, dễ thương cùng bạn bè: phòng học chung ghi nhận giờ học, lịch học chung, kho link bài tập/tài liệu và ngân hàng đề thi chia sẻ.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={jakarta.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-sans antialiased min-h-screen">
        <ThemeProvider>
          <FriendProvider>
            <AppShell>{children}</AppShell>
          </FriendProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
