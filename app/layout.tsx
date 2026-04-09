import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MyBook - あなたの本棚",
  description: "読んだ本を記録して、本棚をシェアしよう",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
