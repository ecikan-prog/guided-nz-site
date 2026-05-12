import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TravelInStyle from "@/components/TravelInStyle";
import { getVehiclesForProduct } from "@/data/fleet";
import { Button } from "@/components/ui/button";
import SEO from "@/components/SEO";
import {
  MapPin,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Play,
  X,
  ArrowRight,
  Mountain,
  Wind,
  Star,
  Zap,
  Shield,
  Users,
} from "lucide-react";

const SLUG = "the-remarkables-ski-transfer";

const PASSENGER_GROUPS = [
  { label: "1–4 Passengers", min: 1, max: 4 },
  { label: "5–7 Passengers", min: 5, max: 7 },
  { label: "7–12 Passengers", min: 7, max: 12 },
];

const HERO_IMAGE =
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/remarkables1-aerial-view_e5a0d698.jpg";

export default function TheRemarkables() {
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
  const [tripType, setTripType] = useState<"one-way" | "return">("one-way");
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);

  const galleryItems = useMemo<Array<{ type: string; url: string; caption?: string }>>(() => {
    if (!product?.gallery) return [];
    try {
      const raw = JSON.parse(product.gallery);
      return raw.map((url: string) => ({
        url,
        type: url.endsWith(".mp4") ? "video" : "image",
      }));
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

  const prevGallery = () =>
    setGalleryIndex((i) => (i - 1 + galleryItems.length) % galleryItems.length);
  const nextGallery = () =>
    setGalleryIndex((i) => (i + 1) % galleryItems.length);

  const handleBookNow = () => {
    if (!product) return;
    navigate(`/booking/${SLUG}`);
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      <SEO
        title="The Remarkables Ski Transfers from Queenstown | Private Shuttle"
        description="Private ski transfers from Queenstown to The Remarkables ski field. Comfortable, on-time service for groups of 1–12. Book your Remarkables ski shuttle online."
        path="/ski-transfers/the-remarkables"
        keywords="The Remarkables ski transfer, Remarkables shuttle, Queenstown ski transfer, ski transport Queenstown, Remarkables transport, private ski shuttle NZ"
      />
      <Navbar />

      {/* ── HERO ── full-bleed aerial with dramatic dark overlay */}
      <section className="relative h-[80vh] min-h-[520px] flex items-end overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center scale-105"
          style={{ backgroundImage: `url('${HERO_IMAGE}')` }}
        />
        {/* Deep gradient — dark at bottom, lighter at top to show the sky */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f1e] via-[#0a0f1e]/50 to-transparent" />
        {/* Subtle side vignette */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0f1e]/40 via-transparent to-transparent" />

        <div className="relative z-10 w-full px-4 pb-14 max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="bg-amber-500 text-black text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest">
              Ski Transfers
            </span>
            <span className="bg-white/10 text-white text-xs font-medium px-3 py-1 rounded-full backdrop-blur-sm border border-white/20">
              Private · Door-to-Door
            </span>
            <span className="bg-white/10 text-amber-300 text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-sm border border-amber-400/30">
              1,943 m Above Sea Level
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-4 tracking-tight">
            Queenstown to<br />
            <span className="text-amber-400">The Remarkables</span>
          </h1>
          <p className="text-gray-300 text-base md:text-xl max-w-2xl leading-relaxed">
            New Zealand's most dramatic ski field. Sweeping views over Lake Wakatipu, the legendary Curvey Basin, and the famous Ice Bar — all reached in comfort, door to door.
          </p>
          {/* Stats row */}
          <div className="flex flex-wrap gap-6 mt-6">
            {[
              { label: "Altitude", value: "1,943 m" },
              { label: "Drive from Queenstown", value: "~35 min" },
              { label: "Group size", value: "Up to 12" },
              { label: "From", value: "NZD $179" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-amber-400 font-bold text-lg leading-none">{s.value}</p>
                <p className="text-gray-400 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STICKY PRICING BAR ── dark with amber accents */}
      <div className="sticky top-0 z-30 bg-[#0d1425]/95 backdrop-blur-md border-b border-white/10 shadow-xl">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex rounded-lg overflow-hidden border border-white/20">
              <button
                onClick={() => setTripType("one-way")}
                className={`px-4 py-1.5 text-sm font-semibold transition-colors ${
                  tripType === "one-way"
                    ? "bg-amber-500 text-black"
                    : "text-gray-300 hover:bg-white/10"
                }`}
              >
                One Way
              </button>
              <button
                onClick={() => setTripType("return")}
                className={`px-4 py-1.5 text-sm font-semibold transition-colors ${
                  tripType === "return"
                    ? "bg-amber-500 text-black"
                    : "text-gray-300 hover:bg-white/10"
                }`}
              >
                Return
              </button>
            </div>
            <div className="flex gap-2 flex-wrap">
              {PASSENGER_GROUPS.map((g, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedGroup(i)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
                    selectedGroup === i
                      ? "bg-amber-500 text-black border-amber-500 font-semibold"
                      : "border-white/20 text-gray-300 hover:bg-white/10"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            {displayPrice && (
              <span className="text-2xl font-black text-white">
                ${displayPrice}{" "}
                <span className="text-sm font-normal text-amber-400">NZD</span>
              </span>
            )}
            <Button
              onClick={handleBookNow}
              className="bg-amber-500 hover:bg-amber-400 text-black font-bold px-6 shadow-lg shadow-amber-500/20"
            >
              Book Now <ArrowRight className="ml-1 w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div className="max-w-6xl mx-auto px-4 py-14 grid lg:grid-cols-3 gap-12">
        {/* Left: Content */}
        <div className="lg:col-span-2 space-y-12">

          {/* About */}
          <section>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-1 h-8 bg-amber-500 rounded-full" />
              <h2 className="text-2xl font-bold text-white">The Remarkables Experience</h2>
            </div>
            <div className="space-y-4 text-gray-300 leading-relaxed text-base">
              <p>
                Rise above the ordinary. The Remarkables is one of New Zealand's most dramatic ski fields — perched at 1,943 metres above sea level, with sweeping panoramas over Lake Wakatipu and the Queenstown basin that will stop you in your tracks. This is not just a ski field; it is a landscape that demands to be experienced.
              </p>
              <p>
                The access road is steep, winding, and spectacular — 12 kilometres of alpine switchbacks that reward the patient with views of extraordinary scale. Leave the driving entirely to us. Our experienced mountain drivers navigate this road every day of the season, so you can press your face to the window and take it all in, arriving at the base lodge refreshed, unhurried, and ready to ski.
              </p>
              <p>
                Explore the legendary <strong className="text-amber-400">Curvey Basin</strong> — one of New Zealand's most celebrated ski runs — or make memories at the iconic <strong className="text-amber-400">Ice Bar</strong>, perched high above the valley with views that stretch to the horizon. Priced per vehicle, not per person, making it exceptional value for families and groups of all sizes.
              </p>
            </div>
          </section>

          {/* Highlights */}
          {highlights.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-1 h-8 bg-amber-500 rounded-full" />
                <h2 className="text-2xl font-bold text-white">Transfer Highlights</h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {highlights.map((h, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-xl p-4 hover:border-amber-500/40 transition-colors"
                  >
                    <CheckCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-300 text-sm leading-relaxed">{h}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* What's Included */}
          {whatsIncluded.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-1 h-8 bg-amber-500 rounded-full" />
                <h2 className="text-2xl font-bold text-white">What's Included</h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {whatsIncluded.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 rounded-xl p-4"
                  >
                    <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="w-4 h-4 text-amber-400" />
                    </div>
                    <span className="text-gray-200 text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Gallery */}
          {galleryItems.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-1 h-8 bg-amber-500 rounded-full" />
                <h2 className="text-2xl font-bold text-white">Gallery</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {galleryItems.map((item, i) => (
                  <div
                    key={i}
                    className="relative aspect-video rounded-xl overflow-hidden cursor-pointer group bg-slate-800 border border-white/10 hover:border-amber-500/50 transition-all"
                    onClick={() => { setGalleryIndex(i); setGalleryOpen(true); }}
                  >
                    {item.type === "video" ? (
                      <div className="w-full h-full bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-amber-500/90 flex items-center justify-center group-hover:bg-amber-400 transition-colors">
                          <Play className="w-5 h-5 text-black ml-0.5" />
                        </div>
                        <span className="absolute bottom-2 left-2 text-xs text-white/60 font-medium">Video</span>
                      </div>
                    ) : (
                      <>
                        <img
                          src={item.url}
                          alt={item.caption || `Gallery ${i + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
                            <Mountain className="w-4 h-4 text-white" />
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Why Choose — dark card grid with icons */}
          <section className="rounded-2xl overflow-hidden border border-white/10">
            <div className="bg-gradient-to-r from-amber-500/20 to-transparent px-6 py-5 border-b border-white/10">
              <h2 className="text-xl font-bold text-white">Why The Remarkables Demands a Private Transfer</h2>
              <p className="text-gray-400 text-sm mt-1">The access road is not for the faint-hearted. Let us handle it.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-0 divide-y divide-white/5 sm:divide-y-0 sm:divide-x-0">
              {[
                {
                  icon: <Mountain className="w-5 h-5 text-amber-400" />,
                  title: "Alpine Road Specialists",
                  desc: "12 km of steep switchbacks navigated daily by our experienced mountain drivers.",
                },
                {
                  icon: <Wind className="w-5 h-5 text-amber-400" />,
                  title: "All-Weather Capable",
                  desc: "Winter tyres, chains, and the experience to handle whatever the mountain throws at us.",
                },
                {
                  icon: <Star className="w-5 h-5 text-amber-400" />,
                  title: "Iconic Destinations On-Mountain",
                  desc: "Curvey Basin, the Ice Bar, and 360° views over Lake Wakatipu — we get you there.",
                },
                {
                  icon: <Zap className="w-5 h-5 text-amber-400" />,
                  title: "Flexible & On Your Schedule",
                  desc: "Ski until you're done. Message us when you're ready — we'll be there.",
                },
                {
                  icon: <Shield className="w-5 h-5 text-amber-400" />,
                  title: "Full Gear Transport",
                  desc: "Skis, snowboards, boots, bags — all loaded and secured for the journey.",
                },
                {
                  icon: <Users className="w-5 h-5 text-amber-400" />,
                  title: "Outstanding Group Value",
                  desc: "Priced per vehicle, not per person. The more in your group, the better the deal.",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 p-5 bg-white/[0.02] hover:bg-white/[0.05] transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/20 flex items-center justify-center flex-shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">{item.title}</p>
                    <p className="text-gray-400 text-sm mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Location context */}
          <section className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 border border-white/10 rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <MapPin className="w-6 h-6 text-amber-400 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-white font-bold text-lg mb-2">Getting to The Remarkables</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  The Remarkables ski area sits 12 km from Queenstown along a steep mountain access road that climbs over 1,000 metres in elevation. The road is spectacular but demanding — particularly in icy or snowy conditions. Our drivers know every corner, every frost patch, and every passing bay. You focus on the view; we'll handle the road.
                </p>
                <p className="text-gray-400 text-sm leading-relaxed mt-3">
                  Pickup is from your Queenstown hotel or accommodation. Drop-off is at the base lodge, right at the foot of the lifts. Return transfers are flexible — ski at your own pace and message us when you're ready to head back.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* ── RIGHT: PRICING CARD ── */}
        <div className="space-y-5">
          <div className="sticky top-24">
            {/* Pricing card — dark premium */}
            <div className="bg-[#0d1425] border border-amber-500/30 rounded-2xl shadow-2xl shadow-amber-500/5 overflow-hidden">
              {/* Card header */}
              <div className="bg-gradient-to-r from-amber-500/20 to-amber-600/10 px-6 py-4 border-b border-amber-500/20">
                <h3 className="text-lg font-bold text-white">Book Your Transfer</h3>
                <p className="text-amber-400/80 text-xs mt-0.5">Queenstown → The Remarkables</p>
              </div>

              <div className="p-6 space-y-5">
                {/* Trip Type */}
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Trip Type</p>
                  <div className="flex rounded-xl overflow-hidden border border-white/15">
                    <button
                      onClick={() => setTripType("one-way")}
                      className={`flex-1 py-2.5 text-sm font-semibold transition-colors ${
                        tripType === "one-way"
                          ? "bg-amber-500 text-black"
                          : "text-gray-400 hover:bg-white/5"
                      }`}
                    >
                      One Way
                    </button>
                    <button
                      onClick={() => setTripType("return")}
                      className={`flex-1 py-2.5 text-sm font-semibold transition-colors border-l border-white/10 ${
                        tripType === "return"
                          ? "bg-amber-500 text-black"
                          : "text-gray-400 hover:bg-white/5"
                      }`}
                    >
                      Return
                    </button>
                  </div>
                </div>

                {/* Passenger Group */}
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Group Size</p>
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
                          className={`w-full p-3.5 rounded-xl border-2 text-left transition-all ${
                            selectedGroup === i
                              ? "border-amber-500 bg-amber-500/10"
                              : "border-white/10 hover:border-white/20 bg-white/[0.02]"
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <p className={`font-semibold text-sm ${selectedGroup === i ? "text-amber-400" : "text-gray-300"}`}>
                              {g.label}
                            </p>
                            {tier && (
                              <p className={`text-lg font-black ${selectedGroup === i ? "text-amber-400" : "text-white"}`}>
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

                {/* Selected Price Display */}
                {displayPrice && (
                  <div className="bg-gradient-to-br from-amber-500/15 to-amber-600/5 border border-amber-500/30 rounded-xl p-4 text-center">
                    <p className="text-xs text-gray-400 mb-1">
                      {PASSENGER_GROUPS[selectedGroup].label} · {tripType === "one-way" ? "One Way" : "Return"}
                    </p>
                    <p className="text-4xl font-black text-amber-400">
                      ${displayPrice}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">NZD per vehicle</p>
                  </div>
                )}

                <Button
                  onClick={handleBookNow}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-3 text-base rounded-xl shadow-lg shadow-amber-500/20 transition-all hover:shadow-amber-500/30"
                >
                  Book This Transfer <ArrowRight className="ml-2 w-4 h-4" />
                </Button>

                <div className="space-y-2 text-xs text-gray-500">
                  {[
                    "30% deposit option available",
                    "Free cancellation 48+ hours before",
                    "Instant confirmation by email",
                  ].map((t) => (
                    <div key={t} className="flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-amber-500/70 flex-shrink-0" />
                      <span>{t}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-white/10 pt-4">
                  <p className="text-xs text-gray-500 text-center mb-2">Questions? Chat with us</p>
                  <a href="https://wa.me/64277050258" target="_blank" rel="noopener noreferrer">
                    <Button
                      variant="outline"
                      className="w-full border-green-600/50 text-green-400 hover:bg-green-500/10 hover:border-green-500 text-sm bg-transparent"
                    >
                      WhatsApp Us
                    </Button>
                  </a>
                </div>
              </div>
            </div>

            {/* Cancellation Policy */}
            <div className="mt-4 bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
              <h4 className="font-semibold text-amber-400 mb-2 text-sm">Cancellation Policy</h4>
              <ul className="text-xs text-gray-400 space-y-1">
                <li>• Full refund if cancelled 48+ hours before departure</li>
                <li>• 50% refund if cancelled within 24–48 hours</li>
                <li>• No refund within 24 hours or no-show</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* ── GALLERY LIGHTBOX ── */}
      {galleryOpen && galleryItems.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={() => setGalleryOpen(false)}
        >
          <button
            className="absolute top-4 right-4 text-white/70 hover:text-white z-10 bg-white/10 rounded-full p-2 backdrop-blur-sm"
            onClick={() => setGalleryOpen(false)}
          >
            <X className="w-6 h-6" />
          </button>
          <button
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white z-10 bg-white/10 hover:bg-white/20 rounded-full p-3 backdrop-blur-sm transition-colors"
            onClick={(e) => { e.stopPropagation(); prevGallery(); }}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white z-10 bg-white/10 hover:bg-white/20 rounded-full p-3 backdrop-blur-sm transition-colors"
            onClick={(e) => { e.stopPropagation(); nextGallery(); }}
          >
            <ChevronRight className="w-6 h-6" />
          </button>
          <div
            className="max-w-5xl max-h-[88vh] w-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {galleryItems[galleryIndex]?.type === "video" ? (
              <video
                src={galleryItems[galleryIndex].url}
                controls
                autoPlay
                className="max-h-[88vh] max-w-full rounded-xl"
              />
            ) : (
              <img
                src={galleryItems[galleryIndex]?.url}
                alt={galleryItems[galleryIndex]?.caption || "Gallery"}
                className="max-h-[88vh] max-w-full object-contain rounded-xl"
              />
            )}
          </div>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 text-white/70 text-sm">
            {galleryIndex + 1} / {galleryItems.length}
          </div>
        </div>
      )}

      {/* Travel In Style — Vehicle Fleet */}
      <TravelInStyle vehicles={getVehiclesForProduct(1, 12)} accentColor="text-amber-500" bgClass="bg-[#0d1425]" dark />

      <Footer />
    </div>
  );
}
