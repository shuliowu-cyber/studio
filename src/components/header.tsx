'use client';

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu, HeartHandshake, LogOut, Settings, User } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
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
      <div className="container flex h-20 items-center px-4 md:px-6">
        <div className="mr-6 flex items-center gap-4">
          {isAdminPage && user && !user.isAnonymous && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Avatar className="h-9 w-9 cursor-pointer">
                <AvatarFallback>LA</AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>
                <div>My Account</div>
                {user.email && (
                  <div className="text-xs font-normal text-muted-foreground">
                    {user.email}
                  </div>
                )}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          )}
          <Link href="/" className="flex items-center space-x-3">
            <HeartHandshake className="h-10 w-10 text-primary" style={{ filter: "drop-shadow(0 0 5px hsl(var(--primary)))" }} />
            <span className="font-bold sm:inline-block text-2xl" style={{ textShadow: "0 2px 5px rgba(0,0,0,0.3)" }}>
              LINGAP
            </span>
          </Link>
        </div>
        
        <div className="flex-1" />

        <div className="flex items-center justify-end gap-4">
            <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
