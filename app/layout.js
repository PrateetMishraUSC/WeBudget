import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/ui/hearder";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";

const inter = Inter({subsets: ["latin"]})

export const metadata = {
  title: "WeBudget",
  description: "Smarter way to budget and split your bills.",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body
          className={`${inter.className}`}>
          {/*header*/}
          <Header></Header>
          <main className="min-h-screen">
            {children}
          </main>
          <Toaster richColors />
          {/*footer*/}
          <footer className="bg-gray-100 py-10">
            <div className="container mx-auto px-4 text-center text-gray-60 gradient gradient-title">
              <p>
                Made with <span className="logogradient logogradient-title">❤️</span> by Prateet
              </p>
            </div>
          </footer>
        </body>
      </html>
    </ClerkProvider>
  );
}
