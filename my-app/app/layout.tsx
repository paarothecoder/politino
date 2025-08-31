
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import TopBar from '@/compo/TopBar';


export const metadata: Metadata = {
  title: "Politik",
  description: "Your site description",
};

const geist = Geist({
  subsets: ["latin"],
  display: "swap",
});


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
<>
    <html lang="en">
      <body className="bg-[#1d2b3a]">
      <div className="flex mx-auto px-61 py-2">
      <TopBar />
      </div>
      <div className="-mt-10 W-full h-px bg-gray-600" />
      <div className="flex mx-auto px-61 py-2">
          {children}
      </div>
      </body>
    </html>
    </>
  );
}

