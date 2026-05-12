import { Button } from "@/components/ui/button";
import { Shield, Users, MapPin, Car, Clock, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

export default function AboutUs() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title="About Us | Guided NZ Tours & Transfers Queenstown"
        description="Learn about Guided NZ — Queenstown's trusted private tour and transfer company. Local guides, premium vehicles, and personalised experiences across New Zealand."
        path="/about"
        keywords="about Guided NZ, Queenstown tour company, local guides Queenstown, private tour operator NZ, Queenstown transport company"
      />
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-b from-slate-900 to-slate-800 text-white pt-32 pb-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">About Guided NZ Tours</h1>
          <p className="text-lg text-gray-200 max-w-2xl mx-auto">
            A local Queenstown business offering 100% private tours and transfers across the South Island.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-6">Who We Are</h2>
          <p className="text-gray-600 mb-4 leading-relaxed">
            Guided NZ Tours & Transfers is a Queenstown-based private tour and transfer company. We provide dedicated vehicles and experienced local drivers for families, couples, and small groups visiting the South Island of New Zealand.
          </p>
          <p className="text-gray-600 mb-4 leading-relaxed">
            Every service we offer is 100% private. When you book with us, you get your own vehicle, your own driver, and your own schedule — exclusively yours, with no fixed departure times and no rushing through stops.
          </p>
          <p className="text-gray-600 leading-relaxed">
            We are based just 5 minutes from Queenstown Airport and operate daily tours and transfers throughout the region — from Milford Sound and Mount Cook to Wanaka, Glenorchy, Arrowtown, and beyond.
          </p>
        </div>
      </section>

      {/* Why Private */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-10">Why Choose Private?</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <Shield className="w-8 h-8 text-blue-600 mb-3" />
              <h3 className="font-semibold text-lg mb-2">Exclusively Your Group</h3>
              <p className="text-gray-600 text-sm">Your group travels alone. Just you, your driver, and your itinerary — no strangers, no waiting, no compromises.</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <Clock className="w-8 h-8 text-blue-600 mb-3" />
              <h3 className="font-semibold text-lg mb-2">Flexible Schedules</h3>
              <p className="text-gray-600 text-sm">Want to stop for an extra photo? Stay longer at a viewpoint? With a private tour, the schedule is yours to adjust.</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <Car className="w-8 h-8 text-blue-600 mb-3" />
              <h3 className="font-semibold text-lg mb-2">Vehicle Options</h3>
              <p className="text-gray-600 text-sm">We offer multiple vehicles to suit your group size and comfort preference — from compact options for couples to larger vehicles for groups of up to 12.</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <Users className="w-8 h-8 text-blue-600 mb-3" />
              <h3 className="font-semibold text-lg mb-2">Local Drivers</h3>
              <p className="text-gray-600 text-sm">All our drivers are Queenstown locals with deep knowledge of the region. They know the best stops, the back roads, and the stories behind every landmark.</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <MapPin className="w-8 h-8 text-blue-600 mb-3" />
              <h3 className="font-semibold text-lg mb-2">Queenstown Based</h3>
              <p className="text-gray-600 text-sm">We operate from Queenstown — just 5 minutes from the airport. All tours depart from and return to Queenstown.</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <CheckCircle className="w-8 h-8 text-blue-600 mb-3" />
              <h3 className="font-semibold text-lg mb-2">Group Pricing</h3>
              <p className="text-gray-600 text-sm">Our tours are priced per vehicle, not per person. The more people in your group, the better the value.</p>
            </div>
          </div>
        </div>
      </section>

      {/* What We Offer */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-6">What We Offer</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-800">Private Guided Tours</p>
                <p className="text-sm text-gray-600">Full-day and half-day private tours to Milford Sound, Mount Cook & Lake Tekapo, Wanaka & Cromwell, Glenorchy, and Queenstown & Arrowtown.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-800">Private Airport Transfers</p>
                <p className="text-sm text-gray-600">Queenstown Airport pickups and drop-offs with meet & greet, luggage assistance, and flight tracking.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-800">Private City-to-City Transfers</p>
                <p className="text-sm text-gray-600">Comfortable transfers between Queenstown, Arrowtown, Wanaka, Cromwell, Te Anau, and other South Island destinations.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Info */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-6">Get in Touch</h2>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">Address</p>
                <p className="font-medium text-gray-800">3/259 Hawthorn Drive, Frankton, Queenstown</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Phone</p>
                <p className="font-medium text-gray-800">+64 27 705 0258</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">WhatsApp</p>
                <p className="font-medium text-gray-800">+64 27 705 0258</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Support</p>
                <p className="font-medium text-gray-800">+64 27 238 6025</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Email</p>
                <p className="font-medium text-gray-800">Hello@guidednz.com</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 px-4 bg-slate-800 text-white text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold mb-3">Ready to Explore?</h2>
          <p className="text-gray-300 mb-6">
            Browse our private tours or book a transfer. All services are 100% private and priced per group.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8"
              onClick={() => navigate("/guided-tours")}
            >
              View Private Tours
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-white border-white hover:bg-white hover:text-slate-800 px-8"
              onClick={() => navigate("/private-transfers")}
            >
              View Transfers
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
