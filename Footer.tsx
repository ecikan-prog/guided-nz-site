import { useLocation } from "wouter";
import { MapPin, Mail, Facebook, Instagram } from "lucide-react";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Private Guided Tours", href: "/guided-tours" },
  { label: "Private Airport & City Transfers", href: "/private-transfers" },
  { label: "About Us", href: "/about-us" },
  { label: "Contact Us", href: "/contact-us" },
];

export default function Footer() {
  const [, navigate] = useLocation();

  return (
    <footer className="bg-slate-900 text-gray-300">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <h3 className="text-white font-bold text-lg mb-3">Guided NZ Tours & Transfers</h3>
            <p className="text-sm text-gray-400 mb-4">
              100% Private Tours & Transfers in Queenstown
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
              <MapPin className="w-4 h-4 flex-shrink-0" />
              <span>Queenstown, New Zealand</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Mail className="w-4 h-4 flex-shrink-0" />
              <a href="mailto:Hello@guidednz.com" className="hover:text-white transition-colors">
                Hello@guidednz.com
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-3 uppercase tracking-wide">Quick Links</h4>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <button
                    onClick={() => navigate(link.href)}
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Social & Contact */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-3 uppercase tracking-wide">Follow Us</h4>
            <div className="flex gap-3 mb-6">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center hover:bg-blue-600 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center hover:bg-pink-600 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
            </div>
            <p className="text-sm text-gray-400">
              Phone: +64 27 705 0258
            </p>
            <p className="text-sm text-gray-400 mt-1">
              Support: +64 27 238 6025
            </p>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-gray-500">
            &copy; {new Date().getFullYear()} Guided NZ Tours & Transfers. All rights reserved.
          </p>
          <p className="text-xs text-gray-500">
            Local Queenstown Business &middot; 5 min from Queenstown Airport
          </p>
        </div>
      </div>
    </footer>
  );
}
