import { useState, useRef } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import SEO from "@/components/SEO";
import {
  Users, BedDouble, Bath, MapPin, Wifi, Car, Tv, Wind,
  ChefHat, Shirt, ChevronLeft, ChevronRight, Star, ExternalLink,
  Mountain, Tent, Home as HomeIcon, Send, Loader2,
  Snowflake, ParkingCircle, Volume2, Shield, X, CalendarDays,
} from "lucide-react";
import { Button } from "@/components/ui/button";

/* ─── CDN photo URLs ─── */
const CDN = "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu";

const PROPERTIES = [
  {
    id: 1,
    name: "Luxury Jacks Point 2BR Apartment",
    subtitle: "Remarkables Views · Golf Course Location",
    type: "Apartment",
    typeIcon: HomeIcon,
    airbnbUrl: "https://www.airbnb.com.au/rooms/1546464214786141540",
    location: "Jacks Point, Queenstown",
    rating: 4.33,
    reviews: 3,
    guests: 4,
    bedrooms: 2,
    beds: 3,
    bathrooms: 1,
    badge: "Premium",
    badgeColor: "bg-amber-500",
    photos: [
      `${CDN}/jacks-point-1_a266ea99.jpeg`,
      `${CDN}/jacks-point-2_78b33e17.jpeg`,
      `${CDN}/jacks-point-3_0b0aa9cf.jpeg`,
      `${CDN}/jacks-point-4_aa93d63a.jpeg`,
      `${CDN}/jacks-point-5_998300bb.jpeg`,
    ],
    description:
      "Brand new, modern apartment in the heart of Jacks Point Golf Course, surrounded by breathtaking mountain views and peaceful alpine scenery. Perfect for couples, families, golfers, or professionals seeking a quiet and premium Queenstown escape.",
    highlights: [
      "Queen bed + 2 single beds",
      "Private balcony with Remarkables views",
      "Self check-in with keypad",
      "Minutes from Jacks Point Clubhouse",
    ],
    amenities: [
      { icon: ChefHat, label: "Full kitchen" },
      { icon: Wifi, label: "High-speed WiFi" },
      { icon: ParkingCircle, label: "Free parking" },
      { icon: Tv, label: "Smart TV" },
      { icon: Shirt, label: "Washer & dryer" },
      { icon: Wind, label: "Air conditioning" },
      { icon: Mountain, label: "Mountain views" },
      { icon: Shield, label: "Dedicated workspace" },
    ],
  },
  {
    id: 2,
    name: "Budget-Friendly Studio",
    subtitle: "Queenstown · Sleeps 3 · Great Value",
    type: "Studio",
    typeIcon: HomeIcon,
    airbnbUrl: "https://www.airbnb.com.au/rooms/1660619249631442701",
    location: "Jack's Point, Queenstown",
    rating: 0,
    reviews: 0,
    guests: 3,
    bedrooms: 1,
    beds: 3,
    bathrooms: 1,
    badge: "Value",
    badgeColor: "bg-green-600",
    photos: [
      `${CDN}/studio-1_902a28d1.jpeg`,
      `${CDN}/studio-2_1bf01224.jpeg`,
      `${CDN}/studio-3_ec7b71e5.jpeg`,
      `${CDN}/studio-4_11fd0125.jpeg`,
      `${CDN}/studio-5_e03e8328.jpeg`,
    ],
    description:
      "Clean, comfortable, and budget-friendly stay in Queenstown. This compact studio sleeps up to 3 guests and is ideal for travellers looking for great value. Includes 3 single beds, private bathroom, cozy seating area, TV, and a simple kitchenette.",
    highlights: [
      "3 single beds — perfect for friends",
      "Simple kitchenette for self-catering",
      "Easy access to town & ski fields",
      "5-star host communication",
    ],
    amenities: [
      { icon: Wifi, label: "WiFi" },
      { icon: ParkingCircle, label: "Free parking" },
      { icon: Tv, label: "TV" },
      { icon: Wind, label: "Air conditioning" },
    ],
  },
  {
    id: 3,
    name: "Queenstown Adventure Camper",
    subtitle: "Motorhome · Explore the South Island",
    type: "Motorhome",
    typeIcon: Tent,
    airbnbUrl: "https://www.airbnb.com.au/rooms/1653425967770482473",
    location: "Lake Hayes Estate, Queenstown",
    rating: 0,
    reviews: 0,
    guests: 6,
    bedrooms: 1,
    beds: 3,
    bathrooms: 1,
    badge: "Adventure",
    badgeColor: "bg-orange-600",
    photos: [
      `${CDN}/camper-1_107279d3.jpeg`,
      `${CDN}/camper-2_f4328b76.jpeg`,
      `${CDN}/camper-3_ca06e634.jpeg`,
      `${CDN}/camper-4_ed3ce10a.jpeg`,
      `${CDN}/camper-5_ca39c813.jpeg`,
    ],
    description:
      "Affordable and easy to drive, this camper is perfect for exploring Queenstown and the South Island. Enjoy the freedom to travel at your own pace with a practical setup for sleeping and road trip essentials. Great for couples, families, or solo adventurers.",
    highlights: [
      "3 double beds — sleeps up to 6",
      "Full kitchen on board",
      "Free parking for your car during rental",
      "Quiet, peaceful location",
    ],
    amenities: [
      { icon: ChefHat, label: "Kitchen" },
      { icon: Wifi, label: "WiFi" },
      { icon: ParkingCircle, label: "Free parking" },
      { icon: Tv, label: "TV" },
      { icon: Wind, label: "Air conditioning" },
      { icon: Volume2, label: "Quiet area" },
      { icon: Snowflake, label: "Heating" },
      { icon: Shield, label: "Smoke & CO alarms" },
    ],
  },
];

