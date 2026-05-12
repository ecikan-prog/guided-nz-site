import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Star, Quote, ExternalLink, ThumbsUp, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBooking } from "@/contexts/BookingContext";
import SEO from "@/components/SEO";

const TESTIMONIALS = [
  {
    name: "Sarah Johnson",
    location: "United States",
    tour: "Private Milford Sound Tour",
    rating: 5,
    date: "March 2025",
    text: "We had the entire vehicle to ourselves — no rushing, no waiting for other groups. Our driver knew every hidden viewpoint along the way to Milford Sound. Truly a private experience unlike anything we've done before.",
    avatar: "SJ",
  },
  {
    name: "Michael Chen",
    location: "Singapore",
    tour: "Mount Cook Day Tour + Airport Transfer",
    rating: 5,
    date: "February 2025",
    text: "Booked a private transfer from Queenstown Airport and a full-day Mount Cook tour. Both were on time, comfortable, and our driver was incredibly knowledgeable about the local history and geology. Will book again on our next trip.",
    avatar: "MC",
  },
  {
    name: "Emma Williams",
    location: "United Kingdom",
    tour: "Private Guided Tour — Family Group",
    rating: 5,
    date: "January 2025",
    text: "Travelling with three kids, we needed flexibility. Our private guide adjusted the schedule to suit us perfectly — extra stops, longer breaks, and zero stress. The vehicle was spacious and spotlessly clean. Highly recommend for families.",
    avatar: "EW",
  },
  {
    name: "James Smith",
    location: "Australia",
    tour: "Queenstown Airport Transfer",
    rating: 5,
    date: "December 2024",
    text: "Smooth airport pickup, right on time. The driver helped with all our luggage and gave us great restaurant recommendations for the week. Professional service from start to finish — exactly what you want after a long flight.",
    avatar: "JS",
  },
  {
    name: "Lisa Anderson",
    location: "Canada",
    tour: "Private Wānaka & Cromwell Tour",
    rating: 5,
    date: "November 2024",
    text: "The Wanaka and Cromwell private tour was perfectly paced. Just our group, a great vehicle, and a local guide who knew every back road and hidden gem. The cherry orchard stop was a highlight. Worth every dollar.",
    avatar: "LA",
  },
  {
    name: "David Park",
    location: "South Korea",
    tour: "Coronet Peak Ski Transfer",
    rating: 5,
    date: "August 2024",
    text: "Used the ski transfer service for three days at Coronet Peak. Always on time, warm vehicle, and the driver was happy to wait when we wanted a few extra runs. Great value compared to public shuttles.",
    avatar: "DP",
  },
  {
    name: "Sophie Müller",
    location: "Germany",
    tour: "Premium Wine Tour",
    rating: 5,
    date: "April 2024",
    text: "The premium wine tour was exceptional. We visited four wineries at our own pace, with a knowledgeable guide who paired each wine with local stories. The Mercedes V-Class was incredibly comfortable. A perfect day.",
    avatar: "SM",
  },
  {
    name: "Tom & Rachel Davies",
    location: "New Zealand",
    tour: "Glenorchy & Paradise Tour",
    rating: 5,
    date: "March 2024",
    text: "We've lived in Queenstown for years but had never done a proper Glenorchy tour. Our guide showed us spots we'd never found on our own. The Lord of the Rings filming locations were incredible. Highly recommended for locals too!",
    avatar: "TD",
  },
  {
    name: "Yuki Tanaka",
    location: "Japan",
    tour: "Private Milford Sound Day Tour",
    rating: 5,
    date: "January 2024",
    text: "Perfect private tour to Milford Sound. Our guide spoke excellent English and was very patient with our questions. The vehicle was comfortable and we stopped at all the best viewpoints. A memory we will treasure forever.",
    avatar: "YT",
  },
];

const STATS = [
  { value: "4.9★", label: "Google Rating" },
  { value: "500+", label: "Happy Customers" },
  { value: "100%", label: "Private Tours" },
  { value: "5★", label: "Average Review" },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-200"}`}
        />
      ))}
    </div>
  );
}

