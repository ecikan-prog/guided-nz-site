import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Phone, MessageCircle, Globe, Mail, Car, Compass, Navigation, Star, ExternalLink } from "lucide-react";
import { Helmet } from "react-helmet-async";

export default function BusinessCard() {
  const whatsappUrl = "https://wa.me/64277050258?text=Hi%2C%20I'd%20like%20to%20enquire%20about%20your%20services.";
  const googleReviewsUrl = "https://www.google.com/search?q=Guided+NZ+Tours+Queenstown+reviews";

  return (
    <>
      <Helmet>
        <title>Erman Cikan - Guided NZ Tours & Rentals | Digital Business Card</title>
        <meta name="description" content="Erman Cikan, Managing Director at Guided NZ Tours & Rentals. Premium private tours, transfers, and car rentals in Queenstown, New Zealand." />
      </Helmet>

      {/* Full-height container with background gradient overlay */}
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex flex-col">
        {/* Background image with overlay */}
        <div
          className="absolute inset-0 opacity-30 mix-blend-overlay"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&h=800&fit=crop')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />

        {/* Content wrapper */}
        <div className="relative z-10 flex-1 flex flex-col">
          {/* Header Section */}
          <div className="pt-8 px-4 sm:px-6 text-center">
            {/* Logo/Brand */}
            <div className="mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg">
                <Compass className="w-8 h-8 text-white" />
              </div>
            </div>

            {/* Name & Title */}
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-2 tracking-tight">
              Erman Cikan
            </h1>
            <p className="text-lg sm:text-xl text-blue-300 font-semibold mb-1">
              Managing Director
            </p>
            <p className="text-base sm:text-lg text-gray-300 mb-8">
              Guided NZ Tours & Rentals
            </p>

            {/* Tagline */}
            <p className="text-sm sm:text-base text-gray-400 max-w-md mx-auto mb-8 italic">
              Premium private tours, transfers & luxury car rentals in Queenstown
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="px-4 sm:px-6 mb-8">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 max-w-lg mx-auto">
              {/* Call Now */}
              <a href="tel:+64277050258">
                <Button
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-6 rounded-lg shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <Phone className="w-5 h-5" />
                  <span className="hidden sm:inline">Call Now</span>
                  <span className="sm:hidden">Call</span>
                </Button>
              </a>

              {/* WhatsApp */}
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <Button
                  className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold py-6 rounded-lg shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span className="hidden sm:inline">WhatsApp</span>
                  <span className="sm:hidden">Chat</span>
                </Button>
              </a>

              {/* Email */}
              <a href="mailto:hello@guidednz.com">
                <Button
                  className="w-full bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-semibold py-6 rounded-lg shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <Mail className="w-5 h-5" />
                  <span className="hidden sm:inline">Email</span>
                  <span className="sm:hidden">Mail</span>
                </Button>
              </a>

              {/* Website */}
              <a href="https://www.guidednz.com" target="_blank" rel="noopener noreferrer">
                <Button
                  className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold py-6 rounded-lg shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <Globe className="w-5 h-5" />
                  <span className="hidden sm:inline">Website</span>
                  <span className="sm:hidden">Web</span>
                </Button>
              </a>
            </div>
          </div>

          {/* Services Section */}
          <div className="px-4 sm:px-6 mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-white text-center mb-6">
              Our Services
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
              {/* Car Rentals */}
              <Card className="bg-white/10 backdrop-blur-sm border border-white/20 p-6 text-center hover:bg-white/15 transition-all duration-200 transform hover:scale-105">
                <div className="flex justify-center mb-3">
                  <Car className="w-8 h-8 text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Car Rentals</h3>
                <p className="text-sm text-gray-300">Luxury vehicles for your adventure</p>
              </Card>

              {/* Private Tours */}
              <Card className="bg-white/10 backdrop-blur-sm border border-white/20 p-6 text-center hover:bg-white/15 transition-all duration-200 transform hover:scale-105">
                <div className="flex justify-center mb-3">
                  <Compass className="w-8 h-8 text-amber-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Private Tours</h3>
                <p className="text-sm text-gray-300">Personalized Queenstown experiences</p>
              </Card>

              {/* Airport Transfers */}
              <Card className="bg-white/10 backdrop-blur-sm border border-white/20 p-6 text-center hover:bg-white/15 transition-all duration-200 transform hover:scale-105">
                <div className="flex justify-center mb-3">
                  <Navigation className="w-8 h-8 text-green-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Transfers</h3>
                <p className="text-sm text-gray-300">Professional airport & city transfers</p>
              </Card>
            </div>
          </div>

          {/* Conversion Buttons */}
          <div className="px-4 sm:px-6 mb-8">
            <div className="max-w-lg mx-auto space-y-3">
              {/* Book a Car */}
              <a href="/car-rentals">
                <Button className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-6 rounded-lg shadow-lg transition-all duration-200 text-lg">
                  Book a Car
                </Button>
              </a>

              {/* View Tours */}
              <a href="/guided-tours">
                <Button className="w-full bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold py-6 rounded-lg shadow-lg transition-all duration-200 text-lg">
                  View Tours
                </Button>
              </a>

              {/* Enquire on WhatsApp */}
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <Button className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-6 rounded-lg shadow-lg transition-all duration-200 text-lg">
                  Enquire on WhatsApp
                </Button>
              </a>
            </div>
          </div>

          {/* Social Proof Section */}
          <div className="px-4 sm:px-6 mb-8">
            <Card className="bg-white/10 backdrop-blur-sm border border-white/20 p-6 max-w-lg mx-auto">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
              </div>
              <p className="text-center text-white font-semibold mb-4">
                5-Star Rated Service in New Zealand
              </p>
              <a href={googleReviewsUrl} target="_blank" rel="noopener noreferrer">
                <Button className="w-full bg-white/20 hover:bg-white/30 text-white font-semibold py-3 rounded-lg transition-all duration-200 flex items-center justify-center gap-2">
                  View Google Reviews
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </a>
            </Card>
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Footer */}
          <div className="px-4 sm:px-6 py-8 border-t border-white/10 text-center">
            <p className="text-white font-semibold mb-1">Guided NZ Tours & Rentals</p>
            <p className="text-gray-400 text-sm mb-4">hello@guidednz.com | +64 27 705 0258</p>
            <p className="text-gray-500 text-xs">
              Queenstown, New Zealand • Premium Private Tours & Luxury Car Rentals
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
