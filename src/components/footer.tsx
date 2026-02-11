import Link from "next/link";
import { Facebook, Twitter, Instagram, Linkedin, MapPin, Phone, Mail, HeartHandshake, HelpCircle } from "lucide-react";

export default function Footer() {
  const socialLinks = [
    { icon: Facebook, href: "#" },
    { icon: Twitter, href: "#" },
    { icon: Instagram, href: "#" },
    { icon: Linkedin, href: "#" },
  ];

  return (
    <footer className="w-full bg-gradient-to-r from-gray-900 to-gray-800 text-gray-300">
      <div className="container mx-auto py-12 px-4 md:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-4">
            <Link href="/" className="flex items-center space-x-3">
                <div className="p-2 rounded-full bg-primary" style={{ filter: "drop-shadow(0 0 6px hsl(var(--primary)))" }}>
                    <HeartHandshake className="h-6 w-6 text-gray-900" />
                </div>
                <span className="font-bold text-xl text-white">
                  LINGAP
                </span>
            </Link>
            <p className="text-gray-400 pr-4">
              Lingap is committed to serving you with care and respect. We are here to help.
            </p>
            <div className="flex space-x-3">
              {socialLinks.map((social, index) => {
                const Icon = social.icon;
                return (
                  <Link key={index} href={social.href} className="text-gray-400 hover:text-white bg-gray-700/50 p-2 rounded-full transition-all duration-300 hover:bg-gray-600/50 hover:-translate-y-1">
                    <Icon className="h-5 w-5" />
                  </Link>
                );
              })}
            </div>
          </div>
          <div>
            <h3 className="text-lg font-bold mb-4 text-white">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="#about" className="text-gray-400 hover:text-white">About</Link></li>
              <li><Link href="#" className="text-gray-400 hover:text-white">Help</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-bold mb-4 text-white">Contact Us</h3>
            <ul className="space-y-3 text-gray-400">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 mt-1 shrink-0 text-primary" />
                <span>Municipal Hall, Bulan, Sorsogon</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="h-5 w-5 mt-1 shrink-0 text-primary" />
                <span>(056) 123-4567</span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="h-5 w-5 mt-1 shrink-0 text-primary" />
                <span>info@lingap-bulan.gov.ph</span>
              </li>
              <li className="flex items-start gap-3">
                <HelpCircle className="h-5 w-5 mt-1 shrink-0 text-primary" />
                <span>Need help? Contact our support team.</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-gray-700 pt-8 text-center text-gray-500">
          <p>&copy; {new Date().getFullYear()} Lingap - Bulan Government Services. All rights reserved.</p>
           <Link
             href="/admin-login"
             className="text-sm font-medium text-gray-500 transition-colors hover:text-white mt-2 inline-block"
           >
             Admin Login
           </Link>
        </div>
      </div>
    </footer>
  );
}
