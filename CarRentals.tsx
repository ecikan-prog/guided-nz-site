import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import SEO from "@/components/SEO";
import {
  Users,
  Briefcase,
  Fuel,
  Settings2,
  Wind,
  Mountain,
  Leaf,
  Zap,
  ExternalLink,
  Phone,
  Star,
  Shield,
  MapPin,
} from "lucide-react";

const CDN = "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu";

const CARS = [
  {
    name: "Toyota Aqua 2015 Hybrid",
    category: "Standard Car",
    price: 70,
    seats: 5,
    luggage: 2,
    year: 2015,
    transmission: "Automatic",
    fuel: "Hybrid",
    ac: true,
    fwd: false,
    photo: `${CDN}/toyota-aqua-2015-hybrid_403d4d70.webp`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=8",
    description: "Economical and compact hybrid — ideal for city trips and short getaways. Excellent fuel economy.",
    badge: "Best Value",
    badgeColor: "bg-green-100 text-green-800",
  },
  {
    name: "Toyota Aqua 2017 Hybrid",
    category: "Standard Car",
    price: 80,
    seats: 5,
    luggage: 2,
    year: 2017,
    transmission: "Automatic",
    fuel: "Hybrid",
    ac: true,
    fwd: false,
    photo: `${CDN}/toyota-aqua-2017-hybrid_5679f366.webp`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=16",
    description: "Newer model hybrid with Bluetooth connectivity. Perfect for solo travellers and couples.",
    badge: null,
    badgeColor: "",
  },
  {
    name: "Kia Cerato 2015",
    category: "Standard Car",
    price: 95,
    seats: 5,
    luggage: 3,
    year: 2015,
    transmission: "Automatic",
    fuel: "Petrol",
    ac: true,
    fwd: false,
    photo: `${CDN}/kia-cerato-2015_c8d73c53.jpg`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=19",
    description: "Reliable and spacious sedan with a roomy boot. Great for families and longer road trips.",
    badge: null,
    badgeColor: "",
  },
  {
    name: "Holden Cruz S 2015",
    category: "Standard Car",
    price: 110,
    seats: 5,
    luggage: 3,
    year: 2015,
    transmission: "Automatic",
    fuel: "Petrol",
    ac: true,
    fwd: false,
    photo: `${CDN}/holden-cruz-s-2015_2bbb251f.webp`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=17",
    description: "Sporty and comfortable sedan. Smooth highway driving with modern interior features.",
    badge: null,
    badgeColor: "",
  },
  {
    name: "Honda Shuttle 2020 Hybrid",
    category: "Standard Car",
    price: 150,
    seats: 5,
    luggage: 3,
    year: 2020,
    transmission: "Automatic",
    fuel: "Hybrid",
    ac: true,
    fwd: false,
    photo: `${CDN}/honda-shuttle-2020-hybrid_1decd333.webp`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=21",
    description: "Modern hybrid wagon with a spacious interior. Fuel-efficient and comfortable for longer journeys.",
    badge: "New Model",
    badgeColor: "bg-blue-100 text-blue-800",
  },
  {
    name: "Subaru Impreza 2016 4X4",
    category: "Standard Car",
    price: 150,
    seats: 5,
    luggage: 3,
    year: 2016,
    transmission: "Automatic",
    fuel: "Petrol",
    ac: true,
    fwd: true,
    photo: `${CDN}/subaru-impreza-2016-4x4_eaab811e.webp`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=10",
    description: "All-wheel drive for confident driving on mountain roads and snowy conditions.",
    badge: "AWD",
    badgeColor: "bg-orange-100 text-orange-800",
  },
  {
    name: "Ford EcoSport 2019 4x4",
    category: "Standard SUV",
    price: 145,
    seats: 5,
    luggage: 3,
    year: 2019,
    transmission: "Automatic",
    fuel: "Petrol",
    ac: true,
    fwd: true,
    photo: `${CDN}/ford-ecosport-2019-4x4_d92fb3bd.webp`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=18",
    description: "Compact SUV with 4WD capability. Perfect for exploring scenic routes and off-the-beaten-path destinations.",
    badge: "4WD",
    badgeColor: "bg-orange-100 text-orange-800",
  },
  {
    name: "Haval H6 2020",
    category: "Standard SUV",
    price: 175,
    seats: 5,
    luggage: 3,
    year: 2020,
    transmission: "Automatic",
    fuel: "Petrol",
    ac: true,
    fwd: false,
    photo: `${CDN}/haval-h6-2020_839577f3.webp`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=23",
    description: "Modern and spacious SUV with a stylish interior. Ideal for families and small groups.",
    badge: null,
    badgeColor: "",
  },
  {
    name: "Nissan X-trail 2021 4X4",
    category: "Standard SUV",
    price: 175,
    seats: 5,
    luggage: 3,
    year: 2021,
    transmission: "Automatic",
    fuel: "Petrol",
    ac: true,
    fwd: true,
    photo: `${CDN}/nissan-x-trail-2021-4x4_3ceb3d19.webp`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=2",
    description: "2021 model with advanced tech and 4WD. Spacious and adventure-ready for NZ road trips.",
    badge: "Popular",
    badgeColor: "bg-purple-100 text-purple-800",
  },
  {
    name: "Holden Equinox 2018 4X4",
    category: "Standard SUV",
    price: 175,
    seats: 5,
    luggage: 3,
    year: 2018,
    transmission: "Automatic",
    fuel: "Petrol",
    ac: true,
    fwd: true,
    photo: `${CDN}/holden-equinox-2018-4x4_392ecb00.webp`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=3",
    description: "Stylish and practical 4WD SUV. Smooth city driving and confident on mountain roads.",
    badge: null,
    badgeColor: "",
  },
  {
    name: "Holden Captive 2018 4x4",
    category: "Standard SUV",
    price: 175,
    seats: 5,
    luggage: 3,
    year: 2018,
    transmission: "Automatic",
    fuel: "Diesel",
    ac: true,
    fwd: true,
    photo: `${CDN}/holden-captive-2018-4x4_33a0ddfb.jpg`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=1",
    description: "Reliable diesel 4WD SUV. Comfortable for all adventures with excellent towing capability.",
    badge: "Diesel",
    badgeColor: "bg-gray-100 text-gray-800",
  },
  {
    name: "Honda Odyssey 2015 MPV",
    category: "Standard Van",
    price: 145,
    seats: 7,
    luggage: 4,
    year: 2015,
    transmission: "Automatic",
    fuel: "Petrol",
    ac: true,
    fwd: false,
    photo: `${CDN}/honda-odyssey-2015-mpv_7260e022.jpg`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=20",
    description: "Spacious 7-seater people mover. Perfect for families and groups with generous luggage space.",
    badge: "7 Seater",
    badgeColor: "bg-teal-100 text-teal-800",
  },
  {
    name: "Nissan Lafesta 2016",
    category: "Standard Van",
    price: 145,
    seats: 7,
    luggage: 4,
    year: 2016,
    transmission: "Automatic",
    fuel: "Petrol",
    ac: true,
    fwd: false,
    photo: `${CDN}/nissan-lafesta-2016_d9f4c96c.jpg`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=13",
    description: "Comfortable 7-seater MPV with sliding doors. Great for group travel around Queenstown.",
    badge: "7 Seater",
    badgeColor: "bg-teal-100 text-teal-800",
  },
  {
    name: "Toyota Alphard 2010 MPV",
    category: "Standard Van",
    price: 150,
    seats: 8,
    luggage: 4,
    year: 2010,
    transmission: "Automatic",
    fuel: "Petrol",
    ac: true,
    fwd: false,
    photo: `${CDN}/toyota-alphard-2010-mpv_bf650538.jpg`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=22",
    description: "Premium 8-seater people mover with a luxurious cabin. Ideal for larger families and groups.",
    badge: "8 Seater",
    badgeColor: "bg-teal-100 text-teal-800",
  },
  {
    name: "Nissan Elgrand 2012",
    category: "Standard Van",
    price: 185,
    seats: 8,
    luggage: 4,
    year: 2012,
    transmission: "Automatic",
    fuel: "Petrol",
    ac: true,
    fwd: false,
    photo: `${CDN}/nissan-elgrand-2012_00534159.webp`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=11",
    description: "Spacious and family-friendly van with versatile seating. Smooth ride for long journeys.",
    badge: "8 Seater",
    badgeColor: "bg-teal-100 text-teal-800",
  },
  {
    name: "LDV V80 2017",
    category: "Standard Van",
    price: 175,
    seats: 11,
    luggage: 4,
    year: 2017,
    transmission: "Automatic",
    fuel: "Diesel",
    ac: true,
    fwd: false,
    photo: `${CDN}/ldv-v80-2017_96533eb1.webp`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=14",
    description: "11-seater diesel van — perfect for large groups, tour parties, and airport transfers.",
    badge: "11 Seater",
    badgeColor: "bg-teal-100 text-teal-800",
  },
  {
    name: "Jaguar F Pace 2017 Diesel",
    category: "Luxury SUV",
    price: 245,
    seats: 5,
    luggage: 3,
    year: 2017,
    transmission: "Automatic",
    fuel: "Diesel",
    ac: true,
    fwd: true,
    photo: `${CDN}/jaguar-f-pace-2017-diesel-luxury_60b7ca62.webp`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=15",
    description: "Luxury performance SUV with premium interior. Sporty handling meets sophisticated comfort.",
    badge: "Luxury",
    badgeColor: "bg-yellow-100 text-yellow-800",
  },
  {
    name: "Mercedes Benz V250 2019",
    category: "Premium Van",
    price: 260,
    seats: 7,
    luggage: 4,
    year: 2019,
    transmission: "Automatic",
    fuel: "Diesel",
    ac: true,
    fwd: false,
    photo: `${CDN}/mercedes-benz-v250-class-luxury-2019_ff07d60e.webp`,
    bookingUrl: "https://guidednzrentals.com/cars/?view=cardetails&carid=4",
    description: "Executive luxury van with first-class comfort. Ideal for VIP transfers and special occasions.",
    badge: "Premium",
    badgeColor: "bg-yellow-100 text-yellow-800",
  },
];

