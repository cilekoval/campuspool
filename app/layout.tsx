import type { Metadata } from "next";
import "./globals.css";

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
      <body>
        <nav style={{ display: "flex", gap: 16, padding: 16, borderBottom: "1px solid #ddd", fontFamily: "sans-serif", flexWrap: "wrap" }}>
          <a href="/"><strong>CampusPool</strong></a>
          <a href="/rides">Rides</a>
          <a href="/calendar">Calendar</a>
          <a href="/rides/new">Post a ride</a>
          <a href="/my-trips">My trips</a>
          <a href="/notifications">Notifications</a>
          <a href="/profile">Profile</a>
          <a href="/safety">Safety</a>
          <a href="/login">Log in</a>
        </nav>
        {children}
      </body>
    </html>
  );
}