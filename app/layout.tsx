import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "BuffMatch — Find your people. Discover your thing.",
  description:
    "Discover CU Boulder student organizations based on what you love. A student-created project, not affiliated with CU Boulder.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