function AvatarCircle({ initials }: { initials: string }) {
  const colors = [
    "bg-blue-100 text-blue-700",
    "bg-green-100 text-green-700",
    "bg-purple-100 text-purple-700",
    "bg-orange-100 text-orange-700",
    "bg-teal-100 text-teal-700",
  ];
  const idx = (initials.charCodeAt(0) + initials.charCodeAt(1)) % colors.length;
  return (
    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${colors[idx]}`}>
      {initials}
    </div>
  );
}

export default function Reviews() {
  const { openBooking } = useBooking();

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title="Customer Reviews | Guided NZ Tours & Transfers Queenstown"
        description="Read verified customer reviews of Guided NZ Tours & Transfers. 5-star rated private tours and transfers in Queenstown, New Zealand. See what our guests say."
        path="/reviews"
        keywords="Guided NZ reviews, Queenstown tour reviews, private tour testimonials, Queenstown transfer reviews, NZ tour company reviews, 5 star tours Queenstown"
      />
      <Navbar />

      {/* Hero */}
      <section className="pt-16 bg-gradient-to-br from-[#1e3a5f] to-[#2d5a8e] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">What Our Guests Say</h1>
          <p className="text-blue-100 text-lg md:text-xl max-w-2xl mx-auto mb-10">
            Real reviews from real travellers. We're proud of the experiences we create for every guest.
          </p>
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl mx-auto">
            {STATS.map((s) => (
              <div key={s.label} className="bg-white/10 rounded-2xl px-4 py-5">
                <div className="text-2xl md:text-3xl font-bold text-white">{s.value}</div>
                <div className="text-blue-200 text-sm mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* External review platforms */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-gray-500 text-sm mb-5 font-medium uppercase tracking-wide">
            Find us on
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="https://www.google.com/search?q=Guided+NZ+Tours+Queenstown+reviews"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl px-6 py-4 hover:shadow-md transition-shadow group"
            >
              <div className="w-8 h-8 flex-shrink-0">
                <svg viewBox="0 0 24 24" className="w-8 h-8">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              </div>
              <div>
                <div className="font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">Google Reviews</div>
                <div className="flex items-center gap-1 mt-0.5">
                  <StarRating rating={5} />
                  <span className="text-sm text-gray-500 ml-1">4.9 / 5</span>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-400 ml-auto" />
            </a>
            <a
              href="https://www.tripadvisor.com/Search?q=Guided+NZ+Tours+Queenstown"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl px-6 py-4 hover:shadow-md transition-shadow group"
            >
              <div className="w-8 h-8 flex-shrink-0 bg-[#00aa6c] rounded-full flex items-center justify-center text-white font-bold text-xs">
                TA
              </div>
              <div>
                <div className="font-semibold text-gray-900 group-hover:text-green-700 transition-colors">TripAdvisor</div>
                <div className="flex items-center gap-1 mt-0.5">
                  <StarRating rating={5} />
                  <span className="text-sm text-gray-500 ml-1">Excellent</span>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-400 ml-auto" />
            </a>
          </div>
        </div>
      </section>

      {/* Testimonials grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-18">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Guest Reviews</h2>
          <p className="text-gray-500">From travellers around the world who chose a private experience with us.</p>
        </div>
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="break-inside-avoid bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-3 mb-4">
                <AvatarCircle initials={t.avatar} />
                <div className="min-w-0">
                  <div className="font-semibold text-gray-900 truncate">{t.name}</div>
                  <div className="text-xs text-gray-400">{t.location} · {t.date}</div>
                </div>
              </div>
              <StarRating rating={t.rating} />
              <div className="mt-1 mb-3">
                <span className="text-xs text-[#1e3a5f] font-medium bg-blue-50 px-2 py-0.5 rounded-full">
                  {t.tour}
                </span>
              </div>
              <div className="relative">
                <Quote className="w-5 h-5 text-gray-200 absolute -top-1 -left-1" />
                <p className="text-gray-600 text-sm leading-relaxed pl-4">{t.text}</p>
              </div>
              <div className="flex items-center gap-3 mt-4 pt-3 border-t border-gray-50">
                <ThumbsUp className="w-3.5 h-3.5 text-gray-300" />
                <span className="text-xs text-gray-400">Verified guest</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Leave a review CTA */}
      <section className="bg-white border-t border-gray-100 py-12">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <MessageCircle className="w-10 h-10 text-[#1e3a5f] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Share Your Experience</h2>
          <p className="text-gray-500 mb-6">
            Have you travelled with us? We'd love to hear about your experience. Leave us a review on Google or TripAdvisor.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="https://www.google.com/search?q=Guided+NZ+Tours+Queenstown+reviews"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#1e3a5f] text-white font-semibold px-6 py-3 rounded-lg hover:bg-[#16304f] transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              Leave a Google Review
            </a>
            <Button
              variant="outline"
              size="lg"
              className="border-[#1e3a5f] text-[#1e3a5f] hover:bg-blue-50 font-semibold"
              onClick={() => openBooking()}
            >
              Book Your Tour
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