/* ─── Photo carousel ─── */
function PhotoCarousel({ photos, name }: { photos: string[]; name: string }) {
  const [idx, setIdx] = useState(0);
  const touchStart = useRef(0);
  const prev = () => setIdx((i) => (i === 0 ? photos.length - 1 : i - 1));
  const next = () => setIdx((i) => (i === photos.length - 1 ? 0 : i + 1));

  return (
    <div
      className="relative w-full aspect-[4/3] overflow-hidden bg-gray-100 group"
      onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const diff = touchStart.current - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) diff > 0 ? next() : prev();
      }}
    >
      {photos.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={`${name} photo ${i + 1}`}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${i === idx ? "opacity-100" : "opacity-0"}`}
          loading={i === 0 ? "eager" : "lazy"}
        />
      ))}
      <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-1.5 shadow-md opacity-0 group-hover:opacity-100 transition-opacity" aria-label="Previous photo">
        <ChevronLeft className="w-5 h-5 text-gray-700" />
      </button>
      <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-1.5 shadow-md opacity-0 group-hover:opacity-100 transition-opacity" aria-label="Next photo">
        <ChevronRight className="w-5 h-5 text-gray-700" />
      </button>
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
        {photos.map((_, i) => (
          <button key={i} onClick={() => setIdx(i)} className={`w-2 h-2 rounded-full transition-all ${i === idx ? "bg-white w-4" : "bg-white/60"}`} aria-label={`Photo ${i + 1}`} />
        ))}
      </div>
      <div className="absolute top-3 right-3 bg-black/50 text-white text-xs px-2 py-1 rounded-full">
        {idx + 1} / {photos.length}
      </div>
    </div>
  );
}

/* ─── Book Direct Modal ─── */
function BookDirectModal({
  property,
  onClose,
}: {
  property: (typeof PROPERTIES)[0];
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    checkIn: "",
    checkOut: "",
    guests: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const notifyOwner = trpc.system.notifyOwner.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.checkIn || !form.checkOut || !form.guests) {
      toast.error("Please fill in all required fields.");
      return;
    }
    setSubmitting(true);
    try {
      await notifyOwner.mutateAsync({
        title: `Direct Booking Inquiry — ${property.name}`,
        content: [
          `Property: ${property.name}`,
          `Location: ${property.location}`,
          ``,
          `Name: ${form.name}`,
          `Email: ${form.email}`,
          `Phone: ${form.phone || "Not provided"}`,
          `Check-in: ${form.checkIn}`,
          `Check-out: ${form.checkOut}`,
          `Guests: ${form.guests}`,
          `Message: ${form.message || "No additional message"}`,
        ].join("\n"),
      });
      toast.success("Inquiry sent! We'll get back to you within 24 hours.");
      onClose();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    "w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/20 focus:border-[#1e3a5f] transition-colors";

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-0.5">
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Direct Booking Inquiry</span>
            </div>
            <h3 className="text-lg font-bold text-gray-900 leading-tight">{property.name}</h3>
            <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" />
              {property.location}
            </p>
          </div>
          <button
            onClick={onClose}
            className="ml-4 p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="John Smith" className={inputCls} required />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Email <span className="text-red-500">*</span>
              </label>
              <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="john@example.com" className={inputCls} required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Phone</label>
              <input type="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="+64 27 123 4567" className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Guests <span className="text-red-500">*</span>
              </label>
              <input type="number" min="1" max={property.guests} value={form.guests} onChange={(e) => setForm((f) => ({ ...f, guests: e.target.value }))} placeholder={`1–${property.guests}`} className={inputCls} required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Check-in <span className="text-red-500">*</span>
              </label>
              <input type="date" value={form.checkIn} onChange={(e) => setForm((f) => ({ ...f, checkIn: e.target.value }))} className={inputCls} required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Check-out <span className="text-red-500">*</span>
              </label>
              <input type="date" value={form.checkOut} onChange={(e) => setForm((f) => ({ ...f, checkOut: e.target.value }))} className={inputCls} required />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Message / Special Requests</label>
            <textarea rows={3} value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} placeholder="Any questions or special requirements..." className={inputCls + " resize-none"} />
          </div>

          <Button type="submit" disabled={submitting} className="w-full bg-[#1e3a5f] hover:bg-[#16304f] text-white font-semibold py-3 rounded-xl text-sm h-auto">
            {submitting ? (
              <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />Sending...</span>
            ) : (
              <span className="flex items-center gap-2"><Send className="w-4 h-4" />Send Inquiry</span>
            )}
          </Button>

          <p className="text-xs text-gray-400 text-center">We'll respond within 24 hours with availability and pricing.</p>
        </form>
      </div>
    </div>
  );
}

/* ─── Property card ─── */
function PropertyCard({ property }: { property: (typeof PROPERTIES)[0] }) {
  const [showModal, setShowModal] = useState(false);
  const TypeIcon = property.typeIcon;

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow duration-300">
        <div className="relative">
          <PhotoCarousel photos={property.photos} name={property.name} />
          <div className={`absolute top-3 left-3 ${property.badgeColor} text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide`}>
            {property.badge}
          </div>
        </div>

        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                <TypeIcon className="w-3.5 h-3.5" />
                <span>{property.type}</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 leading-tight">{property.name}</h3>
              <p className="text-sm text-gray-500 mt-0.5">{property.subtitle}</p>
            </div>
            {property.rating > 0 ? (
              <div className="flex items-center gap-1 flex-shrink-0 bg-amber-50 px-2.5 py-1 rounded-lg">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-bold text-sm text-gray-900">{property.rating}</span>
                <span className="text-xs text-gray-500">({property.reviews})</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 flex-shrink-0 bg-blue-50 px-2.5 py-1 rounded-lg">
                <Star className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-medium text-blue-600">New</span>
              </div>
            )}
          </div>

          {/* Location */}
          <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-4">
            <MapPin className="w-3.5 h-3.5" />
            <span>{property.location}</span>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-2 mb-4">
            {[
              { icon: Users, val: property.guests, label: "Guests" },
              { icon: BedDouble, val: property.bedrooms, label: property.bedrooms === 1 ? "Bedroom" : "Bedrooms" },
              { icon: BedDouble, val: property.beds, label: "Beds" },
              { icon: Bath, val: property.bathrooms, label: "Bath" },
            ].map((s) => (
              <div key={s.label} className="text-center bg-gray-50 rounded-xl py-2.5">
                <s.icon className="w-4 h-4 mx-auto text-[#1e3a5f] mb-1" />
                <div className="text-sm font-bold text-gray-900">{s.val}</div>
                <div className="text-[10px] text-gray-500">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Description */}
          <p className="text-gray-600 text-sm leading-relaxed mb-4">{property.description}</p>

          {/* Highlights */}
          <div className="mb-4">
            <h4 className="text-xs font-semibold text-gray-900 uppercase tracking-wide mb-2">Highlights</h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {property.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-sm text-gray-600">
                  <span className="text-green-500 mt-0.5">✓</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Amenities */}
          <div className="mb-5">
            <h4 className="text-xs font-semibold text-gray-900 uppercase tracking-wide mb-2">Amenities</h4>
            <div className="flex flex-wrap gap-2">
              {property.amenities.map((a) => {
                const Icon = a.icon;
                return (
                  <span key={a.label} className="inline-flex items-center gap-1.5 bg-gray-50 text-gray-700 text-xs font-medium px-3 py-1.5 rounded-full">
                    <Icon className="w-3.5 h-3.5 text-[#1e3a5f]" />
                    {a.label}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Dual CTAs */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center justify-center gap-2 bg-[#1e3a5f] hover:bg-[#16304f] text-white font-semibold py-3 rounded-xl transition-colors text-sm"
            >
              <CalendarDays className="w-4 h-4" />
              Book Direct
            </button>
            <a
              href={property.airbnbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-white border-2 border-[#1e3a5f] text-[#1e3a5f] hover:bg-blue-50 font-semibold py-3 rounded-xl transition-colors text-sm"
            >
              <ExternalLink className="w-4 h-4" />
              View on Airbnb
            </a>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <BookDirectModal property={property} onClose={() => setShowModal(false)} />
      )}
    </>
  );
}

/* ─── Main page ─── */
export default function Accommodation() {
  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title="Queenstown Accommodation | Apartments, Studios & Campervan | Guided NZ"
        description="Stay in Queenstown with Guided NZ. Luxury apartments at Jack's Point, cosy studios, and motorhome adventures. Book direct or via Airbnb."
        path="/accommodation"
        keywords="Queenstown accommodation, Jack's Point apartment, Queenstown studio rental, motorhome hire Queenstown, Airbnb Queenstown, holiday accommodation NZ, Queenstown holiday rental"
      />
      <Navbar />

      {/* Hero */}
      <section className="pt-16 bg-gradient-to-br from-[#1e3a5f] to-[#2d5a8e] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 mb-6 text-sm text-blue-100">
            <HomeIcon className="w-4 h-4" />
            Queenstown Accommodation
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Stay in Queenstown</h1>
          <p className="text-blue-100 text-lg md:text-xl max-w-2xl mx-auto mb-6">
            From luxury apartments with mountain views to budget-friendly studios and adventure campers — we have the perfect base for your Queenstown holiday.
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-sm text-blue-200">
            <span className="flex items-center gap-1.5"><HomeIcon className="w-4 h-4" />Apartments</span>
            <span className="flex items-center gap-1.5"><Tent className="w-4 h-4" />Motorhome</span>
            <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" />Queenstown Area</span>
            <span className="flex items-center gap-1.5"><Car className="w-4 h-4" />Free Parking</span>
          </div>
        </div>
      </section>

      {/* Property listings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-18">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Our Properties</h2>
          <p className="text-gray-500 max-w-xl mx-auto">
            Book direct for the best rates, or use Airbnb for instant confirmation. Both options link to the same properties managed by our local team.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {PROPERTIES.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      </section>

      {/* Why stay with us */}
      <section className="bg-white border-y border-gray-100 py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">Why Book With Us</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Shield, title: "Local Hosts", desc: "We live in Queenstown and personally manage every property." },
              { icon: Car, title: "Free Parking", desc: "All our properties include free on-site parking for guests." },
              { icon: MapPin, title: "Great Locations", desc: "Close to town, ski fields, and Queenstown's best attractions." },
              { icon: Star, title: "5-Star Service", desc: "Responsive communication and a clean, comfortable stay guaranteed." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="text-center">
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <Icon className="w-6 h-6 text-[#1e3a5f]" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3>
                  <p className="text-sm text-gray-500">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
