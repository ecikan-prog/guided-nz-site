import { useState } from "react";
import { Link } from "wouter";
import { fleetVehicles, type FleetVehicle } from "@/data/fleet";
import { Users, Shield, Star, ChevronRight, X } from "lucide-react";
import SEO from "@/components/SEO";

function VehicleCard({ vehicle, onSelect }: { vehicle: FleetVehicle; onSelect: (v: FleetVehicle) => void }) {
  return (
    <div
      className="group cursor-pointer bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100"
      onClick={() => onSelect(vehicle)}
    >
      <div className="relative overflow-hidden aspect-[4/3]">
        <img
          src={vehicle.image}
          alt={vehicle.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 text-sm font-semibold text-gray-800 shadow-sm">
          {vehicle.seats} seats
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent h-20" />
        <div className="absolute bottom-3 left-4">
          <span className="text-white/80 text-sm font-medium">{vehicle.type}</span>
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-xl font-bold text-gray-900 mb-1">{vehicle.name}</h3>
        {vehicle.rego && (
          <p className="text-sm text-gray-500 mb-3">Rego: {vehicle.rego}</p>
        )}
        <p className="text-gray-600 text-sm leading-relaxed line-clamp-2 mb-4">{vehicle.description}</p>
        <div className="flex flex-wrap gap-2">
          {vehicle.features.slice(0, 3).map((f) => (
            <span key={f} className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-medium">
              {f}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function VehicleModal({ vehicle, onClose }: { vehicle: FleetVehicle; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-md hover:bg-gray-100 transition-colors"
        >
          <X className="w-5 h-5 text-gray-700" />
        </button>

        <div className="relative aspect-[16/9] overflow-hidden rounded-t-3xl">
          <img
            src={vehicle.image}
            alt={vehicle.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6">
            <span className="text-white/70 text-sm font-medium">{vehicle.type}</span>
            <h2 className="text-3xl font-bold text-white">{vehicle.name}</h2>
          </div>
        </div>

        <div className="p-6 md:p-8">
          <div className="flex flex-wrap gap-4 mb-6">
            <div className="flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-xl">
              <Users className="w-4 h-4" />
              <span className="font-semibold">{vehicle.seats} Passengers</span>
            </div>
            {vehicle.rego && (
              <div className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-xl">
                <span className="font-semibold">Rego: {vehicle.rego}</span>
              </div>
            )}
          </div>

          <p className="text-gray-700 text-base leading-relaxed mb-6">{vehicle.description}</p>

          <h3 className="text-lg font-bold text-gray-900 mb-3">Vehicle Features</h3>
          <div className="grid grid-cols-2 gap-3 mb-8">
            {vehicle.features.map((f) => (
              <div key={f} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-gray-700 text-sm">{f}</span>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-r from-emerald-50 to-blue-50 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="font-semibold text-gray-900">Ready to book your ride?</p>
              <p className="text-sm text-gray-600">Choose this vehicle for your next tour or transfer</p>
            </div>
            <Link
              href="/private-guided-tours"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors whitespace-nowrap"
            >
              Book Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OurFleet() {
  const [selectedVehicle, setSelectedVehicle] = useState<FleetVehicle | null>(null);

  const luxuryVehicles = fleetVehicles.filter(v => ["mercedes-vclass", "jaguar-fpace"].includes(v.id));
  const familyVehicles = fleetVehicles.filter(v => ["nissan-elgrand", "honda-odyssey", "nissan-xtrail", "holden-equinox"].includes(v.id));
  const groupVehicles = fleetVehicles.filter(v => v.id === "toyota-hiace");

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title="Our Fleet | Premium Vehicles | Guided NZ Tours & Transfers"
        description="Explore Guided NZ's premium fleet: Mercedes V-Class, Toyota HiAce, Jaguar F-Pace, Nissan Elgrand, and more. Private vehicles for tours and transfers in Queenstown."
        path="/our-fleet"
        keywords="Guided NZ fleet, Mercedes V-Class Queenstown, Toyota HiAce tour, Jaguar F-Pace NZ, private vehicle Queenstown, luxury tour vehicle NZ, people mover Queenstown"
      />
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-emerald-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>
        <div className="container relative py-20 md:py-28">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
              <Star className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-medium text-white/90">Premium Fleet, Local Expertise</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Our <span className="text-emerald-400">Fleet</span>
            </h1>
            <p className="text-lg md:text-xl text-white/80 leading-relaxed max-w-2xl mx-auto">
              From luxury SUVs to spacious 12-seater vans, our diverse fleet ensures the perfect vehicle for every journey through New Zealand's stunning landscapes.
            </p>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 80L1440 80L1440 30C1200 60 720 0 0 50L0 80Z" fill="#f9fafb" />
          </svg>
        </div>
      </section>

      {/* Fleet Stats */}
      <section className="container -mt-4 mb-12 relative z-10">
        <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-md p-5 text-center">
            <p className="text-3xl font-bold text-emerald-600">7</p>
            <p className="text-sm text-gray-600 font-medium">Vehicles</p>
          </div>
          <div className="bg-white rounded-2xl shadow-md p-5 text-center">
            <p className="text-3xl font-bold text-blue-600">4–12</p>
            <p className="text-sm text-gray-600 font-medium">Passenger Range</p>
          </div>
          <div className="bg-white rounded-2xl shadow-md p-5 text-center">
            <p className="text-3xl font-bold text-amber-600">100%</p>
            <p className="text-sm text-gray-600 font-medium">Private Tours</p>
          </div>
        </div>
      </section>

      {/* Trust Banner */}
      <section className="container mb-16">
        <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-2xl p-6 md:p-8 text-white max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8">
            <Shield className="w-10 h-10 shrink-0 text-emerald-200" />
            <div className="text-center md:text-left">
              <h2 className="text-xl font-bold mb-1">Every Vehicle, Every Journey — 100% Private</h2>
              <p className="text-emerald-100 text-sm leading-relaxed">
                No shared buses, no strangers. Every vehicle in our fleet is exclusively yours for the entire trip. Our experienced local drivers know every scenic route, hidden gem, and the best photo stops across Queenstown and beyond.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Luxury Vehicles */}
      <section className="container mb-16">
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Luxury Collection</h2>
          <p className="text-gray-600">Premium vehicles for an elevated travel experience</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {luxuryVehicles.map((v) => (
            <VehicleCard key={v.id} vehicle={v} onSelect={setSelectedVehicle} />
          ))}
        </div>
      </section>

      {/* Family & Mid-Size */}
      <section className="container mb-16">
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Family & Mid-Size</h2>
          <p className="text-gray-600">Comfortable and spacious for families and groups of 5–7</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {familyVehicles.map((v) => (
            <VehicleCard key={v.id} vehicle={v} onSelect={setSelectedVehicle} />
          ))}
        </div>
      </section>

      {/* Large Group */}
      <section className="container mb-16">
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Large Group Transport</h2>
          <p className="text-gray-600">Spacious vehicles for groups of 8–12 passengers</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6 max-w-2xl">
          {groupVehicles.map((v) => (
            <VehicleCard key={v.id} vehicle={v} onSelect={setSelectedVehicle} />
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-br from-gray-900 to-emerald-900 text-white py-16">
        <div className="container text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Travel in Style?</h2>
          <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
            Book your private tour or transfer today and experience New Zealand from the comfort of our premium fleet.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/private-guided-tours"
              className="inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white px-8 py-3.5 rounded-xl font-semibold transition-colors"
            >
              View Tours <ChevronRight className="w-4 h-4" />
            </Link>
            <Link
              href="/private-transfers"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white px-8 py-3.5 rounded-xl font-semibold transition-colors border border-white/20"
            >
              View Transfers <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Vehicle Detail Modal */}
      {selectedVehicle && (
        <VehicleModal vehicle={selectedVehicle} onClose={() => setSelectedVehicle(null)} />
      )}
    </div>
  );
}
