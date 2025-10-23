"use client";

import Navbar from "@/components/Navbar";

export default function RootLayout({ children }) {
  return (
    <>
      <Navbar />

      <div className="">{children}</div>
    </>
  );
}
