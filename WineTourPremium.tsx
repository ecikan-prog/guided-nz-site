import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TravelInStyle from "@/components/TravelInStyle";
import { getVehiclesForProduct } from "@/data/fleet";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  MapPin,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  X,
  ArrowRight,
  Wine,
  Car,
  Clock,
  Users,
  Grape,
  Star,
  Sparkles,
  Droplets,
} from "lucide-react";

const SLUG = "wine-tour-premium";

const PASSENGER_GROUPS = [
  { label: "1–4 Guests", min: 1, max: 4 },
  { label: "5–7 Guests", min: 5, max: 7 },
  { label: "7–11 Guests", min: 7, max: 11 },
];

export default function WineTourPremium() {
  const [, navigate] = useLocation();

  const { data: products } = trpc.products.list.useQuery();
  const product = useMemo(
    () => products?.find((p: any) => p.slug === SLUG) || null,
    [products]
  );
  const { data: pricingTiers } = trpc.products.getPricing.useQuery(
    { productId: product?.id || 0 },
    { enabled: !!product }
  );

  const [selectedGroup, setSelectedGroup] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);

  const galleryItems = useMemo<string[]>(() => {
    if (!product?.gallery) return [];
    try {
      const parsed = JSON.parse(product.gallery);
      return parsed.map((item: any) => (typeof item === "string" ? item : item.url));
    } catch {
      return [];
    }
  }, [product]);

  const highlights = useMemo<string[]>(() => {
    if (!product?.highlights) return [];
    try { return JSON.parse(product.highlights); } catch { return []; }
  }, [product]);

  const whatsIncluded = useMemo<string[]>(() => {
    if (!product?.whatsIncluded) return [];
    try { return JSON.parse(product.whatsIncluded); } catch { return []; }
  }, [product]);

  const selectedTier = useMemo(() => {
    if (!pricingTiers) return null;
    const group = PASSENGER_GROUPS[selectedGroup];
    return (
      pricingTiers.find(
        (t: any) => t.minPassengers === group.min && t.maxPassengers === group.max
      ) || null
    );
  }, [pricingTiers, selectedGroup]);

  const displayPrice = selectedTier
    ? (selectedTier.priceNzdCents / 100).toLocaleString()
    : null;

  const prevGallery = () =>
    setGalleryIndex((i) => (i - 1 + galleryItems.length) % galleryItems.length);
  const nextGallery = () =>
    setGalleryIndex((i) => (i + 1) % galleryItems.length);

  const handleBookNow = () => {
    if (!product) return;
    navigate(`/booking/${SLUG}`);
  };

  return (
    <div className="min-h-screen bg-[#1a1118]">
      <Navbar />

      {/* Hero — dramatic dark premium feel */}
      <section className="relative h-[75vh] min-h-[520px] flex items-end overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/wine-tour-08-outdoor-dining_c9a71586.jpg')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a1118] via-[#1a1118]/60 to-[#1a1118]/20" />
        <div className="relative z-10 w-full px-4 pb-14 max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="bg-gradient-to-r from-[#c9a84c] to-[#e0c36a] text-[#2d1b0e] text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest">
              Premium
            </span>
            <span className="bg-white/10 text-white/90 text-xs font-medium px-3 py-1 rounded-full backdrop-blur-sm border border-white/20">
              All Tastings Included · 6 Hours
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight mb-3">
            Central Otago Wine Tour<br className="hidden md:block" />
            <span className="bg-gradient-to-r from-[#c9a84c] to-[#e0c36a] bg-clip-text text-transparent">— Premium Experience</span>
          </h1>
          <p className="text-gray-300 text-base md:text-lg max-w-2xl">
            Every tasting included. Pre-booked cellar doors. Priority service. This is Central Otago wine touring at its finest.
          </p>
        </div>
      </section>

      {/* Sticky Pricing Bar — dark premium with gold accents */}
      <div className="sticky top-0 z-30 bg-gradient-to-r from-[#2d1b0e] to-[#3a2415] text-white shadow-lg border-b border-[#c9a84c]/30">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 text-[#c9a84c]">
              <Star className="w-4 h-4 fill-[#c9a84c]" />
              <span className="text-sm font-semibold tracking-wide">Premium Tour</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              {PASSENGER_GROUPS.map((g, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedGroup(i)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
                    selectedGroup === i
                      ? "bg-[#c9a84c] text-[#2d1b0e] border-[#c9a84c]"
                      : "border-[#c9a84c]/30 text-white hover:bg-white/10"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            {displayPrice && (
              <span className="text-2xl font-bold">
                ${displayPrice} <span className="text-sm font-normal text-[#c9a84c]">NZD</span>
              </span>
            )}
            <Button
              onClick={handleBookNow}
              className="bg-[#c9a84c] text-[#2d1b0e] hover:bg-[#d4b85c] font-bold px-6"
            >
              Book Now <ArrowRight className="ml-1 w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content — dark theme */}
      <div className="max-w-6xl mx-auto px-4 py-12 grid lg:grid-cols-3 gap-10">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-10">
          {/* Premium Badge Banner */}
          <div className="bg-gradient-to-r from-[#c9a84c]/20 to-[#c9a84c]/5 border border-[#c9a84c]/30 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-3">
              <Sparkles className="w-6 h-6 text-[#c9a84c]" />
              <h2 className="text-xl font-bold text-[#c9a84c]">The Premium Difference</h2>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">
              Unlike our Standard tour, the Premium experience includes <strong className="text-white">all wine tastings at every winery</strong> — no reaching for your wallet at the cellar door. We pre-book your cellar door experiences so you skip the queues and enjoy <strong className="text-white">priority service</strong> at every stop. Complimentary bottled water is provided throughout, and we can arrange an <strong className="text-white">optional reserved lunch</strong> at a vineyard restaurant.
            </p>
          </div>

          {/* Description */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Wine className="w-6 h-6 text-[#c9a84c]" />
              The Ultimate Wine Experience
            </h2>
            <p className="text-gray-300 leading-relaxed text-base">
              Central Otago is the world's southernmost wine region — a place where extreme altitude, schist soils, and dramatic continental climate conspire to produce Pinot Noir of extraordinary depth and elegance. The Gibbston Valley sub-region, known as the "Valley of the Vines," is the crown jewel of this remarkable landscape.
            </p>
            <p className="text-gray-300 leading-relaxed text-base mt-4">
              Your Premium tour begins with a private collection from your Queenstown accommodation. As your driver winds through the spectacular Kawarau Gorge — past the historic bungy bridge and along the turquoise river — you'll feel the anticipation build. At each of three handpicked premium wineries, you'll be greeted with pre-arranged cellar door experiences: no queuing, no fuss, just world-class wine and attentive service.
            </p>
            <p className="text-gray-300 leading-relaxed text-base mt-4">
              Between tastings, relax in vineyard gardens with mountain views, explore underground wine caves, or simply sit with a glass of award-winning Pinot Noir and watch the light play across the schist rock faces. This is wine touring as it should be — unhurried, indulgent, and utterly memorable.
            </p>
          </section>

          {/* What's Included — premium grid */}
          {whatsIncluded.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-white mb-5">Everything's Included</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {whatsIncluded.map((item, i) => (
                  <div key={i} className="flex items-start gap-3 bg-[#2a1f25] rounded-lg p-4 border border-[#c9a84c]/20">
                    <CheckCircle className="w-5 h-5 text-[#c9a84c] flex-shrink-0 mt-0.5" />
                    <span className="text-gray-200 text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Highlights */}
          {highlights.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">Premium Highlights</h2>
              <ul className="space-y-3">
                {highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Star className="w-5 h-5 text-[#c9a84c] flex-shrink-0 mt-0.5 fill-[#c9a84c]" />
                    <span className="text-gray-300">{h}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Gallery */}
          {galleryItems.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">Gallery</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {galleryItems.map((url, i) => (
                  <div
                    key={i}
                    className="relative aspect-video rounded-lg overflow-hidden cursor-pointer group bg-[#2a1f25]"
                    onClick={() => { setGalleryIndex(i); setGalleryOpen(true); }}
                  >
                    <img
                      src={url}
                      alt={`Wine tour gallery ${i + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Why Premium */}
          <section className="bg-[#2a1f25] rounded-2xl p-6 border border-[#c9a84c]/20">
            <h2 className="text-2xl font-bold text-white mb-5">The Premium Experience</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { icon: <Wine className="w-5 h-5 text-[#c9a84c]" />, title: "All Tastings Included", desc: "Every wine tasting at every winery — no extra costs at the cellar door." },
                { icon: <Star className="w-5 h-5 text-[#c9a84c] fill-[#c9a84c]" />, title: "Priority Service", desc: "Pre-booked cellar door experiences — skip the queues, enjoy VIP treatment." },
                { icon: <Droplets className="w-5 h-5 text-[#c9a84c]" />, title: "Complimentary Water", desc: "Bottled water provided throughout your tour to stay refreshed." },
                { icon: <Grape className="w-5 h-5 text-[#c9a84c]" />, title: "Premium Winery Selection", desc: "Handpicked wineries chosen for exceptional quality and exclusive experiences." },
                { icon: <Car className="w-5 h-5 text-[#c9a84c]" />, title: "Private Luxury Vehicle", desc: "Your own dedicated vehicle and driver — complete privacy and comfort." },
                { icon: <MapPin className="w-5 h-5 text-[#c9a84c]" />, title: "Door-to-Door Service", desc: "Collected from and returned to your Queenstown accommodation." },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#c9a84c]/10 flex items-center justify-center flex-shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">{item.title}</p>
                    <p className="text-gray-400 text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Premium Pricing Card */}
        <div className="space-y-6">
          <Card className="sticky top-24 border-2 border-[#c9a84c] shadow-xl bg-[#2a1f25]">
            <CardContent className="p-6 space-y-5">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-[#c9a84c] fill-[#c9a84c]" />
                <h3 className="text-xl font-bold text-[#c9a84c]">Premium Tour Pricing</h3>
              </div>

              {/* Passenger Group */}
              <div>
                <p className="text-sm font-semibold text-gray-300 mb-2">Number of Guests</p>
                <div className="space-y-2">
                  {PASSENGER_GROUPS.map((g, i) => {
                    const tier = pricingTiers?.find(
                      (t: any) => t.minPassengers === g.min && t.maxPassengers === g.max
                    );
                    return (
                      <button
                        key={i}
                        onClick={() => setSelectedGroup(i)}
                        className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                          selectedGroup === i
                            ? "border-[#c9a84c] bg-[#c9a84c]/10"
                            : "border-gray-600 hover:border-[#c9a84c]/50"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <p className="font-semibold text-white text-sm">{g.label}</p>
                          {tier && (
                            <p className="text-lg font-bold text-[#c9a84c]">
                              ${(tier.priceNzdCents / 100).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-gray-500 text-center mt-2">NZD per vehicle — all tastings included</p>
              </div>

              {/* Selected Price */}
              {displayPrice && (
                <div className="bg-[#c9a84c]/10 rounded-lg p-4 text-center border border-[#c9a84c]/30">
                  <p className="text-sm text-gray-400 mb-1">
                    {PASSENGER_GROUPS[selectedGroup].label} · Premium 6hr Tour
                  </p>
                  <p className="text-3xl font-bold text-[#c9a84c]">${displayPrice} <span className="text-base font-normal text-gray-400">NZD</span></p>
                  <p className="text-xs text-gray-500 mt-1">per vehicle · all tastings included</p>
                </div>
              )}

              <Button
                onClick={handleBookNow}
                className="w-full bg-gradient-to-r from-[#c9a84c] to-[#d4b85c] hover:from-[#d4b85c] hover:to-[#e0c36a] text-[#2d1b0e] font-bold py-3 text-base"
              >
                Book Premium Tour <ArrowRight className="ml-2 w-4 h-4" />
              </Button>

              <div className="space-y-2 text-xs text-gray-400">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-[#c9a84c] flex-shrink-0" />
                  <span>All wine tastings included in price</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-[#c9a84c] flex-shrink-0" />
                  <span>30% deposit option available</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-[#c9a84c] flex-shrink-0" />
                  <span>Free cancellation 48+ hours before</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-[#c9a84c] flex-shrink-0" />
                  <span>Instant confirmation by email</span>
                </div>
              </div>

              {/* WhatsApp CTA */}
              <div className="border-t border-gray-700 pt-4">
                <p className="text-xs text-gray-500 text-center mb-2">Questions? Chat with us</p>
                <a href="https://wa.me/64226974864" target="_blank" rel="noopener noreferrer">
                  <Button
                    variant="outline"
                    className="w-full border-green-600 text-green-500 hover:bg-green-900/20 text-sm"
                  >
                    WhatsApp Us
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>

          {/* Cancellation Policy */}
          <div className="bg-[#2a1f25] border border-[#c9a84c]/20 rounded-xl p-4">
            <h4 className="font-semibold text-[#c9a84c] mb-2 text-sm">Cancellation Policy</h4>
            <ul className="text-xs text-gray-400 space-y-1">
              <li>• Full refund if cancelled 48+ hours before departure</li>
              <li>• 50% refund if cancelled within 24–48 hours</li>
              <li>• No refund within 24 hours or no-show</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Gallery Lightbox */}
      {galleryOpen && galleryItems.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setGalleryOpen(false)}
        >
          <button
            className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
            onClick={() => setGalleryOpen(false)}
          >
            <X className="w-8 h-8" />
          </button>
          <button
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:text-gray-300 z-10 bg-black/40 rounded-full p-2"
            onClick={(e) => { e.stopPropagation(); prevGallery(); }}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:text-gray-300 z-10 bg-black/40 rounded-full p-2"
            onClick={(e) => { e.stopPropagation(); nextGallery(); }}
          >
            <ChevronRight className="w-6 h-6" />
          </button>
          <div
            className="max-w-4xl max-h-[85vh] w-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={galleryItems[galleryIndex]}
              alt={`Gallery ${galleryIndex + 1}`}
              className="max-h-[85vh] max-w-full object-contain rounded-lg"
            />
          </div>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/60 text-sm">
            {galleryIndex + 1} / {galleryItems.length}
          </div>
        </div>
      )}

      {/* Travel In Style — Vehicle Fleet */}
      <TravelInStyle vehicles={getVehiclesForProduct(1, 12)} accentColor="text-[#c9a84c]" bgClass="bg-[#1a1a2e]" dark />

      <Footer />
    </div>
  );
}
