import type { Metadata } from "next";
import "./globals.css";
import { UserProvider } from "@/lib/UserContext";

export const metadata: Metadata = {
  title: "Secret Santa Family Christmas 🎄",
  description: "A magical Christmas experience for the whole family!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <UserProvider>
          {children}
        </UserProvider>
      </body>
    </html>
  );
}
