import Link from "next/link";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu, Mountain } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <Mountain className="h-6 w-6" />
          <span className="font-bold sm:inline-block">
            LINGAP
          </span>
        </Link>
        
        <div className="flex-1" />

        <div className="flex items-center justify-end gap-4">
          <nav className="hidden md:flex gap-6 text-sm font-medium">
            <Link
              href="/schedule"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Schedule
            </Link>
            <Link
              href="/tracker"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Tracker
            </Link>
          </nav>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <nav className="grid gap-6 text-lg font-medium">
                <Link
                  href="/"
                  className="flex items-center gap-2 text-lg font-semibold"
                >
                  <Mountain className="h-6 w-6" />
                  <span className="sr-only">LINGAP</span>
                </Link>
                <Link href="/schedule" className="text-muted-foreground hover:text-foreground">
                  Schedule
                </Link>
                <Link href="/tracker" className="text-muted-foreground hover:text-foreground">
                  Tracker
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
