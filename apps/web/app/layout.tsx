import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ناجز - استعلام القضايا",
  description: "تطبيق استعلام عن القضايا عبر منصة ناجز للمطورين",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <header className="header">
          <h1>ناجز - استعلام القضايا</h1>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
