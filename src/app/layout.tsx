import "./globals.css";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import Header from "@/components/layout/Header";
import { getCurrentUser } from "@/server/auth";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Keijiban",
  description: "リアルタイムチャット機能付き掲示板"
};

export default async function RootLayout({
  children
}: {
  children: ReactNode;
}) {
  const user = await getCurrentUser();

  return (
    <html lang="ja" className="bg-slate-50">
      <body className={`${inter.className} min-h-screen bg-slate-50 text-slate-900`}> 
        <Header user={user ?? undefined} />
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-16 pt-8">
          {children}
        </main>
      </body>
    </html>
  );
}
