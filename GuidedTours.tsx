import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { Clock, MapPin, Users, Shield, Car, CheckCircle, ChevronLeft, ChevronRight, X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TravelInStyle from "@/components/TravelInStyle";
import { getVehiclesForProduct } from "@/data/fleet";
import { useBooking } from "@/contexts/BookingContext";
import SEO from "@/components/SEO";

interface PricingTier {
  tier: string;
  pax: string;
  price: number;
}

interface GalleryItem {
  type: "image" | "video";
  url: string;
}

interface LightboxState {
  open: boolean;
  items: GalleryItem[];
  index: number;
}

// What's Included content per tour (keyed by tour name fragment)
const WHATS_INCLUDED: Record<string, string[]> = {
  "Milford Sound": [
    "Private return transport from Queenstown",
    "Scenic stops along the way (photo opportunities)",
    "Milford Sound cruise ticket included",
    "Lunch stop (own expense)",
    "Local driver-guide for the full day",
    "Choice of vehicle based on group size",
  ],
  "Mount Cook": [
    "Private return transport from Queenstown",
    "Scenic stops at Lake Pukaki and Church of the Good Shepherd",
    "Time at Mount Cook National Park",
    "Lunch stop at Lake Tekapo (own expense)",
    "Local driver-guide for the full day",
    "Choice of vehicle based on group size",
  ],
  "Wānaka": [
    "Private return transport from Queenstown",
    "Visit the Wanaka Tree and lakefront",
    "Cromwell heritage precinct and fruit stalls",
    "Scenic stops at Kawarau Gorge",
    "Local driver-guide for the full day",
    "Choice of vehicle based on group size",
  ],
  "Glenorchy": [
    "Private return transport from Queenstown",
    "Scenic drive along Lake Wakatipu",
    "Glenorchy Lagoon and mountain views",
    "Film location stops (Lord of the Rings)",
    "Local driver-guide for the full day",
    "Choice of vehicle based on group size",
  ],
  "Arrowtown": [
    "Private return transport from Queenstown",
    "Arrowtown historic village and gold mining sites",
    "Lake Hayes viewpoint",
    "Queenstown scenic lookouts",
    "Local driver-guide for the tour",
    "Choice of vehicle based on group size",
  ],
  "Queenstown Scenic": [
    "Private transport within Queenstown area",
    "Key scenic viewpoints and photo stops",
    "Local driver-guide for 2.5 hours",
    "Flexible itinerary based on your interests",
    "Choice of vehicle based on group size",
  ],
};

// Unique private tagline per tour
const PRIVATE_TAGLINES: Record<string, string> = {
  "Milford Sound": "Your own private tour — just your group, your driver, and the open road. One price for the whole vehicle.",
  "Mount Cook": "A fully private experience for your group — no strangers, no fixed schedule. Priced per vehicle, not per person.",
  "Wānaka": "Exclusively yours — private vehicle, personal driver, and a flexible day out. Group pricing, not per head.",
  "Wanaka": "Exclusively yours — private vehicle, personal driver, and a flexible day out. Group pricing, not per head.",
  "Glenorchy": "This tour is exclusively yours — just your group, your driver, and the open road to Glenorchy. One vehicle, one price.",
  "Arrowtown": "Private touring at its best — your own vehicle and local guide. Pay per vehicle, not per passenger.",
  "Queenstown Scenic": "A private Queenstown experience — your group, your pace, your guide. Priced per vehicle for the whole trip.",
};

function getPrivateTagline(tourName: string): string {
  for (const key of Object.keys(PRIVATE_TAGLINES)) {
    if (tourName.includes(key)) return PRIVATE_TAGLINES[key];
  }
  return "100% private — exclusively your group. The vehicle and driver are yours for the day. Priced per vehicle, not per person.";
}

function getWhatsIncluded(tourName: string): string[] {
  for (const key of Object.keys(WHATS_INCLUDED)) {
    if (tourName.includes(key)) return WHATS_INCLUDED[key];
  }
  return [
    "Private return transport from Queenstown",
    "Local driver-guide for the full day",
    "Scenic stops and photo opportunities",
    "Choice of vehicle based on group size",
  ];
}

export default function GuidedTours() {
  const { data: tours, isLoading } = trpc.tours.list.useQuery();
  const { openBooking } = useBooking();
  const [lightbox, setLightbox] = useState<LightboxState>({ open: false, items: [], index: 0 });

  const handleBookNow = (tour: any, _tier: PricingTier) => {
    openBooking({ productId: tour.id, productName: tour.name, productType: "tour" });
  };

  const openLightbox = (items: GalleryItem[], index: number) => {
    setLightbox({ open: true, items, index });
  };

  const closeLightbox = () => {
    setLightbox({ open: false, items: [], index: 0 });
  };

  const lightboxPrev = () => {
    setLightbox((prev) => ({ ...prev, index: (prev.index - 1 + prev.items.length) % prev.items.length }));
  };

  const lightboxNext = () => {
    setLightbox((prev) => ({ ...prev, index: (prev.index + 1) % prev.items.length }));
  };



  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading tours...</p>
        </div>
      </div>
    );
  }

  const tourListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Private Guided Tours from Queenstown",
    description: "Private guided tours to Milford Sound, Mount Cook, Glenorchy, Wanaka, and Arrowtown from Queenstown, New Zealand.",
    url: "https://www.guidednz.com/guided-tours",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Private Milford Sound Tour from Queenstown" },
      { "@type": "ListItem", position: 2, name: "Private Mount Cook & Lake Tekapo Tour" },
      { "@type": "ListItem", position: 3, name: "Private Glenorchy Scenic Tour" },
      { "@type": "ListItem", position: 4, name: "Private Wanaka & Cromwell Tour" },
      { "@type": "ListItem", position: 5, name: "Private Queenstown & Arrowtown Tour" },
    ],
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title="Private Guided Tours from Queenstown | Milford Sound, Mount Cook, Glenorchy"
        description="Book private guided tours from Queenstown to Milford Sound, Mount Cook, Glenorchy, Wanaka & Arrowtown. 100% private — just your group. Priced per vehicle, not per person."
        path="/guided-tours"
        keywords="private guided tours Queenstown, Milford Sound tour, Mount Cook tour, Glenorchy tour, Wanaka tour, Arrowtown tour, New Zealand private tours, day tours from Queenstown"
        schema={tourListSchema}
      />
      <Navbar />

      {/* Hero */}
      <section
        className="relative bg-gradient-to-b from-slate-900 to-slate-800 text-white pt-32 pb-20 px-4"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1400&h=500&fit=crop')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative max-w-6xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Private Guided Tours from Queenstown</h1>
          <p className="text-lg text-gray-200 max-w-2xl mx-auto">
            100% private tours for families, couples, and small groups. Your own vehicle, your own guide, your own schedule.
          </p>
        </div>
      </section>

      {/* Key Info Bar */}
      <section className="bg-white border-b border-gray-100 py-5 px-4">
        <div className="max-w-6xl mx-auto flex flex-wrap justify-center gap-6 md:gap-10 text-sm text-gray-700">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-600" />
            <span>Your group only — no shared tours</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            <span>Families, couples & small groups</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-blue-600" />
            <span>Departing from Queenstown</span>
          </div>
          <div className="flex items-center gap-2">
            <Car className="w-4 h-4 text-blue-600" />
            <span>Choose your vehicle</span>
          </div>
        </div>
      </section>

      {/* Tours */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="space-y-16">
            {tours?.map((tour) => {
              let pricingTiers: PricingTier[] = [];
              let galleryItems: GalleryItem[] = [];
              try {
                if (tour.pricing) pricingTiers = JSON.parse(tour.pricing);
                if (tour.gallery) galleryItems = JSON.parse(tour.gallery);
              } catch (e) {}

              const imageItems = galleryItems.filter((g) => g.type === "image");
              const videoItems = galleryItems.filter((g) => g.type === "video");
              const whatsIncluded = getWhatsIncluded(tour.name);

              return (
                <Card key={tour.id} className="overflow-hidden shadow-md hover:shadow-xl transition-shadow">
                  <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 text-white p-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="bg-blue-600 text-white text-xs font-medium px-2 py-0.5 rounded">Private Tour</span>
                        </div>
                        <CardTitle className="text-2xl mb-2">{tour.name}</CardTitle>
                        <p className="text-gray-300 text-sm">{tour.description}</p>
                      </div>
                      <div className="flex flex-col gap-2 text-sm text-gray-300 shrink-0">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          <span>{tour.duration} hours</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          <span>Departs Queenstown</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          <span>1–12 passengers</span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="p-6">
                    {/* Private Notice */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6 flex items-start gap-2">
                      <Shield className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-blue-800">
                        {getPrivateTagline(tour.name)}
                      </p>
                    </div>

                    {/* Video Showcase — shown prominently for tours with videos */}
                    {videoItems.length > 0 && (
                      <div className="mb-8 -mx-6 -mt-2">
                        {/* Hero video: first video gets cinematic treatment */}
                        <div className="relative w-full bg-black overflow-hidden" style={{ aspectRatio: '16/9' }}>
                          <video
                            src={videoItems[0].url}
                            autoPlay
                            muted
                            loop
                            playsInline
                            className="w-full h-full object-cover"
                          />
                          {/* Gradient overlay at bottom */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                          <div className="absolute bottom-4 left-6 text-white">
                            <span className="text-xs font-semibold uppercase tracking-widest text-white/70">Experience the Journey</span>
                            <p className="text-lg font-bold mt-0.5">{tour.name}</p>
                          </div>
                          {/* Play icon hint */}
                          <div className="absolute top-4 right-4 bg-black/40 rounded-full p-2">
                            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                          </div>
                        </div>
                        {/* Additional videos (if any) */}
                        {videoItems.length > 1 && (
                          <div className="px-6 mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {videoItems.slice(1).map((item, idx) => (
                              <div key={idx} className="rounded-xl overflow-hidden bg-black aspect-video shadow-md">
                                <video src={item.url} controls className="w-full h-full object-contain" preload="metadata" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Photo Gallery */}
                    {imageItems.length > 0 && (
                      <div className="mb-8">
                        <h4 className="font-semibold text-lg mb-4">Photo Gallery</h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                          {imageItems.map((item, idx) => (
                            <div
                              key={idx}
                              className="relative aspect-square cursor-pointer overflow-hidden rounded-lg group"
                              onClick={() => openLightbox(galleryItems, idx)}
                            >
                              <img
                                src={item.url}
                                alt={`${tour.name} photo ${idx + 1}`}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                loading="lazy"
                              />
                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Highlights */}
                    {tour.highlights && (
                      <div className="mb-6">
                        <h4 className="font-semibold mb-2">Tour Highlights</h4>
                        <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1">
                          {tour.highlights.split(",").map((highlight: string, idx: number) => (
                            <div key={idx} className="flex items-start gap-2 text-sm text-gray-600 py-1">
                              <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                              <span>{highlight.trim()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* What's Included */}
                    <div className="mb-6">
                      <h4 className="font-semibold mb-2">What's Included</h4>
                      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1">
                        {whatsIncluded.map((item, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-sm text-gray-600 py-1">
                            <CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Best Stops */}
                    {tour.bestStops && (
                      <div className="mb-6">
                        <h4 className="font-semibold mb-2">Key Stops</h4>
                        <div className="flex flex-wrap gap-2">
                          {tour.bestStops.split(",").map((stop: string, idx: number) => (
                            <span
                              key={idx}
                              className="bg-blue-50 text-blue-700 text-xs px-3 py-1 rounded-full border border-blue-200"
                            >
                              {stop.trim()}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Vehicle Options Note */}
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-6 flex items-start gap-2">
                      <Car className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-gray-600">
                        Select the vehicle tier that best fits your group size and comfort preference below.
                      </p>
                    </div>

                    {/* Pricing */}
                    <div className="mt-8">
                      <h4 className="font-semibold text-lg mb-1">Pricing — Per Vehicle (Not Per Person)</h4>
                      <p className="text-sm text-gray-500 mb-4">Choose the vehicle that suits your group size.</p>
                      <div className="grid sm:grid-cols-3 gap-4">
                        {pricingTiers.map((tier, idx) => (
                          <div
                            key={idx}
                            className="border-2 border-gray-200 rounded-xl p-5 hover:border-blue-500 transition-colors bg-white"
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <Users className="w-4 h-4 text-gray-500" />
                              <span className="font-semibold text-sm">{tier.tier}</span>
                            </div>
                            <p className="text-xs text-gray-500 mb-3">{tier.pax}</p>
                            <p className="text-3xl font-bold text-blue-600 mb-1">
                              NZD ${tier.price.toLocaleString()}
                            </p>
                            <p className="text-xs text-gray-500 mb-4">per vehicle</p>
                            <Button
                              onClick={() => handleBookNow(tour, tier)}
                              className="w-full bg-[#2563EB] hover:bg-blue-700 text-white rounded-lg font-semibold"
                            >
                              Book Now
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 px-4 bg-slate-800 text-white text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold mb-3">Not Sure Which Tour to Choose?</h2>
          <p className="text-gray-300 mb-6">
            Get in touch and we'll help you pick the right tour for your group. All tours are 100% private and can be adjusted to your schedule.
          </p>
          <Button
            size="lg"
            className="bg-blue-600 hover:bg-blue-700 text-white px-8"
            onClick={() => window.location.href = "/contact-us"}
          >
            Contact Us
          </Button>
        </div>
      </section>

      {/* Lightbox */}
      {lightbox.open && (
        <div
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center"
          onClick={closeLightbox}
        >
          <button
            className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
            onClick={closeLightbox}
          >
            <X className="w-8 h-8" />
          </button>

          {lightbox.items.length > 1 && (
            <>
              <button
                className="absolute left-4 text-white hover:text-gray-300 z-10 bg-black/50 rounded-full p-2"
                onClick={(e) => { e.stopPropagation(); lightboxPrev(); }}
              >
                <ChevronLeft className="w-8 h-8" />
              </button>
              <button
                className="absolute right-4 text-white hover:text-gray-300 z-10 bg-black/50 rounded-full p-2"
                onClick={(e) => { e.stopPropagation(); lightboxNext(); }}
              >
                <ChevronRight className="w-8 h-8" />
              </button>
            </>
          )}

          <div
            className="max-w-5xl max-h-[90vh] w-full px-16"
            onClick={(e) => e.stopPropagation()}
          >
            {lightbox.items[lightbox.index]?.type === "image" ? (
              <img
                src={lightbox.items[lightbox.index].url}
                alt="Gallery"
                className="max-w-full max-h-[85vh] mx-auto object-contain rounded-lg"
              />
            ) : (
              <video
                src={lightbox.items[lightbox.index].url}
                controls
                autoPlay
                className="max-w-full max-h-[85vh] mx-auto rounded-lg"
              />
            )}
            <p className="text-white text-center mt-3 text-sm opacity-70">
              {lightbox.index + 1} / {lightbox.items.length}
            </p>
          </div>
        </div>
      )}

      {/* Travel In Style — Vehicle Fleet */}
      <TravelInStyle vehicles={getVehiclesForProduct(1, 12)} accentColor="text-blue-600" bgClass="bg-gray-50" />

      <Footer />
    </div>
  );
}
