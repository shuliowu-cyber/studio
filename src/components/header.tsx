'use client';

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HeartHandshake, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { ThemeToggle } from "./theme-toggle";
import { useFirebase, useUser } from "@/firebase";
import { signOut } from "firebase/auth";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const { auth } = useFirebase();
  const { user } = useUser();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleLogout = async () => {
    if (auth) {
        await signOut(auth);
        router.push('/admin-login');
    }
  };

  const isAdminPage = isClient && pathname.startsWith('/admin');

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
            {isAdminPage && user && !user.isAnonymous && (
                <Button variant="outline" size="sm" onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Logout</span>
                </Button>
            )}
            <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
