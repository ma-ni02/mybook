import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MyBook - あなたのデジタル本棚",
  description: "読んだ本を記録して、感想をメモして、本棚をシェアしよう",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body
        className="bg-amber-50 min-h-screen"
        style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}
      >
        {children}
      </body>
    </html>
  );
}
