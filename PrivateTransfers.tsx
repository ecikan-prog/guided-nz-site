import { ArrowLeftRight, Plane, MapPin, Route, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useBooking } from "@/contexts/BookingContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TravelInStyle from "@/components/TravelInStyle";
import { getVehiclesForProduct } from "@/data/fleet";
import { trpc } from "@/lib/trpc";
import SEO from "@/components/SEO";

/* ── Slug → display mapping ─────────────────────────────────── */

const ROUTE_META: Record<string, { from: string; to: string; section: "airport" | "regional" | "longdistance" }> = {
  "airport-cbd":              { from: "Queenstown Airport", to: "Queenstown CBD",  section: "airport" },
  "airport-arrowtown":        { from: "Queenstown Airport", to: "Arrowtown",       section: "airport" },
  "queenstown-cromwell":      { from: "Queenstown",         to: "Cromwell",        section: "regional" },
  "queenstown-wanaka":        { from: "Queenstown",         to: "Wanaka",          section: "regional" },
  "queenstown-te-anau":       { from: "Queenstown",         to: "Te Anau",         section: "regional" },
  "queenstown-christchurch":  { from: "Queenstown",         to: "Christchurch",    section: "longdistance" },
  "queenstown-dunedin":       { from: "Queenstown",         to: "Dunedin",         section: "longdistance" },
  "queenstown-invercargill":  { from: "Queenstown",         to: "Invercargill",    section: "longdistance" },
  "queenstown-franz-josef":   { from: "Queenstown",         to: "Franz Josef",     section: "longdistance" },
};

/* ── Helpers ─────────────────────────────────────────────────── */

function formatPrice(cents: number) {
  const dollars = Math.round(cents / 100);
  return `$${dollars.toLocaleString("en-NZ")}`;
}

function formatTierLabel(label: string) {
  // Normalise labels like "Standard (1-4 pax)", "1-4 pax", etc.
  // Return { name, pax }
  const parenMatch = label.match(/^(.*?)\s*\(([^)]+)\)$/);
  if (parenMatch) return { name: parenMatch[1].trim(), pax: parenMatch[2].trim() };
  return { name: label, pax: "" };
}

/* ── Route card ─────────────────────────────────────────────── */

interface Tier { id: number; label: string; priceNzdCents: number }
interface RouteData { from: string; to: string; tiers: Tier[] }

