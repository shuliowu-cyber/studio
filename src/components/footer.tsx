'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Facebook, Instagram, Linkedin, MapPin, Phone, Mail, HeartHandshake, HelpCircle, FireExtinguisher, HeartPulse, Shield, ShieldAlert } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const XIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <g>
      <path
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
        fill="currentColor"
      ></path>
    </g>
  </svg>
);


export default function Footer() {
  const pathname = usePathname();

  const socialLinks = [
    { icon: Facebook, href: "https://www.facebook.com/profile.php?id=61587894233059" },
    { icon: XIcon, href: "https://x.com/LingapWebsite" },
    { icon: Instagram, href: "https://www.instagram.com/lingap.bulan/" },
    { icon: Linkedin, href: "https://www.linkedin.com/in/lingap-website-2318143ab/?trk=public-profile-join-page" },
  ];

  return (
    <footer className="w-full bg-[#040720] dark:bg-black text-gray-300">
      <div className="container mx-auto py-12 px-4 md:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-4">
            <Link href="/" className="flex items-center space-x-3">
                <HeartHandshake className="h-10 w-10 text-primary animate-glow" />
                <span className="font-bold text-xl text-white">
                  LINGAP
                </span>
            </Link>
            <p className="text-gray-400 pr-4 text-sm">
              Lingap is committed to serving you with care and respect. We are here to help.
            </p>
            <div className="flex space-x-3">
              {socialLinks.map((social, index) => {
                const Icon = social.icon;
                return (
                  <Link key={index} href={social.href} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white bg-gray-700/50 p-2 rounded-full transition-all duration-300 hover:bg-primary hover:-translate-y-1">
                    <Icon className="h-5 w-5" />
                  </Link>
                );
              })}
            </div>
          </div>
          <div>
            <h3 className="text-base font-bold mb-4 text-white">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="/#about" className="text-sm text-gray-300 hover:text-primary transition-colors">About</Link></li>
              <li>
                <Dialog>
                  <DialogTrigger asChild>
                    <button className="text-sm text-gray-300 hover:text-primary transition-colors">Hotlines</button>
                  </DialogTrigger>
                  <DialogContent className="bg-background text-foreground sm:max-w-4xl">
                    <DialogHeader>
                      <DialogTitle className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline text-center">Emergency Hotlines</DialogTitle>
                    </DialogHeader>
                    <div className="pt-4">
                        <p className="max-w-2xl text-muted-foreground md:text-lg text-center mx-auto">
                        Immediate assistance available 24/7 for emergencies in Bulan.
                        </p>
                        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader className="items-center">
                                <HeartPulse className="h-10 w-10 text-primary" />
                                <CardTitle>Emergency Medical</CardTitle>
                            </CardHeader>
                            <CardContent className="text-center">
                                <p className="text-2xl font-bold tracking-tight">(056) 211-1111</p>
                                <p className="text-sm text-muted-foreground mt-1">Ambulance and medical emergencies</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="items-center">
                                <FireExtinguisher className="h-10 w-10 text-primary" />
                                <CardTitle>Fire Department</CardTitle>
                            </CardHeader>
                            <CardContent className="text-center">
                                <p className="text-2xl font-bold tracking-tight">(056) 211-2222</p>
                                <p className="text-sm text-muted-foreground mt-1">Fire emergencies and rescue operations</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="items-center">
                                <Shield className="h-10 w-10 text-primary" />
                                <CardTitle>Police Station</CardTitle>
                            </CardHeader>
                            <CardContent className="text-center">
                                <p className="text-2xl font-bold tracking-tight">(056) 211-3333</p>
                                <p className="text-sm text-muted-foreground mt-1">Police assistance and crime reporting</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="items-center">
                                <ShieldAlert className="h-10 w-10 text-primary" />
                                <CardTitle>MDRRMO</CardTitle>
                            </CardHeader>
                            <CardContent className="text-center">
                                <p className="text-2xl font-bold tracking-tight">(056) 211-4444</p>
                                <p className="text-sm text-muted-foreground mt-1">Disaster response and management</p>
                            </CardContent>
                        </Card>
                        </div>
                        <div className="mt-8 text-center">
                        <p className="text-lg font-semibold">
                            For nationwide emergencies, call: <a href="tel:911" className="text-primary font-bold hover:underline">911</a>
                        </p>
                        </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </li>
              <li><Link href="#" className="text-sm text-gray-300 hover:text-primary transition-colors">Help</Link></li>
            </ul>
             <div className="mt-6">
              <h4 className="text-sm font-semibold mb-2 text-white/80">Display Mode</h4>
              <ThemeToggle />
            </div>
          </div>
          <div>
            <h3 className="text-base font-bold mb-4 text-white">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 mt-1 shrink-0 text-white" />
                <a href="https://www.google.com/maps/search/?api=1&query=Municipal+Hall,Bulan,Sorsogon" target="_blank" rel="noopener noreferrer" className="text-sm text-gray-300 hover:text-primary transition-colors">
                  <span>Municipal Hall, Bulan,<br />Sorsogon</span>
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="h-5 w-5 mt-1 shrink-0 text-white" />
                <a href="tel:+639100202750" className="text-sm text-gray-300 hover:text-primary transition-colors">
                  <span>(63) 9100202750</span>
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="h-5 w-5 mt-1 shrink-0 text-white" />
                <a href="mailto:contact.lingap@gmail.com" className="text-sm text-gray-300 hover:text-primary transition-colors">
                  <span>contact.lingap@gmail.com</span>
                </a>
              </li>
              <li className="flex items-start gap-3">
                <HelpCircle className="h-5 w-5 mt-1 shrink-0 text-white" />
                <a href="#" className="text-sm text-gray-300 hover:text-primary transition-colors">
                  <span>Need help? Contact our support team.</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-gray-700 pt-8 text-center text-gray-500">
          <p className="mb-4 text-xs whitespace-nowrap">All requests are handled by verified government employees. Your data is protected and processed securely.</p>
          <p className="text-xs">&copy; 2026 Lingap - Bulan Government Services. All rights reserved.</p>
          <Link
            href="/admin-login"
            className="mt-2 inline-block text-xs text-gray-400 underline hover:text-primary transition-colors"
          >
            Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
