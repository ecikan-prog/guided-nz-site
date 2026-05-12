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
  XCircle,
} from "lucide-react";

const SLUG = "wine-tour-standard";

const PASSENGER_GROUPS = [
  { label: "1–4 Guests", min: 1, max: 4 },
  { label: "5–7 Guests", min: 5, max: 7 },
  { label: "7–11 Guests", min: 7, max: 11 },
];

export default function WineTourStandard() {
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

  // Gallery — wine tour photos are plain URL strings, not objects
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

  // Wine tours have no one-way/return — just a single price per tier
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

  const NOT_INCLUDED = [
    "Wine tastings (pay directly at each cellar door, ~$15–$25 per stop)",
    "Food & lunch (vineyard dining options available at each stop)",
  ];

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <Navbar />

      {/* Hero — warm vineyard panorama */}
      <section className="relative h-[70vh] min-h-[480px] flex items-end overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/wine-tour-card-vineyard-lake_f11519da.jpg')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2d1b0e]/90 via-[#2d1b0e]/40 to-transparent" />
        <div className="relative z-10 w-full px-4 pb-12 max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="bg-[#722f37] text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
              Wine Tour
            </span>
            <span className="bg-[#c9a84c]/30 text-[#f0d78c] text-xs font-medium px-3 py-1 rounded-full backdrop-blur-sm border border-[#c9a84c]/40">
              Standard · 6 Hours
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight mb-3">
            Central Otago Wine Tour<br className="hidden md:block" />
            <span className="text-[#f0d78c]">— Standard</span>
          </h1>
          <p className="text-gray-200 text-base md:text-lg max-w-2xl">
            Three world-class Gibbston Valley wineries. Your own private driver. Six hours of pure Central Otago indulgence.
          </p>
        </div>
      </section>

      {/* Sticky Pricing Bar — burgundy wine colour */}
      <div className="sticky top-0 z-30 bg-[#722f37] text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 text-[#f0d78c]">
              <Wine className="w-4 h-4" />
              <span className="text-sm font-medium">Standard Tour</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              {PASSENGER_GROUPS.map((g, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedGroup(i)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
                    selectedGroup === i
                      ? "bg-white text-[#722f37] border-white"
                      : "border-white/30 text-white hover:bg-white/10"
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
                ${displayPrice} <span className="text-sm font-normal text-[#f0d78c]">NZD</span>
              </span>
            )}
            <Button
              onClick={handleBookNow}
              className="bg-[#c9a84c] text-[#2d1b0e] hover:bg-[#d4b85c] font-semibold px-6"
            >
              Book Now <ArrowRight className="ml-1 w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-12 grid lg:grid-cols-3 gap-10">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-10">
          {/* Description */}
          <section>
            <h2 className="text-2xl font-bold text-[#2d1b0e] mb-4 flex items-center gap-2">
              <Grape className="w-6 h-6 text-[#722f37]" />
              About This Wine Tour
            </h2>
            <p className="text-gray-700 leading-relaxed text-base">
              Central Otago is the world's southernmost wine region — and arguably its most spectacular. Nestled between dramatic mountain ranges and carved by ancient glaciers, the Gibbston Valley sub-region (known locally as the "Valley of the Vines") produces Pinot Noir that rivals the finest in Burgundy. This is your chance to experience it firsthand.
            </p>
            <p className="text-gray-700 leading-relaxed text-base mt-4">
              Your private driver will collect you from your Queenstown accommodation and wind through the stunning Kawarau Gorge — past the famous bungy bridge and along the turquoise Kawarau River — before arriving at the first of three carefully selected wineries: <strong>Ayrburn</strong>, <strong>Mt Rosa</strong>, and <strong>Gibbston Valley</strong>. Each offers a distinct character, from intimate boutique cellars to the region's most iconic wine cave.
            </p>
            <p className="text-gray-700 leading-relaxed text-base mt-4">
              This is a flexible, self-paced tour. Linger at the cellar door that captivates you, explore the vineyard gardens, or simply sit with a glass and take in the mountain views. Your driver works to your schedule — not the other way around.
            </p>
          </section>

          {/* The Wineries */}
          <section>
            <h2 className="text-2xl font-bold text-[#2d1b0e] mb-5">The Wineries</h2>
            <div className="space-y-4">
              {[
                {
                  name: "Ayrburn",
                  desc: "A hidden gem set in beautiful heritage gardens. Ayrburn's intimate cellar door showcases elegant Pinot Noir and aromatic whites, with a relaxed garden setting perfect for lingering.",
                  img: "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/wine-tour-02-garden-patio_395cf61a.jpg",
                },
                {
                  name: "Mt Rosa",
                  desc: "A boutique, family-owned winery producing small-batch wines of exceptional quality. Mt Rosa's modern tasting room offers panoramic views of the surrounding schist mountains.",
                  img: "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/wine-tour-12-mt-rosa_4385b3a4.jpg",
                },
                {
                  name: "Gibbston Valley",
                  desc: "The region's pioneering winery and home to New Zealand's largest wine cave. Tour the atmospheric underground cellar, taste award-winning Pinot Noir, and explore the restaurant and cheesery.",
                  img: "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/wine-tour-03-gibbston-valley_70993e13.jpg",
                },
              ].map((winery, i) => (
                <div key={i} className="flex flex-col sm:flex-row gap-4 bg-white rounded-xl p-4 border border-[#e8ddd0] shadow-sm">
                  <img
                    src={winery.img}
                    alt={winery.name}
                    className="w-full sm:w-40 h-32 object-cover rounded-lg flex-shrink-0"
                    loading="lazy"
                  />
                  <div>
                    <h3 className="text-lg font-bold text-[#722f37] mb-1">{winery.name}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">{winery.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Highlights */}
          {highlights.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-[#2d1b0e] mb-4">Tour Highlights</h2>
              <ul className="space-y-3">
                {highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-[#722f37] flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{h}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* What's Included + Not Included */}
          <section className="grid sm:grid-cols-2 gap-6">
            <div>
              <h2 className="text-xl font-bold text-[#2d1b0e] mb-3">What's Included</h2>
              <div className="space-y-2">
                {whatsIncluded.map((item, i) => (
                  <div key={i} className="flex items-start gap-3 bg-[#f5efe6] rounded-lg p-3">
                    <CheckCircle className="w-4 h-4 text-[#722f37] flex-shrink-0 mt-0.5" />
                    <span className="text-gray-800 text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#2d1b0e] mb-3">Not Included</h2>
              <div className="space-y-2">
                {NOT_INCLUDED.map((item, i) => (
                  <div key={i} className="flex items-start gap-3 bg-red-50 rounded-lg p-3">
                    <XCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700 text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Gallery */}
          {galleryItems.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-[#2d1b0e] mb-4">Gallery</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {galleryItems.map((url, i) => (
                  <div
                    key={i}
                    className="relative aspect-video rounded-lg overflow-hidden cursor-pointer group bg-[#e8ddd0]"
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

          {/* Why Choose Us */}
          <section className="bg-[#f5efe6] rounded-2xl p-6 border border-[#e8ddd0]">
            <h2 className="text-2xl font-bold text-[#2d1b0e] mb-5">Why Choose Guided NZ Wine Tours?</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { icon: <Car className="w-5 h-5 text-[#722f37]" />, title: "Private Vehicle & Driver", desc: "Your own dedicated vehicle — no sharing with strangers, no rigid group schedules." },
                { icon: <Wine className="w-5 h-5 text-[#722f37]" />, title: "Curated Winery Selection", desc: "Three of Gibbston Valley's finest — from boutique cellars to the iconic wine cave." },
                { icon: <Clock className="w-5 h-5 text-[#722f37]" />, title: "Flexible & Unhurried", desc: "Six full hours to explore at your own pace. Linger where you love." },
                { icon: <Users className="w-5 h-5 text-[#722f37]" />, title: "Great Group Value", desc: "Priced per vehicle — split the cost and enjoy together." },
                { icon: <MapPin className="w-5 h-5 text-[#722f37]" />, title: "Door-to-Door Service", desc: "Collected from and returned to your Queenstown accommodation." },
                { icon: <Grape className="w-5 h-5 text-[#722f37]" />, title: "World-Class Wine Region", desc: "Central Otago Pinot Noir — consistently rated among the world's finest." },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#722f37]/10 flex items-center justify-center flex-shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <p className="font-semibold text-[#2d1b0e] text-sm">{item.title}</p>
                    <p className="text-gray-600 text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Pricing Card */}
        <div className="space-y-6">
          <Card className="sticky top-24 border-2 border-[#722f37] shadow-lg bg-white">
            <CardContent className="p-6 space-y-5">
              <h3 className="text-xl font-bold text-[#722f37]">Select Your Group Size</h3>

              {/* Passenger Group */}
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">Number of Guests</p>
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
                            ? "border-[#722f37] bg-[#f5efe6]"
                            : "border-gray-200 hover:border-[#c9a84c]"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <p className="font-semibold text-gray-900 text-sm">{g.label}</p>
                          {tier && (
                            <p className="text-lg font-bold text-[#722f37]">
                              ${(tier.priceNzdCents / 100).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-gray-500 text-center mt-2">NZD per vehicle — not per person</p>
              </div>

              {/* Selected Price */}
              {displayPrice && (
                <div className="bg-[#f5efe6] rounded-lg p-4 text-center border border-[#e8ddd0]">
                  <p className="text-sm text-gray-600 mb-1">
                    {PASSENGER_GROUPS[selectedGroup].label} · 6 Hour Tour
                  </p>
                  <p className="text-3xl font-bold text-[#722f37]">${displayPrice} <span className="text-base font-normal text-gray-500">NZD</span></p>
                  <p className="text-xs text-gray-500 mt-1">per vehicle</p>
                </div>
              )}

              <Button
                onClick={handleBookNow}
                className="w-full bg-[#722f37] hover:bg-[#5c252d] text-white font-semibold py-3 text-base"
              >
                Book This Tour <ArrowRight className="ml-2 w-4 h-4" />
              </Button>

              <div className="space-y-2 text-xs text-gray-500">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                  <span>30% deposit option available</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                  <span>Free cancellation 48+ hours before</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                  <span>Instant confirmation by email</span>
                </div>
              </div>

              {/* Upgrade CTA */}
              <div className="border-t pt-4">
                <div className="bg-gradient-to-r from-[#722f37] to-[#8b3a44] rounded-lg p-3 text-center">
                  <p className="text-[#f0d78c] text-xs font-medium mb-1">Want tastings included?</p>
                  <button
                    onClick={() => navigate("/wine-tours/premium")}
                    className="text-white text-sm font-semibold hover:underline"
                  >
                    Upgrade to Premium Tour →
                  </button>
                </div>
              </div>

              {/* WhatsApp CTA */}
              <div className="border-t pt-4">
                <p className="text-xs text-gray-500 text-center mb-2">Questions? Chat with us</p>
                <a href="https://wa.me/64226974864" target="_blank" rel="noopener noreferrer">
                  <Button
                    variant="outline"
                    className="w-full border-green-600 text-green-700 hover:bg-green-50 text-sm"
                  >
                    WhatsApp Us
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>

          {/* Cancellation Policy */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <h4 className="font-semibold text-amber-800 mb-2 text-sm">Cancellation Policy</h4>
            <ul className="text-xs text-amber-700 space-y-1">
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
      <TravelInStyle vehicles={getVehiclesForProduct(1, 12)} accentColor="text-[#722F37]" bgClass="bg-[#f9f5f0]" />

      <Footer />
    </div>
  );
}
