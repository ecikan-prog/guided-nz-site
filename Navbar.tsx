import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { Menu, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBooking } from "@/contexts/BookingContext";

const LOGO_URL =
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/4mekTYa8oNeBUfKQ3cnK9q/guided-nz-logo_186ccee0.jpg";

const servicesLinks = [
  { label: "Private Tours", href: "/guided-tours" },
  { label: "Private Transfers", href: "/private-transfers" },
  { label: "Car Rentals", href: "/car-rentals" },
  { label: "Accommodation", href: "/accommodation" },
];

const companyLinks = [
  { label: "About Us", href: "/about-us" },
  { label: "Contact Us", href: "/contact-us" },
  { label: "Reviews", href: "/reviews" },
  { label: "FAQs", href: "/faqs" },
];

function DropdownMenu({
  label,
  items,
  location,
  navigate,
  onNavigate,
}: {
  label: string;
  items: { label: string; href: string }[];
  location: string;
  navigate: (href: string) => void;
  onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const isActive = items.some((i) => location === i.href);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1 text-sm font-medium transition-colors hover:text-blue-700 whitespace-nowrap ${
          isActive ? "text-blue-700 border-b-2 border-blue-700 pb-0.5" : "text-gray-700"
        }`}
      >
        {label}
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50">
          {items.map((item) => (
            <button
              key={item.href}
              onClick={() => {
                navigate(item.href);
                setOpen(false);
                onNavigate?.();
              }}
              className={`w-full text-left px-4 py-2 text-sm transition-colors hover:bg-blue-50 hover:text-blue-700 ${
                location === item.href ? "text-blue-700 bg-blue-50 font-medium" : "text-gray-700"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const [location, navigate] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [mobileCompanyOpen, setMobileCompanyOpen] = useState(false);
  const { openBooking } = useBooking();

  const handleBookNow = () => {
    openBooking();
    setMenuOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm shadow-sm border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">

          {/* Logo + Tagline */}
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-3 flex-shrink-0 min-w-0"
          >
            <img
              src={LOGO_URL}
              alt="Guided NZ Tours & Transfers"
              className="h-10 w-auto object-contain flex-shrink-0"
            />
            <span className="text-[#1e3a5f] font-semibold leading-tight text-left hidden sm:block text-sm md:text-base whitespace-nowrap">
              Private Tours & Transfers<br className="md:hidden" />
              <span className="hidden md:inline"> in Queenstown</span>
            </span>
            <span className="text-[#1e3a5f] font-semibold leading-tight text-left sm:hidden text-xs">
              Private Tours &<br />Transfers QT
            </span>
          </button>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-5 flex-1 justify-center">
            <button
              onClick={() => navigate("/")}
              className={`text-sm font-medium transition-colors hover:text-blue-700 whitespace-nowrap ${
                location === "/" ? "text-blue-700 border-b-2 border-blue-700 pb-0.5" : "text-gray-700"
              }`}
            >
              Home
            </button>

            <DropdownMenu
              label="Services"
              items={servicesLinks}
              location={location}
              navigate={navigate}
            />

            <button
              onClick={() => navigate("/our-fleet")}
              className={`text-sm font-medium transition-colors hover:text-blue-700 whitespace-nowrap ${
                location === "/our-fleet" ? "text-blue-700 border-b-2 border-blue-700 pb-0.5" : "text-gray-700"
              }`}
            >
              Our Fleet
            </button>

            <DropdownMenu
              label="Company"
              items={companyLinks}
              location={location}
              navigate={navigate}
            />

            <button
              onClick={() => navigate("/partner/login")}
              className={`text-sm font-medium transition-colors hover:text-blue-700 whitespace-nowrap ${
                location.startsWith("/partner") ? "text-blue-700 border-b-2 border-blue-700 pb-0.5" : "text-gray-700"
              }`}
            >
              Partner Portal
            </button>

            <button
              onClick={() => navigate("/admin")}
              className={`text-sm font-medium transition-colors hover:text-blue-700 whitespace-nowrap ${
                location === "/admin" ? "text-blue-700 border-b-2 border-blue-700 pb-0.5" : "text-gray-700"
              }`}
            >
              Admin Login
            </button>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              className="md:hidden p-2 rounded-md text-gray-700 hover:text-blue-700 hover:bg-gray-100"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Button
              size="sm"
              className="bg-[#1e3a5f] hover:bg-[#16304f] text-white font-semibold px-4 whitespace-nowrap"
              onClick={handleBookNow}
            >
              Book Now
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-md">
          <div className="px-4 py-2 flex flex-col gap-1">
            {/* Home */}
            <button
              onClick={() => { navigate("/"); setMenuOpen(false); }}
              className={`text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                location === "/" ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-gray-50 hover:text-blue-700"
              }`}
            >
              Home
            </button>

            {/* Services accordion */}
            <div>
              <button
                onClick={() => setMobileServicesOpen((v) => !v)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-blue-700"
              >
                <span>Services</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${mobileServicesOpen ? "rotate-180" : ""}`} />
              </button>
              {mobileServicesOpen && (
                <div className="ml-3 flex flex-col gap-0.5">
                  {servicesLinks.map((link) => (
                    <button
                      key={link.href}
                      onClick={() => { navigate(link.href); setMenuOpen(false); }}
                      className={`text-left px-3 py-2 rounded-md text-sm transition-colors ${
                        location === link.href ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-gray-50 hover:text-blue-700"
                      }`}
                    >
                      {link.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Our Fleet */}
            <button
              onClick={() => { navigate("/our-fleet"); setMenuOpen(false); }}
              className={`text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                location === "/our-fleet" ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-gray-50 hover:text-blue-700"
              }`}
            >
              Our Fleet
            </button>

            {/* Company accordion */}
            <div>
              <button
                onClick={() => setMobileCompanyOpen((v) => !v)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-blue-700"
              >
                <span>Company</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${mobileCompanyOpen ? "rotate-180" : ""}`} />
              </button>
              {mobileCompanyOpen && (
                <div className="ml-3 flex flex-col gap-0.5">
                  {companyLinks.map((link) => (
                    <button
                      key={link.href}
                      onClick={() => { navigate(link.href); setMenuOpen(false); }}
                      className={`text-left px-3 py-2 rounded-md text-sm transition-colors ${
                        location === link.href ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-gray-50 hover:text-blue-700"
                      }`}
                    >
                      {link.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Partner Portal */}
            <button
              onClick={() => { navigate("/partner/login"); setMenuOpen(false); }}
              className={`text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                location.startsWith("/partner") ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-gray-50 hover:text-blue-700"
              }`}
            >
              Partner Portal
            </button>

            {/* Admin */}
            <button
              onClick={() => { navigate("/admin"); setMenuOpen(false); }}
              className={`text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                location === "/admin" ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-gray-50 hover:text-blue-700"
              }`}
            >
              Admin Login
            </button>

            <div className="pt-2 pb-1 border-t border-gray-100 mt-1">
              <Button
                size="sm"
                className="w-full bg-[#1e3a5f] hover:bg-[#16304f] text-white font-semibold"
                onClick={handleBookNow}
              >
                Book Now
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
