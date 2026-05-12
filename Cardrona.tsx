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
  Snowflake,
  Sun,
  Heart,
  Shield,
  Users,
  Camera,
} from "lucide-react";

const SLUG = "cardrona-ski-transfer";

const PASSENGER_GROUPS = [
  { label: "1–4 Passengers", min: 1, max: 4 },
  { label: "5–7 Passengers", min: 5, max: 7 },
  { label: "7–12 Passengers", min: 7, max: 12 },
];

// Use the first gallery photo as hero
const HERO_IMAGE =
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/photo_AQADpg1rG3wygEZ-_4fb3a7a8.jpg";

export default function Cardrona() {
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

  const galleryItems = useMemo<Array<{ type: string; url: string }>>(() => {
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
    <div className="min-h-screen bg-[#f7f3ee]">
      <SEO
        title="Cardrona Alpine Resort Ski Transfers from Queenstown | Private Shuttle"
        description="Private ski transfers from Queenstown to Cardrona Alpine Resort. Comfortable, on-time service for groups of 1–12. Book your Cardrona ski shuttle online."
        path="/ski-transfers/cardrona"
        keywords="Cardrona ski transfer, Cardrona shuttle, Queenstown to Cardrona, ski transport Queenstown, Cardrona Alpine Resort transport, private ski shuttle NZ"
      />
      <Navbar />

      {/* ── HERO ── warm, expansive mountain panorama */}
      <section className="relative h-[80vh] min-h-[520px] flex items-end overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center scale-105"
          style={{ backgroundImage: `url('${HERO_IMAGE}')` }}
        />
        {/* Warm gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a1510] via-[#1a1510]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a1510]/50 via-transparent to-transparent" />

        <div className="relative z-10 w-full px-4 pb-14 max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest">
              Ski Transfers
            </span>
            <span className="bg-white/10 text-white text-xs font-medium px-3 py-1 rounded-full backdrop-blur-sm border border-white/20">
              Private · Door-to-Door
            </span>
            <span className="bg-white/10 text-emerald-300 text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-sm border border-emerald-400/30">
              NZ's Highest Resort · 1,860 m
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-4 tracking-tight">
            Queenstown to<br />
            <span className="text-emerald-400">Cardrona Alpine Resort</span>
          </h1>
          <p className="text-gray-200 text-base md:text-xl max-w-2xl leading-relaxed">
            New Zealand's highest ski resort — world-class terrain parks, family-friendly slopes, and legendary snow tubing. Reached via the spectacular Crown Range, the highest sealed road in the country.
          </p>
          {/* Stats row */}
          <div className="flex flex-wrap gap-6 mt-6">
            {[
              { label: "Altitude", value: "1,860 m" },
              { label: "Drive via Crown Range", value: "~55 min" },
              { label: "Group size", value: "Up to 12" },
              { label: "From", value: "NZD $249" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-emerald-400 font-bold text-lg leading-none">{s.value}</p>
                <p className="text-gray-400 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STICKY PRICING BAR ── warm earthy with emerald accents */}
      <div className="sticky top-0 z-30 bg-[#1a1510]/95 backdrop-blur-md border-b border-emerald-500/20 shadow-xl">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex rounded-lg overflow-hidden border border-white/20">
              <button
                onClick={() => setTripType("one-way")}
                className={`px-4 py-1.5 text-sm font-semibold transition-colors ${
                  tripType === "one-way"
                    ? "bg-emerald-500 text-white"
                    : "text-gray-300 hover:bg-white/10"
                }`}
              >
                One Way
              </button>
              <button
                onClick={() => setTripType("return")}
                className={`px-4 py-1.5 text-sm font-semibold transition-colors ${
                  tripType === "return"
                    ? "bg-emerald-500 text-white"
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
                      ? "bg-emerald-500 text-white border-emerald-500 font-semibold"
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
                <span className="text-sm font-normal text-emerald-400">NZD</span>
              </span>
            )}
            <Button
              onClick={handleBookNow}
              className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold px-6 shadow-lg shadow-emerald-500/20"
            >
              Book Now <ArrowRight className="ml-1 w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT ── warm cream background */}
      <div className="max-w-6xl mx-auto px-4 py-14 grid lg:grid-cols-3 gap-12">
        {/* Left: Content */}
        <div className="lg:col-span-2 space-y-12">

          {/* About */}
          <section>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-1.5 h-8 bg-emerald-500 rounded-full" />
              <h2 className="text-2xl font-bold text-gray-900">The Cardrona Experience</h2>
            </div>
            <div className="space-y-4 text-gray-700 leading-relaxed text-base">
              <p>
                Cardrona Alpine Resort is not just a ski field — it is a mountain playground. Sitting at 1,860 metres above sea level, it is New Zealand's highest ski resort, and the journey to reach it is half the adventure. Our private transfers take you from Queenstown over the <strong className="text-emerald-700">Crown Range</strong> — the highest sealed road in the country — with views that will have you reaching for your camera before you even arrive.
              </p>
              <p>
                On the mountain, Cardrona delivers something for everyone. Beginners and families will love the gentle, wide-open slopes and the dedicated kids' zones that make learning to ski a joy rather than an ordeal. Experienced riders head straight for the <strong className="text-emerald-700">world-class terrain parks</strong> — consistently voted among the best in the Southern Hemisphere — where rails, jumps, and half-pipes are meticulously maintained all season long.
              </p>
              <p>
                Then there is the snow tubing — pure, unfiltered fun that has nothing to do with skiing and everything to do with laughter. And on the drive up, keep your eyes peeled for the legendary <strong className="text-emerald-700">Cardrona Bra Fence</strong> — one of New Zealand's quirkiest roadside landmarks, festooned with thousands of bras left by passing travellers over the decades. Priced per vehicle, not per person.
              </p>
            </div>
          </section>

          {/* Highlights */}
          {highlights.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-1.5 h-8 bg-emerald-500 rounded-full" />
                <h2 className="text-2xl font-bold text-gray-900">Transfer Highlights</h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {highlights.map((h, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                    </div>
                    <span className="text-gray-700 text-sm leading-relaxed">{h}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* What's Included */}
          {whatsIncluded.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-1.5 h-8 bg-emerald-500 rounded-full" />
                <h2 className="text-2xl font-bold text-gray-900">What's Included</h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {whatsIncluded.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4"
                  >
                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                    </div>
                    <span className="text-gray-800 text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Gallery */}
          {galleryItems.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-1.5 h-8 bg-emerald-500 rounded-full" />
                <h2 className="text-2xl font-bold text-gray-900">Gallery</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {galleryItems.map((item, i) => (
                  <div
                    key={i}
                    className="relative aspect-video rounded-xl overflow-hidden cursor-pointer group bg-gray-200 border border-gray-200 hover:border-emerald-400 transition-all shadow-sm hover:shadow-lg"
                    onClick={() => { setGalleryIndex(i); setGalleryOpen(true); }}
                  >
                    {item.type === "video" ? (
                      <div className="w-full h-full bg-gradient-to-br from-gray-600 to-gray-800 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-emerald-500/90 flex items-center justify-center group-hover:bg-emerald-400 transition-colors">
                          <Play className="w-5 h-5 text-white ml-0.5" />
                        </div>
                        <span className="absolute bottom-2 left-2 text-xs text-white/60 font-medium">Video</span>
                      </div>
                    ) : (
                      <>
                        <img
                          src={item.url}
                          alt={`Cardrona gallery ${i + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
                            <Camera className="w-4 h-4 text-white" />
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Why Choose — warm card grid with icons */}
          <section className="rounded-2xl overflow-hidden border border-gray-200 bg-white shadow-sm">
            <div className="bg-gradient-to-r from-emerald-500/10 to-transparent px-6 py-5 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Why Cardrona Deserves a Private Transfer</h2>
              <p className="text-gray-500 text-sm mt-1">The Crown Range is spectacular — but it's a serious mountain road. Let us drive.</p>
            </div>
            <div className="grid sm:grid-cols-2">
              {[
                {
                  icon: <Mountain className="w-5 h-5 text-emerald-600" />,
                  title: "Crown Range Specialists",
                  desc: "New Zealand's highest sealed road — steep switchbacks and alpine scenery navigated daily by our experienced drivers.",
                },
                {
                  icon: <Snowflake className="w-5 h-5 text-emerald-600" />,
                  title: "NZ's Highest Ski Resort",
                  desc: "At 1,860 m, Cardrona receives some of the best snowfall in the country. We get you there safely, every time.",
                },
                {
                  icon: <Sun className="w-5 h-5 text-emerald-600" />,
                  title: "Family-Friendly Paradise",
                  desc: "Beginner slopes, kids' zones, and snow tubing — the whole family arrives relaxed and ready to play.",
                },
                {
                  icon: <Heart className="w-5 h-5 text-emerald-600" />,
                  title: "Terrain Park Heaven",
                  desc: "World-class parks for riders of all levels. Rails, jumps, and half-pipes maintained to international standards.",
                },
                {
                  icon: <Shield className="w-5 h-5 text-emerald-600" />,
                  title: "All-Weather Equipped",
                  desc: "Winter tyres, chains, and the confidence to handle whatever the Crown Range throws at us.",
                },
                {
                  icon: <Users className="w-5 h-5 text-emerald-600" />,
                  title: "Outstanding Group Value",
                  desc: "Priced per vehicle, not per person. The more in your group, the better the deal.",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 p-5 hover:bg-emerald-50/50 transition-colors border-b border-r border-gray-100 last:border-b-0"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center flex-shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{item.title}</p>
                    <p className="text-gray-500 text-sm mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Location context */}
          <section className="bg-gradient-to-br from-emerald-50 to-white border border-emerald-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <MapPin className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-gray-900 font-bold text-lg mb-2">Getting to Cardrona</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Cardrona Alpine Resort is approximately 55 minutes from Queenstown via the Crown Range Road — New Zealand's highest sealed highway, climbing to 1,076 metres at its summit. The road is breathtaking but demanding, with steep gradients, tight switchbacks, and frequent winter conditions. Our drivers know every corner, every frost patch, and every photo stop along the way.
                </p>
                <p className="text-gray-600 text-sm leading-relaxed mt-3">
                  On the way, you'll pass the famous <strong className="text-emerald-700">Cardrona Bra Fence</strong> — a quirky Kiwi landmark that's been collecting bras from passing travellers since the 1990s. Pickup is from your Queenstown accommodation. Drop-off is at the Cardrona base building, right at the foot of the lifts. Return transfers are flexible — ski at your own pace and message us when you're ready to head back.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* ── RIGHT: PRICING CARD ── warm earthy with emerald */}
        <div className="space-y-5">
          <div className="sticky top-24">
            {/* Pricing card */}
            <div className="bg-white border-2 border-emerald-500/30 rounded-2xl shadow-xl overflow-hidden">
              {/* Card header */}
              <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-4">
                <h3 className="text-lg font-bold text-white">Book Your Transfer</h3>
                <p className="text-emerald-100 text-xs mt-0.5">Queenstown → Cardrona Alpine Resort</p>
              </div>

              <div className="p-6 space-y-5">
                {/* Trip Type */}
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2">Trip Type</p>
                  <div className="flex rounded-xl overflow-hidden border border-gray-200">
                    <button
                      onClick={() => setTripType("one-way")}
                      className={`flex-1 py-2.5 text-sm font-semibold transition-colors ${
                        tripType === "one-way"
                          ? "bg-emerald-500 text-white"
                          : "text-gray-500 hover:bg-gray-50"
                      }`}
                    >
                      One Way
                    </button>
                    <button
                      onClick={() => setTripType("return")}
                      className={`flex-1 py-2.5 text-sm font-semibold transition-colors border-l border-gray-200 ${
                        tripType === "return"
                          ? "bg-emerald-500 text-white"
                          : "text-gray-500 hover:bg-gray-50"
                      }`}
                    >
                      Return
                    </button>
                  </div>
                </div>

                {/* Passenger Group */}
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2">Group Size</p>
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
                              ? "border-emerald-500 bg-emerald-50"
                              : "border-gray-200 hover:border-gray-300 bg-white"
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <p className={`font-semibold text-sm ${selectedGroup === i ? "text-emerald-700" : "text-gray-700"}`}>
                              {g.label}
                            </p>
                            {tier && (
                              <p className={`text-lg font-black ${selectedGroup === i ? "text-emerald-600" : "text-gray-900"}`}>
                                ${(tier.priceNzdCents / 100).toLocaleString()}
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-gray-400 text-center mt-2">NZD per vehicle — not per person</p>
                </div>

                {/* Selected Price Display */}
                {displayPrice && (
                  <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-200 rounded-xl p-4 text-center">
                    <p className="text-xs text-gray-500 mb-1">
                      {PASSENGER_GROUPS[selectedGroup].label} · {tripType === "one-way" ? "One Way" : "Return"}
                    </p>
                    <p className="text-4xl font-black text-emerald-600">
                      ${displayPrice}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">NZD per vehicle</p>
                  </div>
                )}

                <Button
                  onClick={handleBookNow}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-3 text-base rounded-xl shadow-lg shadow-emerald-500/20 transition-all hover:shadow-emerald-500/30"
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
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500/70 flex-shrink-0" />
                      <span>{t}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <p className="text-xs text-gray-400 text-center mb-2">Questions? Chat with us</p>
                  <a href="https://wa.me/64277050258" target="_blank" rel="noopener noreferrer">
                    <Button
                      variant="outline"
                      className="w-full border-green-500/50 text-green-600 hover:bg-green-50 hover:border-green-500 text-sm bg-transparent"
                    >
                      WhatsApp Us
                    </Button>
                  </a>
                </div>
              </div>
            </div>

            {/* Cancellation Policy */}
            <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <h4 className="font-semibold text-emerald-700 mb-2 text-sm">Cancellation Policy</h4>
              <ul className="text-xs text-gray-500 space-y-1">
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
                alt={`Cardrona gallery ${galleryIndex + 1}`}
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
      <TravelInStyle vehicles={getVehiclesForProduct(1, 12)} accentColor="text-emerald-600" bgClass="bg-[#f7f3ee]" />

      <Footer />
    </div>
  );
}
