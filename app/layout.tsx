import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BizAudit AI — Receipt Auditor",
  description: "Automated receipt & invoice auditor for Nigerian SMEs",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-paper font-body text-ink antialiased min-h-screen">
        <div className="max-w-lg mx-auto min-h-screen relative shadow-2xl shadow-ink/5">
          {children}
        </div>
      </body>
    </html>
  );
}
