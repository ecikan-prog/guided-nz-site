import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TravelInStyle from "@/components/TravelInStyle";
import { getVehiclesForProduct } from "@/data/fleet";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import SEO from "@/components/SEO";
import {
  MapPin,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Play,
  X,
  ArrowRight,
  Snowflake,
  Car,
  Clock,
  Users,
  Package,
} from "lucide-react";

const SLUG = "coronet-peak-ski-transfer";

const PASSENGER_GROUPS = [
  { label: "1–4 Passengers", min: 1, max: 4 },
  { label: "4–7 Passengers", min: 4, max: 7 },
  { label: "7–12 Passengers", min: 7, max: 12 },
];

export default function CoronetPeak() {
  const [, navigate] = useLocation();

  // Fetch product and pricing
  const { data: products } = trpc.products.list.useQuery();
  const product = useMemo(
    () => products?.find((p: any) => p.slug === SLUG) || null,
    [products]
  );
  const { data: pricingTiers } = trpc.products.getPricing.useQuery(
    { productId: product?.id || 0 },
    { enabled: !!product }
  );

  // Tier selection state
  const [selectedGroup, setSelectedGroup] = useState(0); // index into PASSENGER_GROUPS
  const [tripType, setTripType] = useState<"one-way" | "return">("one-way");

  // Gallery state
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);

  // Derive gallery items
  const galleryItems = useMemo<Array<{ type: string; url: string; caption?: string }>>(() => {
    if (!product?.gallery) return [];
    try {
      return JSON.parse(product.gallery);
    } catch {
      return [];
    }
  }, [product]);

  // Highlights
  const highlights = useMemo<string[]>(() => {
    if (!product?.highlights) return [];
    try {
      return JSON.parse(product.highlights);
    } catch {
      return [];
    }
  }, [product]);

  // What's included
  const whatsIncluded = useMemo<string[]>(() => {
    if (!product?.whatsIncluded) return [];
    try {
      return JSON.parse(product.whatsIncluded);
    } catch {
      return [];
    }
  }, [product]);

  // Find the matching pricing tier
  const selectedTier = useMemo(() => {
    if (!pricingTiers) return null;
    const group = PASSENGER_GROUPS[selectedGroup];
    const tripLabel = tripType === "one-way" ? "One Way" : "Return";
    return (
      pricingTiers.find(
        (t: any) =>
          t.minPassengers === group.min &&
          t.maxPassengers === group.max &&
          t.label.includes(tripLabel)
      ) || null
    );
  }, [pricingTiers, selectedGroup, tripType]);

  const displayPrice = selectedTier
    ? (selectedTier.priceNzdCents / 100).toLocaleString()
    : null;

  // Gallery navigation
  const prevGallery = () =>
    setGalleryIndex((i) => (i - 1 + galleryItems.length) % galleryItems.length);
  const nextGallery = () =>
    setGalleryIndex((i) => (i + 1) % galleryItems.length);

  const handleBookNow = () => {
    if (!product) return;
    navigate(`/booking/${SLUG}`);
  };

  const skiTransferSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Coronet Peak Ski Transfer from Queenstown",
    description: "Private ski transfers from Queenstown to Coronet Peak ski field. Groups 1–12 passengers. Daily service during ski season.",
    provider: { "@type": "LocalBusiness", name: "Guided NZ Tours & Transfers", url: "https://www.guidednz.com" },
    areaServed: { "@type": "Place", name: "Coronet Peak, Queenstown, New Zealand" },
    url: "https://www.guidednz.com/ski-transfers/coronet-peak",
  };

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title="Coronet Peak Ski Transfers from Queenstown | Private Shuttle"
        description="Private ski transfers from Queenstown to Coronet Peak. Comfortable, on-time service for groups of 1–12. Book your Coronet Peak ski shuttle online."
        path="/ski-transfers/coronet-peak"
        keywords="Coronet Peak ski transfer, Coronet Peak shuttle, Queenstown ski transfer, ski transport Queenstown, Coronet Peak transport, private ski shuttle NZ"
        schema={skiTransferSchema}
      />
      <Navbar />

      {/* Hero */}
      <section className="relative h-[70vh] min-h-[480px] flex items-end overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/coronet-van-landing_58d7b125.jpg')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent" />
        <div className="relative z-10 w-full px-4 pb-12 max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
              Ski Transfers
            </span>
            <span className="bg-white/20 text-white text-xs font-medium px-3 py-1 rounded-full backdrop-blur-sm">
              Private · Door-to-Door
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight mb-3">
            Queenstown to Coronet Peak<br className="hidden md:block" /> Private Ski Transfers
          </h1>
          <p className="text-gray-200 text-base md:text-lg max-w-2xl">
            Skip the mountain driving stress. We'll get you and your gear to the slopes safely, on time, and in comfort.
          </p>
        </div>
      </section>

      {/* Sticky Pricing Bar */}
      <div className="sticky top-0 z-30 bg-[#1e3a5f] text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 flex-wrap">
            {/* Trip type toggle */}
            <div className="flex rounded-lg overflow-hidden border border-white/30">
              <button
                onClick={() => setTripType("one-way")}
                className={`px-4 py-1.5 text-sm font-medium transition-colors ${
                  tripType === "one-way" ? "bg-white text-[#1e3a5f]" : "text-white hover:bg-white/10"
                }`}
              >
                One Way
              </button>
              <button
                onClick={() => setTripType("return")}
                className={`px-4 py-1.5 text-sm font-medium transition-colors ${
                  tripType === "return" ? "bg-white text-[#1e3a5f]" : "text-white hover:bg-white/10"
                }`}
              >
                Return
              </button>
            </div>
            {/* Passenger group selector */}
            <div className="flex gap-2 flex-wrap">
              {PASSENGER_GROUPS.map((g, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedGroup(i)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
                    selectedGroup === i
                      ? "bg-white text-[#1e3a5f] border-white"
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
                ${displayPrice} <span className="text-sm font-normal text-blue-200">NZD</span>
              </span>
            )}
            <Button
              onClick={handleBookNow}
              className="bg-white text-[#1e3a5f] hover:bg-blue-50 font-semibold px-6"
            >
              Book Now <ArrowRight className="ml-1 w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-12 grid lg:grid-cols-3 gap-10">
        {/* Left: Description + Gallery + Details */}
        <div className="lg:col-span-2 space-y-10">
          {/* Description */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">About This Transfer</h2>
            <p className="text-gray-700 leading-relaxed text-base">
              Skip the stress of mountain driving and arrive at Coronet Peak ready to ski. Our private, door-to-door transfers run directly from your Queenstown accommodation to the slopes — with dedicated space for all your skis, boots, and gear.
            </p>
            <p className="text-gray-700 leading-relaxed text-base mt-4">
              Coronet Peak is just 18km from Queenstown, but the winding mountain road can be challenging — especially in icy or snowy conditions. Leave the driving to us. Our experienced drivers navigate the mountain roads daily, so you can relax, enjoy the stunning alpine scenery, and arrive at the base lodge refreshed and ready to make the most of your ski day.
            </p>
            <p className="text-gray-700 leading-relaxed text-base mt-4">
              Priced per vehicle — not per person — making it excellent value for families and groups.
            </p>
          </section>

          {/* Highlights */}
          {highlights.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Highlights</h2>
              <ul className="space-y-3">
                {highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{h}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* What's Included */}
          {whatsIncluded.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">What's Included</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {whatsIncluded.map((item, i) => (
                  <div key={i} className="flex items-start gap-3 bg-blue-50 rounded-lg p-3">
                    <CheckCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-800 text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Gallery */}
          {galleryItems.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Gallery</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {galleryItems.map((item, i) => (
                  <div
                    key={i}
                    className="relative aspect-video rounded-lg overflow-hidden cursor-pointer group bg-slate-200"
                    onClick={() => { setGalleryIndex(i); setGalleryOpen(true); }}
                  >
                    {item.type === "video" ? (
                      <>
                        <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                          <Play className="w-10 h-10 text-white opacity-80" />
                        </div>
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                          <Play className="w-8 h-8 text-white drop-shadow" />
                        </div>
                      </>
                    ) : (
                      <>
                        <img
                          src={item.url}
                          alt={item.caption || `Gallery ${i + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                      </>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Why Choose Us */}
          <section className="bg-slate-50 rounded-2xl p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-5">Why Choose Guided NZ Ski Transfers?</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { icon: <Car className="w-5 h-5 text-blue-600" />, title: "Snow-Ready Vehicles", desc: "Winter tyres and chains — safe in all mountain conditions." },
                { icon: <Snowflake className="w-5 h-5 text-blue-600" />, title: "Local Mountain Experts", desc: "Our drivers navigate these roads every day of the ski season." },
                { icon: <Package className="w-5 h-5 text-blue-600" />, title: "Gear-Friendly", desc: "Dedicated space for skis, boards, boots, and bags." },
                { icon: <Clock className="w-5 h-5 text-blue-600" />, title: "Flexible Return Times", desc: "Ski at your own pace — message us when you're ready to head back." },
                { icon: <Users className="w-5 h-5 text-blue-600" />, title: "Group Value", desc: "Priced per vehicle, not per person — great for families and groups." },
                { icon: <MapPin className="w-5 h-5 text-blue-600" />, title: "Door-to-Door", desc: "Pickup from your hotel or accommodation in Queenstown." },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{item.title}</p>
                    <p className="text-gray-600 text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Pricing Card */}
        <div className="space-y-6">
          <Card className="sticky top-24 border-2 border-[#1e3a5f] shadow-lg">
            <CardContent className="p-6 space-y-5">
              <h3 className="text-xl font-bold text-[#1e3a5f]">Select Your Transfer</h3>

              {/* Trip Type */}
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">Trip Type</p>
                <div className="flex rounded-lg overflow-hidden border border-gray-200">
                  <button
                    onClick={() => setTripType("one-way")}
                    className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
                      tripType === "one-way"
                        ? "bg-[#1e3a5f] text-white"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    One Way
                  </button>
                  <button
                    onClick={() => setTripType("return")}
                    className={`flex-1 py-2.5 text-sm font-medium transition-colors border-l border-gray-200 ${
                      tripType === "return"
                        ? "bg-[#1e3a5f] text-white"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    Return
                  </button>
                </div>
              </div>

              {/* Passenger Group */}
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">Group Size</p>
                <div className="space-y-2">
                  {PASSENGER_GROUPS.map((g, i) => {
                    const tripLabel = tripType === "one-way" ? "One Way" : "Return";
                    const tier = pricingTiers?.find(
                      (t: any) =>
                        t.minPassengers === g.min &&
                        t.maxPassengers === g.max &&
                        t.label.includes(tripLabel)
                    );
                    return (
                      <button
                        key={i}
                        onClick={() => setSelectedGroup(i)}
                        className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                          selectedGroup === i
                            ? "border-[#1e3a5f] bg-blue-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-semibold text-gray-900 text-sm">{g.label}</p>
                          </div>
                          {tier && (
                            <p className="text-lg font-bold text-[#1e3a5f]">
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
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-600 mb-1">
                    {PASSENGER_GROUPS[selectedGroup].label} · {tripType === "one-way" ? "One Way" : "Return"}
                  </p>
                  <p className="text-3xl font-bold text-[#1e3a5f]">${displayPrice} <span className="text-base font-normal text-gray-500">NZD</span></p>
                  <p className="text-xs text-gray-500 mt-1">per vehicle</p>
                </div>
              )}

              <Button
                onClick={handleBookNow}
                className="w-full bg-[#1e3a5f] hover:bg-[#16304f] text-white font-semibold py-3 text-base"
              >
                Book This Transfer <ArrowRight className="ml-2 w-4 h-4" />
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
            {galleryItems[galleryIndex]?.type === "video" ? (
              <video
                src={galleryItems[galleryIndex].url}
                controls
                autoPlay
                className="max-h-[85vh] max-w-full rounded-lg"
              />
            ) : (
              <img
                src={galleryItems[galleryIndex]?.url}
                alt={galleryItems[galleryIndex]?.caption || "Gallery"}
                className="max-h-[85vh] max-w-full object-contain rounded-lg"
              />
            )}
          </div>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/60 text-sm">
            {galleryIndex + 1} / {galleryItems.length}
          </div>
        </div>
      )}

      {/* Travel In Style — Vehicle Fleet */}
      <TravelInStyle vehicles={getVehiclesForProduct(1, 12)} accentColor="text-blue-600" bgClass="bg-white" />

      <Footer />
    </div>
  );
}
