import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full border-t bg-background">
      <div className="container flex flex-col items-center justify-center gap-2 py-4 md:flex-row md:justify-between">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} LINGAP Connect. All rights reserved.
        </p>
        <Link
          href="/admin-login"
          className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Admin
        </Link>
      </div>
    </footer>
  );
}
