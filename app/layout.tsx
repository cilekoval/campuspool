import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "CampusPool",
  description: "Berkeley students sharing rides and splitting Ubers",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body style={{ paddingBottom: 60 }}>
        <Nav />
        {children}
      </body>
    </html>
  );
}
