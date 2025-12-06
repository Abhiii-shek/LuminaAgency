import { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col font-sans bg-background text-foreground selection:bg-primary/10 selection:text-primary overflow-x-hidden">
      <Navbar />
      <main id="main-content" className="flex-grow pt-20 focus:outline-none overflow-x-hidden" role="main">
        {children}
      </main>
      <Footer />
    </div>
  );
}
