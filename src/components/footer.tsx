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
    <footer className="w-full bg-gradient-to-r from-gray-900 to-gray-800 text-gray-300">
      <div className="container mx-auto py-12 px-4 md:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="footer-column">
            <h3 className="text-lg font-bold mb-4 text-white">About LINGAP</h3>
            <p className="text-gray-400">Connecting clients with government services through compassion and efficiency.</p>
          </div>
          <div className="footer-column">
            <h3 className="text-lg font-bold mb-4 text-white">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="#home" className="text-gray-400 hover:text-white">Home</Link></li>
              <li><Link href="#" id="profile-footer-link" className="text-gray-400 hover:text-white">Profile</Link></li>
              <li><Link href="#offices" className="text-gray-400 hover:text-white">Offices</Link></li>
              <li><Link href="#services" className="text-gray-400 hover:text-white">Services</Link></li>
              <li><Link href="#" id="contacts-footer-link" className="text-gray-400 hover:text-white">Contacts</Link></li>
              <li><Link href="#" id="hotlines-footer-link" className="text-gray-400 hover:text-white">Hotlines</Link></li>
            </ul>
          </div>
          <div className="footer-column">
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
            </ul>
          </div>
          <div className="footer-column">
            <h3 className="text-lg font-bold mb-4 text-white">Follow Us</h3>
            <div className="flex space-x-4">
              {socialLinks.map((social, index) => {
                const Icon = social.icon;
                return (
                  <Link key={index} href={social.href} className="text-gray-400 hover:text-white bg-white/10 p-2 rounded-full transition-all duration-300 hover:bg-white/20 hover:-translate-y-1">
                    <Icon className="h-5 w-5" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
        <div className="mt-8 border-t border-gray-700 pt-6 text-center text-gray-500">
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
