"use client";
import "./globals.css";
import { Toaster } from "sonner";

import Navbar from "@/components/Navbar";

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <body className="antialiased min-h-screen flex flex-col bg-gradient-to-br from-gray-50 to-blue-50/30">
        <Toaster position="top-right" richColors closeButton />
        <div className="">{children}</div>
      </body>
    </html>
  );
}
