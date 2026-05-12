import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Users, Shield, Car, ArrowRight, Star, CheckCircle, Snowflake, Wine } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

export default function Home() {
  const [, navigate] = useLocation();
  const { data: tours, isLoading } = trpc.tours.list.useQuery(undefined, {
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const testimonials = [
    {
      name: "Sarah Johnson",
      text: "We had the entire vehicle to ourselves — no rushing, no waiting for other groups. Our driver knew every hidden viewpoint along the way to Milford Sound. Truly a private experience.",
      rating: 5,
    },
    {
      name: "Michael Chen",
      text: "Booked a private transfer from Queenstown Airport and a full-day Mount Cook tour. Both were on time, comfortable, and our driver was incredibly knowledgeable. Will book again.",
      rating: 5,
    },
    {
      name: "Emma Williams",
      text: "Travelling with three kids, we needed flexibility. Our private guide adjusted the schedule to suit us perfectly. The vehicle was spacious and clean. Highly recommend for families.",
      rating: 5,
    },
    {
      name: "James Smith",
      text: "Smooth airport pickup, right on time. The driver helped with all our luggage and gave us great restaurant recommendations. Professional service from start to finish.",
      rating: 5,
    },
    {
      name: "Lisa Anderson",
      text: "The Wanaka and Cromwell private tour was perfectly paced. Just our group, a great vehicle, and a local guide who knew every back road. Worth every dollar.",
      rating: 5,
    },
  ];

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "TouristInformationCenter",
    name: "Guided NZ Tours & Transfers",
    description: "Premium private tours and transfers in Queenstown, New Zealand.",
    url: "https://www.guidednz.com",
    telephone: "+64-27-705-0258",
    email: "Hello@guidednz.com",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Queenstown",
      addressRegion: "Otago",
      addressCountry: "NZ",
    },
    geo: { "@type": "GeoCoordinates", latitude: -45.0312, longitude: 168.6626 },
    openingHours: "Mo-Su 06:00-22:00",
    priceRange: "$$",
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title="Private Tours & Transfers in Queenstown, New Zealand"
        description="Explore New Zealand with Guided NZ — premium private tours to Milford Sound, Mount Cook, Glenorchy & more. Private airport & ski transfers from Queenstown. Book online."
        path="/"
        keywords="Queenstown private tours, New Zealand guided tours, Milford Sound tour Queenstown, Mount Cook tour, Glenorchy tour, Queenstown airport transfer, ski transfers Queenstown, private transfers NZ"
        schema={localBusinessSchema}
      />
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center bg-gradient-to-b from-slate-900 to-slate-800 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&h=800&fit=crop')",
          }}
        />
        <div className="relative z-10 text-center text-white px-4 max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 leading-tight">
            Private Tours & Transfers in Queenstown
          </h1>
          <p className="text-lg md:text-xl mb-8 text-gray-200">
            Explore New Zealand with your own private guide — exclusively yours, on your schedule.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white text-base px-8"
              onClick={() => navigate("/guided-tours")}
            >
              View Tours
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-white border-white hover:bg-white hover:text-slate-900 text-base px-8"
              onClick={() => navigate("/private-transfers")}
            >
              Book a Transfer
            </Button>
          </div>
        </div>
      </section>

      {/* Private by Design Benefits */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">Private by Design — Built Around You</h2>
          <p className="text-gray-600 mb-8">
            Every tour and transfer we offer is fully private. Your group travels alone — no strangers, no fixed group schedules, no compromises.
          </p>
          <ul className="space-y-5">
            <li className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-gray-900">Your own vehicle & driver — no shared tours</span>
                <p className="text-sm text-gray-600 mt-0.5">The vehicle and guide are exclusively yours for the day.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-gray-900">Flexible for groups of 1–12</span>
                <p className="text-sm text-gray-600 mt-0.5">Solo travellers, couples, families, and small groups — we have the right vehicle for your size.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-gray-900">Departures from Queenstown & surrounding areas with door-to-door pickup</span>
                <p className="text-sm text-gray-600 mt-0.5">Depending on your location — no need to find a meeting point.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-gray-900">Choose the vehicle that suits your comfort</span>
                <p className="text-sm text-gray-600 mt-0.5">Choose the vehicle that suits your group size and comfort preference.</p>
              </div>
            </li>
          </ul>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-3">What We Offer</h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            Private guided tours and private transfers — priced per group, not per person. Choose the vehicle that suits your party.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <MapPin className="w-8 h-8 text-blue-600 mb-2" />
                <CardTitle>Private Guided Tours</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Full-day private tours to Milford Sound, Mount Cook, Wanaka, Glenorchy, and Arrowtown. Just your group, your guide, and your schedule.
                </p>
                <p className="text-blue-600 font-semibold mt-4">From $250 NZD</p>
                <Button
                  variant="link"
                  className="p-0 mt-4 text-blue-600"
                  onClick={() => navigate("/guided-tours")}
                >
                  View Tours →
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <Car className="w-8 h-8 text-blue-600 mb-2" />
                <CardTitle>Private Transfers</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Private airport pickups and city-to-city transfers with professional drivers. No shared rides — just you and your party.
                </p>
                <p className="text-blue-600 font-semibold mt-4">From NZD $55 per transfer</p>
                <Button
                  variant="link"
                  className="p-0 mt-4 text-blue-600"
                  onClick={() => navigate("/private-transfers")}
                >
                  View Transfers →
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <Shield className="w-8 h-8 text-blue-600 mb-2" />
                <CardTitle>Why Go Private?</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="text-gray-600 space-y-2">
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" /> No waiting for other passengers</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" /> Stop wherever you like</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" /> Comfortable, premium vehicles</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" /> Group pricing — not per person</li>
                </ul>
                <Button
                  variant="link"
                  className="p-0 mt-4 text-blue-600"
                  onClick={() => navigate("/about-us")}
                >
                  Learn More →
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Popular Tours */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-3">Our Private Tours</h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            Each tour is 100% private — just your group with a local Queenstown driver-guide. Priced per vehicle, not per person.
          </p>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
              <p className="text-gray-500 mt-4">Loading our latest tours...</p>
            </div>
          ) : !tours || tours.length === 0 ? (
            <div className="text-center py-12 text-gray-500">No tours available at this time. Please check back soon.</div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {tours.map((tour) => {
                let minPrice = 0;
                let galleryItems: Array<{type: string; url: string}> = [];
                try {
                  if (tour.pricing) minPrice = JSON.parse(tour.pricing)[0]?.price || 0;
                  if (tour.gallery) galleryItems = JSON.parse(tour.gallery);
                } catch (e) {}
                const coverImage = tour.imageUrl || galleryItems.find(g => g.type === 'image')?.url;
                return (
                  <div
                    key={tour.id}
                    className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer group"
                    onClick={() => navigate("/guided-tours")}
                  >
                    <div className="relative h-52 overflow-hidden bg-slate-200">
                      {coverImage ? (
                        <img
                          src={coverImage}
                          alt={tour.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center">
                          <MapPin className="w-12 h-12 text-white opacity-50" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute top-3 left-3">
                        <span className="bg-blue-600 text-white text-xs font-medium px-2 py-1 rounded">Private Tour</span>
                      </div>
                      <div className="absolute bottom-3 left-3 text-white">
                        <div className="flex items-center gap-1 text-xs text-white/80">
                          <MapPin className="w-3 h-3" />
                          <span>Departs Queenstown</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-base mb-1 line-clamp-2 group-hover:text-blue-600 transition-colors">{tour.name}</h3>
                      <p className="text-xs text-gray-500 mb-2">Private group · 1–12 people · {tour.duration} hours</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-blue-600 font-bold text-sm">
                          From NZD ${minPrice.toLocaleString()}/group
                        </span>
                      </div>
                      <Button
                        size="sm"
                        className="w-full mt-3 bg-[#2563EB] hover:bg-blue-700 text-white"
                        onClick={(e) => { e.stopPropagation(); navigate("/guided-tours"); }}
                      >
                        View Tour
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <div className="text-center mt-10">
            <Button
              size="lg"
              variant="outline"
              className="border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white"
              onClick={() => navigate("/guided-tours")}
            >
              View All Private Tours <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Ski Transfers Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <Snowflake className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Ski Transfers</h2>
              <p className="text-sm text-gray-500">Private transfers to Queenstown's ski fields</p>
            </div>
          </div>
          <p className="text-gray-600 mb-8 max-w-2xl">
            Skip the mountain driving stress. Our snow-ready private vehicles get you and your gear to the slopes safely, on time, and in comfort — priced per vehicle, not per person.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Coronet Peak Card */}
            <div
              className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer group border border-gray-100"
              onClick={() => navigate("/ski-transfers/coronet-peak")}
            >
              <div className="relative h-52 overflow-hidden bg-slate-200">
                <img
                  src="https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/coronet-van-landing_58d7b125.jpg"
                  alt="Queenstown to Coronet Peak Private Ski Transfers"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className="bg-blue-600 text-white text-xs font-medium px-2 py-1 rounded">Ski Transfer</span>
                </div>
                <div className="absolute bottom-3 left-3 text-white">
                  <div className="flex items-center gap-1 text-xs text-white/80">
                    <MapPin className="w-3 h-3" />
                    <span>Queenstown → Coronet Peak</span>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-base mb-1 group-hover:text-blue-600 transition-colors">
                  Coronet Peak Private Transfers
                </h3>
                <p className="text-xs text-gray-500 mb-2">Private vehicle · Door-to-door · 1–12 passengers</p>
                <ul className="text-xs text-gray-600 space-y-1 mb-3">
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3 h-3 text-green-500 flex-shrink-0" /> Snow-ready vehicles with winter tyres</li>
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3 h-3 text-green-500 flex-shrink-0" /> Ski & snowboard equipment included</li>
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3 h-3 text-green-500 flex-shrink-0" /> Flexible return times</li>
                </ul>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-blue-600 font-bold text-sm">From NZD $149 one-way</span>
                </div>
                <Button
                  size="sm"
                  className="w-full mt-3 bg-[#2563EB] hover:bg-blue-700 text-white"
                  onClick={(e) => { e.stopPropagation(); navigate("/ski-transfers/coronet-peak"); }}
                >
                  View & Book
                </Button>
              </div>
            </div>

            {/* The Remarkables Card — premium dark style */}
            <div
              className="rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer group border border-slate-700 bg-[#0d1425]"
              onClick={() => navigate("/ski-transfers/the-remarkables")}
            >
              <div className="relative h-52 overflow-hidden bg-slate-900">
                <img
                  src="https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/remarkables-landing_9ec4842b.jpg"
                  alt="Queenstown to The Remarkables Private Ski Transfers"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className="bg-amber-500 text-black text-xs font-bold px-2 py-1 rounded">Ski Transfer</span>
                </div>
                <div className="absolute bottom-3 left-3 text-white">
                  <div className="flex items-center gap-1 text-xs text-white/80">
                    <MapPin className="w-3 h-3" />
                    <span>Queenstown → The Remarkables</span>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-base mb-1 text-white group-hover:text-amber-400 transition-colors">
                  The Remarkables Private Transfers
                </h3>
                <p className="text-xs text-gray-400 mb-2">Private vehicle · Door-to-door · 1–12 passengers</p>
                <ul className="text-xs text-gray-300 space-y-1 mb-3">
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3 h-3 text-amber-500 flex-shrink-0" /> 1,943 m — dramatic alpine scenery</li>
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3 h-3 text-amber-500 flex-shrink-0" /> Curvey Basin & Ice Bar access</li>
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3 h-3 text-amber-500 flex-shrink-0" /> All ski equipment transported</li>
                </ul>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-amber-400 font-bold text-sm">From NZD $179 one-way</span>
                </div>
                <Button
                  size="sm"
                  className="w-full mt-3 bg-amber-500 hover:bg-amber-400 text-black font-semibold"
                  onClick={(e) => { e.stopPropagation(); navigate("/ski-transfers/the-remarkables"); }}
                >
                  View & Book
                </Button>
              </div>
            </div>

            {/* Cardrona Card — warm earthy emerald style */}
            <div
              className="bg-[#f7f3ee] rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer group border border-emerald-200"
              onClick={() => navigate("/ski-transfers/cardrona")}
            >
              <div className="relative h-52 overflow-hidden bg-gray-200">
                <img
                  src="https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/remarkables-landing_9ec4842b.jpg"
                  alt="Queenstown to Cardrona Alpine Resort Private Ski Transfers"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className="bg-emerald-500 text-white text-xs font-bold px-2 py-1 rounded">Ski Transfer</span>
                </div>
                <div className="absolute bottom-3 left-3 text-white">
                  <div className="flex items-center gap-1 text-xs text-white/80">
                    <MapPin className="w-3 h-3" />
                    <span>Queenstown → Cardrona</span>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-base mb-1 text-gray-900 group-hover:text-emerald-600 transition-colors">
                  Cardrona Alpine Resort Transfers
                </h3>
                <p className="text-xs text-gray-500 mb-2">Private vehicle · Door-to-door · 1–12 passengers</p>
                <ul className="text-xs text-gray-600 space-y-1 mb-3">
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3 h-3 text-emerald-500 flex-shrink-0" /> NZ's highest resort — 1,860 m</li>
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3 h-3 text-emerald-500 flex-shrink-0" /> Terrain parks & snow tubing</li>
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3 h-3 text-emerald-500 flex-shrink-0" /> Scenic Crown Range drive</li>
                </ul>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-emerald-600 font-bold text-sm">From NZD $249 one-way</span>
                </div>
                <Button
                  size="sm"
                  className="w-full mt-3 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold"
                  onClick={(e) => { e.stopPropagation(); navigate("/ski-transfers/cardrona"); }}
                >
                  View & Book
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Wine Tours Section */}
      <section className="py-16 px-4 bg-gradient-to-b from-[#f9f5f0] to-[#f0ebe3]">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-[#722F37]/10 flex items-center justify-center">
              <Wine className="w-5 h-5 text-[#722F37]" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Wine Tours</h2>
              <p className="text-sm text-gray-500">Private wine touring through Central Otago</p>
            </div>
          </div>
          <p className="text-gray-600 mb-8 max-w-2xl">
            Discover Central Otago's world-famous Pinot Noir region with a private driver. Visit boutique wineries in the stunning Gibbston Valley — the "Valley of the Vines" — with mountain views at every turn.
          </p>
          <div className="grid sm:grid-cols-2 gap-6 max-w-4xl">
            {/* Standard Wine Tour Card */}
            <div
              className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer group border border-[#722F37]/20"
              onClick={() => navigate("/wine-tours/standard")}
            >
              <div className="relative h-52 overflow-hidden bg-slate-200">
                <img
                  src="https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/wine-tour-11-platter-view_2e98b0bc.jpg"
                  alt="Central Otago Wine Tour — Standard"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className="bg-[#722F37] text-white text-xs font-medium px-2 py-1 rounded">Wine Tour</span>
                </div>
                <div className="absolute bottom-3 left-3 text-white">
                  <div className="flex items-center gap-1 text-xs text-white/80">
                    <MapPin className="w-3 h-3" />
                    <span>Gibbston Valley · 6 Hours</span>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-base mb-1 group-hover:text-[#722F37] transition-colors">
                  Central Otago Wine Tour — Standard
                </h3>
                <p className="text-xs text-gray-500 mb-2">Private vehicle · 3 wineries · 1–11 guests</p>
                <ul className="text-xs text-gray-600 space-y-1 mb-3">
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3 h-3 text-[#722F37] flex-shrink-0" /> Ayrburn, Mt Rosa & Gibbston Valley</li>
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3 h-3 text-[#722F37] flex-shrink-0" /> Door-to-door Queenstown pickup</li>
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3 h-3 text-[#722F37] flex-shrink-0" /> Flexible & affordable entry point</li>
                </ul>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[#722F37] font-bold text-sm">From NZD $449/group</span>
                </div>
                <Button
                  size="sm"
                  className="w-full mt-3 bg-[#722F37] hover:bg-[#5a252c] text-white"
                  onClick={(e) => { e.stopPropagation(); navigate("/wine-tours/standard"); }}
                >
                  View & Book
                </Button>
              </div>
            </div>

            {/* Premium Wine Tour Card — dark luxurious style */}
            <div
              className="rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer group border border-[#c9a84c]/30 bg-[#1a1118]"
              onClick={() => navigate("/wine-tours/premium")}
            >
              <div className="relative h-52 overflow-hidden bg-slate-900">
                <img
                  src="https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/wine-tour-08-outdoor-dining_c9a71586.jpg"
                  alt="Central Otago Wine Tour — Premium"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="bg-gradient-to-r from-[#c9a84c] to-[#e0c36a] text-[#2d1b0e] text-xs font-bold px-2 py-1 rounded">Premium</span>
                </div>
                <div className="absolute bottom-3 left-3 text-white">
                  <div className="flex items-center gap-1 text-xs text-white/80">
                    <Wine className="w-3 h-3" />
                    <span>All Tastings Included · 6 Hours</span>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-base mb-1 text-white group-hover:text-[#c9a84c] transition-colors">
                  Central Otago Wine Tour — Premium
                </h3>
                <p className="text-xs text-gray-400 mb-2">All tastings included · Pre-booked cellar doors</p>
                <ul className="text-xs text-gray-300 space-y-1 mb-3">
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3 h-3 text-[#c9a84c] flex-shrink-0" /> All wine tastings included in price</li>
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3 h-3 text-[#c9a84c] flex-shrink-0" /> Priority service & VIP treatment</li>
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3 h-3 text-[#c9a84c] flex-shrink-0" /> Optional reserved vineyard lunch</li>
                </ul>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[#c9a84c] font-bold text-sm">From NZD $599/group</span>
                </div>
                <Button
                  size="sm"
                  className="w-full mt-3 bg-gradient-to-r from-[#c9a84c] to-[#d4b85c] hover:from-[#d4b85c] hover:to-[#e0c36a] text-[#2d1b0e] font-semibold"
                  onClick={(e) => { e.stopPropagation(); navigate("/wine-tours/premium"); }}
                >
                  View & Book
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Fleet Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <Car className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Our Fleet</h2>
              <p className="text-sm text-gray-500">Premium vehicles for every group size</p>
            </div>
          </div>
          <p className="text-gray-600 mb-8 max-w-2xl">
            From luxury SUVs for couples to spacious 12-seater vans for larger groups — every vehicle in our fleet is maintained to the highest standard for your comfort and safety.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              { name: "Mercedes V-Class", type: "Luxury 7-Seater", seats: 7, image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/mercedes-vclass_3779f342.jpg" },
              { name: "Toyota HiAce Commuter", type: "12-Seater Van", seats: 12, image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/toyota-hiace_a6286359.jpg" },
              { name: "Jaguar F-Pace", type: "Premium SUV", seats: 4, image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/jaguar-fpace_b6f45906.jpg" },
              { name: "Nissan Elgrand", type: "7-Seater People Mover", seats: 7, image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/nissan-elgrand_484a7271.jpg" },
              { name: "Honda Odyssey", type: "7-Seater People Mover", seats: 7, image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/honda-odyssey_73be8f78.jpg" },
              { name: "Nissan X-Trail", type: "Compact SUV", seats: 5, image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/nissan-xtrail_c3b62b54.jpg" },
              { name: "Holden Equinox", type: "SUV", seats: 5, image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/holden-equinox_f654bb0a.jpg" },
            ].map((vehicle) => (
              <div
                key={vehicle.name}
                className="group cursor-pointer"
                onClick={() => navigate("/our-fleet")}
              >
                <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-gray-100 mb-2">
                  <img
                    src={vehicle.image}
                    alt={vehicle.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                    <span className="text-white text-xs font-medium">{vehicle.seats}-seater</span>
                  </div>
                </div>
                <h3 className="font-semibold text-sm text-gray-900 group-hover:text-blue-600 transition-colors">{vehicle.name}</h3>
                <p className="text-xs text-gray-500">{vehicle.type}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button
              size="lg"
              variant="outline"
              className="border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white"
              onClick={() => navigate("/our-fleet")}
            >
              View Full Fleet <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Trust Elements */}
      <section className="py-12 px-4 bg-slate-800 text-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-2xl font-bold">100%</p>
              <p className="text-sm text-gray-300 mt-1">Private Experience</p>
            </div>
            <div>
              <p className="text-2xl font-bold">5 min</p>
              <p className="text-sm text-gray-300 mt-1">From Queenstown Airport</p>
            </div>
            <div>
              <p className="text-2xl font-bold">1–12</p>
              <p className="text-sm text-gray-300 mt-1">Guests Per Booking</p>
            </div>
            <div>
              <p className="text-2xl font-bold">Local</p>
              <p className="text-sm text-gray-300 mt-1">Queenstown Business</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-3">What Our Guests Say</h2>
          <p className="text-center text-gray-600 mb-12">Real feedback from families, couples, and groups who chose private.</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial, idx) => (
              <Card key={idx} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex gap-1 mb-2">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4 italic">"{testimonial.text}"</p>
                  <p className="font-semibold text-gray-900">{testimonial.name}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-gradient-to-r from-blue-700 to-blue-600">
        <div className="max-w-4xl mx-auto text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Book Your Private Tour?</h2>
          <p className="text-lg mb-8">
            Choose your destination, pick your vehicle, and travel on your own schedule. All tours and transfers are 100% private.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="bg-white text-blue-600 hover:bg-gray-100 font-semibold px-8"
              onClick={() => navigate("/guided-tours")}
            >
              Book Now <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-white border-white hover:bg-white hover:text-blue-700 font-semibold px-8"
              onClick={() => navigate("/contact-us")}
            >
              Contact Us
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
