'use client';

import Link from "next/link";
import { HeartHandshake } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-20 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center space-x-3">
            <HeartHandshake className="h-10 w-10 text-primary animate-glow" />
            <span className="font-bold sm:inline-block text-2xl" style={{ textShadow: "0 2px 5px rgba(0,0,0,0.3)" }}>
              LINGAP
            </span>
          </Link>
        </div>
        
        <div className="flex items-center gap-4">
            <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