function RouteCard({ route, onBook }: { route: RouteData; onBook: () => void }) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="bg-gradient-to-r from-[#1e3a5f] to-[#2a5080] text-white p-5">
        <div className="flex items-center gap-3 justify-center">
          <span className="font-semibold text-lg">{route.from}</span>
          <ArrowLeftRight className="w-5 h-5 flex-shrink-0 opacity-80" />
          <span className="font-semibold text-lg">{route.to}</span>
        </div>
        <p className="text-center text-sm text-blue-200 mt-1">One-way pricing</p>
      </div>

      <div className="p-5">
        <div className="space-y-3">
          {route.tiers.map((tier) => {
            const { name, pax } = formatTierLabel(tier.label);
            return (
              <div
                key={tier.id}
                className="flex items-center justify-between py-2.5 px-4 rounded-lg bg-gray-50 border border-gray-100"
              >
                <div>
                  <span className="font-medium text-gray-800 text-sm">{name || tier.label}</span>
                  {pax && <span className="text-gray-500 text-xs ml-2">({pax})</span>}
                </div>
                <span className="font-bold text-[#1e3a5f] text-lg">{formatPrice(tier.priceNzdCents)}</span>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-gray-500 text-center mt-3">
          NZD per vehicle — private, door-to-door
        </p>

        <Button
          className="w-full mt-4 bg-[#1e3a5f] hover:bg-[#16304f] text-white font-semibold"
          onClick={onBook}
        >
          Book Transfer
        </Button>
      </div>
    </Card>
  );
}

/* ── Section wrapper ────────────────────────────────────────── */

function TransferSection({
  icon, title, subtitle, iconColor, routes, onBook,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  iconColor: string;
  routes: RouteData[];
  onBook: () => void;
}) {
  if (routes.length === 0) return null;
  return (
    <section className="mb-16">
      <div className="flex items-center gap-3 mb-2">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${iconColor}`}>
          {icon}
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          <p className="text-sm text-gray-500">{subtitle}</p>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {routes.map((route) => (
          <RouteCard
            key={`${route.from}-${route.to}`}
            route={route}
            onBook={onBook}
          />
        ))}
      </div>
    </section>
  );
}

/* ── Page ────────────────────────────────────────────────────── */

export default function PrivateTransfers() {
  const { openBooking } = useBooking();

  const { data: products, isLoading } = trpc.products.listWithPricing.useQuery(
    { productType: "transfer" }
  );

  // Build route data from API response
  const airport: RouteData[] = [];
  const regional: RouteData[] = [];
  const longDistance: RouteData[] = [];

  if (products) {
    for (const product of products) {
      const meta = ROUTE_META[product.slug];
      if (!meta) continue; // skip ski transfers (handled on their own pages)
      const routeData: RouteData = {
        from: meta.from,
        to: meta.to,
        tiers: product.pricingTiers.map(t => ({
          id: t.id,
          label: t.label,
          priceNzdCents: t.priceNzdCents,
        })),
      };
      if (meta.section === "airport") airport.push(routeData);
      else if (meta.section === "regional") regional.push(routeData);
      else longDistance.push(routeData);
    }
  }

  // Cheapest airport tier for the section title
  const cheapestAirport = airport.flatMap(r => r.tiers).reduce(
    (min, t) => t.priceNzdCents < min ? t.priceNzdCents : min,
    Infinity
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title="Private Airport & City Transfers Queenstown | From $55 NZD"
        description="Private door-to-door transfers from Queenstown Airport, to Wanaka, Christchurch, Dunedin, Franz Josef & more. Groups 1–12. Book online."
        path="/private-transfers"
        keywords="Queenstown airport transfer, private transfer Queenstown, Queenstown to Wanaka transfer, Queenstown to Christchurch transfer, Queenstown to Franz Josef, airport pickup Queenstown, private shuttle NZ"
      />
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-b from-slate-900 to-slate-800 text-white pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-5">
            Private Airport & City Transfers
          </h1>
          <p className="text-lg text-gray-200 max-w-3xl mx-auto leading-relaxed">
            Travel in comfort with private, door-to-door transfers across Queenstown and beyond. Ideal for individuals, families, and groups, with vehicle options for 1 to 12 passengers.
          </p>
        </div>
      </section>

      {/* Note bar */}
      <section className="bg-[#1e3a5f] text-white py-4 px-4">
        <p className="max-w-4xl mx-auto text-center text-sm leading-relaxed">
          All prices are one-way. Transfers are private, door-to-door, and available in both directions. Return trips and custom stops available on request.
        </p>
      </section>

      {/* Transfer sections */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-[#1e3a5f]" />
            <span className="ml-3 text-gray-500 text-lg">Loading pricing...</span>
          </div>
        ) : (
          <>
            <TransferSection
              icon={<Plane className="w-5 h-5 text-blue-600" />}
              iconColor="bg-blue-100"
              title={`Airport Transfers${cheapestAirport !== Infinity ? ` — From ${formatPrice(cheapestAirport)}` : ""}`}
              subtitle="Queenstown Airport pickups and drop-offs"
              routes={airport}
              onBook={() => openBooking()}
            />

            <TransferSection
              icon={<MapPin className="w-5 h-5 text-emerald-600" />}
              iconColor="bg-emerald-100"
              title="Regional Transfers"
              subtitle="Nearby towns and popular destinations"
              routes={regional}
              onBook={() => openBooking()}
            />

            <TransferSection
              icon={<Route className="w-5 h-5 text-amber-600" />}
              iconColor="bg-amber-100"
              title="Long Distance Transfers"
              subtitle="Major cities across the South Island"
              routes={longDistance}
              onBook={() => openBooking()}
            />
          </>
        )}

        {/* Bottom CTA */}
        <div className="text-center mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-10">
          <h2 className="text-2xl font-bold mb-3 text-gray-900">
            Need a Custom Route?
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto mb-6">
            We can arrange private transfers to any destination in the South Island. Contact us with your pickup and drop-off locations and we'll provide a quote.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              size="lg"
              className="bg-[#1e3a5f] hover:bg-[#16304f] text-white font-semibold px-8"
              onClick={() => openBooking()}
            >
              Book a Transfer
            </Button>
            <a href="https://wa.me/64277050258" target="_blank" rel="noopener noreferrer">
              <Button
                size="lg"
                variant="outline"
                className="border-green-600 text-green-700 hover:bg-green-50 font-semibold px-8 w-full sm:w-auto"
              >
                WhatsApp Us
              </Button>
            </a>
          </div>
        </div>
      </div>

      {/* Travel In Style — Vehicle Fleet */}
      <TravelInStyle vehicles={getVehiclesForProduct(1, 12)} accentColor="text-blue-600" bgClass="bg-gray-50" />

      <Footer />
    </div>
  );
}