const CATEGORY_ORDER = ["Standard Car", "Standard SUV", "Standard Van", "Luxury SUV", "Premium Van"];

function FuelIcon({ fuel }: { fuel: string }) {
  if (fuel === "Hybrid") return <Leaf className="w-4 h-4 text-green-600" />;
  if (fuel === "Electric") return <Zap className="w-4 h-4 text-blue-500" />;
  return <Fuel className="w-4 h-4 text-gray-500" />;
}

function CarCard({ car }: { car: (typeof CARS)[0] }) {
  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col group border border-gray-100">
      {/* Photo */}
      <div className="relative overflow-hidden bg-gray-50 h-52">
        <img
          src={car.photo}
          alt={car.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {car.badge && (
          <span className={`absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full ${car.badgeColor}`}>
            {car.badge}
          </span>
        )}
        <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-[#1e3a5f] text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
          {car.category}
        </span>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1 gap-3">
        <div>
          <h3 className="font-bold text-gray-900 text-lg leading-tight">{car.name}</h3>
          <p className="text-gray-500 text-sm mt-1 line-clamp-2">{car.description}</p>
        </div>

        {/* Feature icons */}
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Users className="w-4 h-4 text-[#1e3a5f] flex-shrink-0" />
            <span>{car.seats} Passengers</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Briefcase className="w-4 h-4 text-[#1e3a5f] flex-shrink-0" />
            <span>{car.luggage}x Luggage</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Settings2 className="w-4 h-4 text-[#1e3a5f] flex-shrink-0" />
            <span>{car.transmission}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <FuelIcon fuel={car.fuel} />
            <span>{car.fuel}</span>
          </div>
          {car.ac && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Wind className="w-4 h-4 text-[#1e3a5f] flex-shrink-0" />
              <span>Air Conditioning</span>
            </div>
          )}
          {car.fwd && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Mountain className="w-4 h-4 text-[#1e3a5f] flex-shrink-0" />
              <span>4WD / AWD</span>
            </div>
          )}
        </div>

        {/* Price + CTA */}
        <div className="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
          <div>
            <span className="text-xs text-gray-400 block">Starting from</span>
            <span className="text-2xl font-bold text-[#1e3a5f]">NZD ${car.price}</span>
            <span className="text-xs text-gray-400"> /day</span>
          </div>
          <a
            href={car.bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-[#1e3a5f] hover:bg-[#16304f] text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors"
          >
            Book Now
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}

export default function CarRentals() {
  const grouped = CATEGORY_ORDER.reduce((acc, cat) => {
    const cars = CARS.filter((c) => c.category === cat);
    if (cars.length) acc.push({ category: cat, cars });
    return acc;
  }, [] as { category: string; cars: typeof CARS }[]);

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title="Car Rentals Queenstown | 18 Vehicles from $70/day | Guided NZ Rentals"
        description="Rent a car in Queenstown from $70/day. 18 vehicles including hybrids, SUVs, 7-seaters & luxury vans. Book online at Guided NZ Rentals."
        path="/car-rentals"
        keywords="car rental Queenstown, hire car Queenstown, self drive NZ, Queenstown car hire, rent a car New Zealand, SUV rental Queenstown, people mover hire Queenstown, luxury car rental NZ"
      />
      <Navbar />

      {/* Hero */}
      <section className="pt-16 bg-gradient-to-br from-[#1e3a5f] to-[#2d5a8e] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-4">
              <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/20">
                Queenstown, New Zealand
              </Badge>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
              Rental Cars in Queenstown
            </h1>
            <p className="text-blue-100 text-lg md:text-xl mb-8 leading-relaxed">
              Choose from our fleet of 18 vehicles — from economical hybrids to luxury SUVs and large group vans.
              Free airport pickup available. Secure online booking.
            </p>
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2 bg-white/10 rounded-full px-4 py-2">
                <MapPin className="w-4 h-4" />
                <span>Free Queenstown Airport Pickup</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 rounded-full px-4 py-2">
                <Shield className="w-4 h-4" />
                <span>Fully Insured Vehicles</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 rounded-full px-4 py-2">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span>Rated 4.9 on Google</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 rounded-full px-4 py-2">
                <Phone className="w-4 h-4" />
                <span>+64 27 705 0258</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cars by category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-14">
        {grouped.map(({ category, cars }) => (
          <div key={category}>
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-2xl font-bold text-gray-900">{category}s</h2>
              <span className="text-sm text-gray-500 bg-gray-100 rounded-full px-3 py-0.5">
                {cars.length} vehicle{cars.length !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {cars.map((car) => (
                <CarCard key={car.name} car={car} />
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* CTA Banner */}
      <section className="bg-[#1e3a5f] text-white py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-3">Need Help Choosing?</h2>
          <p className="text-blue-100 mb-6 text-lg">
            Call us and we'll help you find the perfect vehicle for your trip.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="tel:+6427705025"
              className="inline-flex items-center justify-center gap-2 bg-white text-[#1e3a5f] font-semibold px-6 py-3 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Phone className="w-4 h-4" />
              +64 27 705 0258
            </a>
            <a
              href="https://guidednzrentals.com/cars/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-3 rounded-lg transition-colors border border-white/20"
            >
              <ExternalLink className="w-4 h-4" />
              View Full Rental Site
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
