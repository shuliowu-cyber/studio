import Link from "next/link";
import { Facebook, Twitter, Instagram, Linkedin, MapPin, Phone, Mail } from "lucide-react";

export default function Footer() {
  const socialLinks = [
    { icon: Facebook, href: "#" },
    { icon: Twitter, href: "#" },
    { icon: Instagram, href: "#" },
    { icon: Linkedin, href: "#" },
  ];

  return (
    <footer className="w-full border-t bg-background">
      <div className="container mx-auto py-12 px-4 md:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="footer-column">
            <h3 className="text-lg font-bold mb-4">LINGAP</h3>
            <p className="text-muted-foreground mb-4">Connecting clients with government services through compassion and efficiency.</p>
            <div className="flex space-x-4">
              {socialLinks.map((social, index) => {
                const Icon = social.icon;
                return (
                  <Link key={index} href={social.href} className="text-muted-foreground hover:text-foreground">
                    <Icon className="h-5 w-5" />
                  </Link>
                );
              })}
            </div>
          </div>
          <div className="footer-column">
            <h3 className="text-lg font-bold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="#home" className="text-muted-foreground hover:text-foreground">Home</Link></li>
              <li><Link href="#" id="profile-footer-link" className="text-muted-foreground hover:text-foreground">Profile</Link></li>
              <li><Link href="#offices" className="text-muted-foreground hover:text-foreground">Offices</Link></li>
              <li><Link href="#services" className="text-muted-foreground hover:text-foreground">Services</Link></li>
              <li><Link href="#" id="contacts-footer-link" className="text-muted-foreground hover:text-foreground">Contacts</Link></li>
              <li><Link href="#" id="hotlines-footer-link" className="text-muted-foreground hover:text-foreground">Hotlines</Link></li>
            </ul>
          </div>
          <div className="footer-column">
            <h3 className="text-lg font-bold mb-4">Contact Us</h3>
            <ul className="space-y-3 text-muted-foreground">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 mt-1 shrink-0" />
                <span>Municipal Hall, Bulan, Sorsogon</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="h-5 w-5 mt-1 shrink-0" />
                <span>(056) 123-4567</span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="h-5 w-5 mt-1 shrink-0" />
                <span>info@lingap-bulan.gov.ph</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t pt-6 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Lingap - Bulan Government Services. All rights reserved.</p>
           <Link
             href="/admin-login"
             className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground mt-2 inline-block"
           >
             Admin Login
           </Link>
        </div>
      </div>
    </footer>
  );
}
