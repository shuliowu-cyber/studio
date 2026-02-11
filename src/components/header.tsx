'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu, HeartHandshake, LogOut, Settings, User } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export default function Header() {
  const pathname = usePathname();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const isAdminPage = isClient && pathname.startsWith('/admin');

  return (
    <header className={cn(
      "sticky top-0 z-50 w-full border-b shadow-lg",
      isAdminPage ? "bg-gradient-to-r from-gray-900 to-gray-800 text-white" : "bg-gradient-to-r from-primary to-accent text-primary-foreground"
    )}>
      <div className="container flex h-16 items-center">
        <div className="mr-6 flex items-center gap-4">
          <Link href="/" className="flex items-center space-x-2">
            <HeartHandshake className="h-7 w-7" style={{ filter: "drop-shadow(0 0 5px rgba(255,255,255,0.5))" }} />
            <span className="font-bold sm:inline-block text-lg" style={{ textShadow: "0 2px 5px rgba(0,0,0,0.3)" }}>
              LINGAP
            </span>
          </Link>
        </div>

        {isAdminPage && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Avatar className="h-9 w-9 cursor-pointer">
                <AvatarFallback>AD</AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/admin-login">
                  <LogOut />
                  <span>Log out</span>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        
        <div className="flex-1" />

        <div className="flex items-center justify-end gap-4">
          {!isAdminPage && (
            <>
              <nav className="hidden md:flex gap-6 text-sm font-medium">
                <Link
                  href="/schedule"
                  className="transition-colors hover:text-white/80"
                >
                  Schedule
                </Link>
                <Link
                  href="/tracker"
                  className="transition-colors hover:text-white/80"
                >
                  Tracker
                </Link>
              </nav>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden hover:bg-white/10">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Toggle Menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="bg-gray-900 text-white">
                  <nav className="grid gap-6 text-lg font-medium">
                    <Link
                      href="/"
                      className="flex items-center gap-2 text-lg font-semibold"
                    >
                      <HeartHandshake className="h-6 w-6" />
                      <span>LINGAP</span>
                    </Link>
                    <Link href="/schedule" className="text-gray-400 hover:text-white">
                      Schedule
                    </Link>
                    <Link href="/tracker" className="text-gray-400 hover:text-white">
                      Tracker
                    </Link>
                  </nav>
                </SheetContent>
              </Sheet>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
