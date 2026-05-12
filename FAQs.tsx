import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ChevronDown, Phone, Mail, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBooking } from "@/contexts/BookingContext";
import SEO from "@/components/SEO";

const FAQ_CATEGORIES = [
  {
    category: "Private Tours",
    icon: "🗺️",
    faqs: [
      {
        q: "What makes your tours 'private'?",
        a: "Every tour is exclusively for your group — no strangers, no shared coaches, no fixed departure times. You book the vehicle and guide for your group only, giving you complete flexibility over the pace, stops, and schedule.",
      },
      {
        q: "How many people can join a private tour?",
        a: "Our vehicles accommodate groups of 1–12 passengers. For groups of 1–4, we typically use a luxury SUV (Jaguar F-Pace or Mercedes V-Class). For groups of 5–7, we use a 7-seater people mover. For groups of 8–12, we use the Toyota HiAce Commuter van.",
      },
      {
        q: "Can I customise the tour itinerary?",
        a: "Absolutely. All our tours can be tailored to your interests, fitness level, and pace. Want to spend more time at a particular viewpoint, add a lunch stop, or skip certain attractions? Just let us know when booking.",
      },
      {
        q: "Do you offer tours in languages other than English?",
        a: "Our guides primarily operate in English. If you require a guide in another language, please contact us in advance and we'll do our best to accommodate your request.",
      },
      {
        q: "What happens if the weather is bad?",
        a: "New Zealand weather can be unpredictable, especially in alpine areas. We monitor conditions closely and will advise you of any significant issues. In rare cases where safety is a concern (e.g., road closures), we'll work with you to reschedule or adjust the itinerary.",
      },
      {
        q: "Are your tours suitable for children?",
        a: "Yes — private tours are ideal for families with children. We can adjust the pace, include child-friendly stops, and ensure the vehicle has appropriate child seats if required (please request at booking).",
      },
    ],
  },
  {
    category: "Private Transfers",
    icon: "🚗",
    faqs: [
      {
        q: "Do you offer airport transfers?",
        a: "Yes. We provide private transfers to and from Queenstown Airport (ZQN) at any time of day or night. Your driver will be waiting in the arrivals hall with a name sign.",
      },
      {
        q: "How far in advance should I book a transfer?",
        a: "We recommend booking at least 24–48 hours in advance, though we can often accommodate last-minute requests. For peak season (December–February and ski season June–August), earlier booking is strongly advised.",
      },
      {
        q: "Do you offer transfers to ski fields?",
        a: "Yes — we provide daily transfers to Coronet Peak, The Remarkables, and Cardrona Alpine Resort. Our vehicles are equipped for mountain driving in all weather conditions.",
      },
      {
        q: "Can you accommodate large groups for transfers?",
        a: "Yes. For groups larger than 7 passengers, we use our 12-seater Toyota HiAce Commuter. For very large groups, please contact us to discuss multi-vehicle arrangements.",
      },
      {
        q: "What if my flight is delayed?",
        a: "We monitor all incoming flights in real time. If your flight is delayed, your driver will adjust their arrival time accordingly at no extra charge. Please ensure you provide your flight number at booking.",
      },
    ],
  },
  {
    category: "Booking & Payment",
    icon: "💳",
    faqs: [
      {
        q: "How do I book a tour or transfer?",
        a: "You can book directly through our website using the 'Book Now' button, or contact us by phone or email. We'll confirm your booking within a few hours and send you a booking confirmation with all the details.",
      },
      {
        q: "What payment methods do you accept?",
        a: "We accept all major credit and debit cards (Visa, Mastercard, American Express) through our secure online payment system. We also accept bank transfers for advance bookings.",
      },
      {
        q: "Is a deposit required?",
        a: "For most bookings, a 20–30% deposit is required at the time of booking to secure your date. The remaining balance is due 7 days before your tour or transfer.",
      },
      {
        q: "Are prices in NZD?",
        a: "Yes, all prices on our website are in New Zealand Dollars (NZD). Your bank or card provider will handle the currency conversion at the prevailing exchange rate.",
      },
      {
        q: "Do you charge extra for luggage?",
        a: "No — standard luggage is included in all tour and transfer prices. If you have oversized equipment (e.g., ski bags, surfboards, or bicycles), please mention this at booking so we can ensure the right vehicle.",
      },
    ],
  },
  {
    category: "Cancellation Policy",
    icon: "📋",
    faqs: [
      {
        q: "What is your cancellation policy?",
        a: "Cancellations made more than 7 days before the tour date receive a full refund. Cancellations 3–7 days before receive a 50% refund. Cancellations less than 48 hours before the tour are non-refundable. We understand that plans change — please contact us as early as possible if you need to cancel.",
      },
      {
        q: "Can I reschedule my booking?",
        a: "Yes — we're happy to reschedule your booking free of charge if you give us at least 48 hours' notice. Subject to availability.",
      },
      {
        q: "What if Guided NZ cancels the tour?",
        a: "In the rare event that we need to cancel (e.g., due to severe weather or unforeseen circumstances), you will receive a full refund or the option to reschedule at no extra cost.",
      },
    ],
  },
  {
    category: "Vehicles & Safety",
    icon: "🚙",
    faqs: [
      {
        q: "What vehicles do you use?",
        a: "Our fleet includes the Mercedes V-Class (7 seats), Toyota HiAce Commuter (12 seats), Jaguar F-Pace (4 seats), Nissan Elgrand (7 seats), Nissan X-Trail (5 seats), Honda Odyssey (7 seats), and Holden Equinox (5 seats). All vehicles are regularly serviced and fully insured.",
      },
      {
        q: "Are your drivers licensed and insured?",
        a: "Yes. All our drivers hold valid New Zealand driver's licences appropriate for the vehicle class, and all vehicles carry comprehensive insurance. Our drivers are experienced in alpine and rural driving conditions.",
      },
      {
        q: "Are child seats available?",
        a: "Yes — child seats and booster seats are available on request at no extra charge. Please specify the age and weight of children when booking so we can provide the correct seat.",
      },
      {
        q: "Are your vehicles accessible for passengers with mobility needs?",
        a: "Please contact us directly to discuss your specific requirements. We'll do our best to accommodate passengers with mobility needs and can advise on the most suitable vehicle and tour options.",
      },
    ],
  },
  {
    category: "Car Rentals",
    icon: "🔑",
    faqs: [
      {
        q: "What is the minimum rental period?",
        a: "Our minimum rental period is 1 day. Multi-day rentals are available and often offer better daily rates.",
      },
      {
        q: "Do you offer free airport pickup for rentals?",
        a: "Yes — free Queenstown Airport pickup is available for all rental bookings. Drop-off is also available at the airport.",
      },
      {
        q: "What documents do I need to rent a car?",
        a: "You'll need a valid driver's licence from your home country (with an English translation if not in English), a passport, and a credit card for the security bond.",
      },
      {
        q: "Is insurance included in the rental price?",
        a: "Basic third-party insurance is included. Comprehensive coverage with reduced excess is available as an add-on. Please review our Insurance & Bond Policy on the rental site for full details.",
      },
      {
        q: "Can I drive to Milford Sound or other remote areas?",
        a: "Most of our rental vehicles are suitable for sealed roads. For gravel roads or remote areas, please check our Vehicle Use Road Restrictions policy or contact us for advice on the most suitable vehicle.",
      },
    ],
  },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-gray-100 last:border-0">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-start justify-between gap-4 py-4 text-left group"
      >
        <span className={`text-sm md:text-base font-medium leading-snug transition-colors ${open ? "text-[#1e3a5f]" : "text-gray-800 group-hover:text-[#1e3a5f]"}`}>
          {q}
        </span>
        <ChevronDown
          className={`w-5 h-5 flex-shrink-0 mt-0.5 transition-all duration-200 ${open ? "rotate-180 text-[#1e3a5f]" : "text-gray-400"}`}
        />
      </button>
      {open && (
        <div className="pb-4 pr-8">
          <p className="text-gray-600 text-sm md:text-base leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  );
}

export default function FAQs() {
  const { openBooking } = useBooking();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const displayed = activeCategory
    ? FAQ_CATEGORIES.filter((c) => c.category === activeCategory)
    : FAQ_CATEGORIES;

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title="FAQs | Guided NZ Tours & Transfers Queenstown"
        description="Answers to common questions about Guided NZ private tours, transfers, ski shuttles, car rentals, booking, payment, and cancellation policies in Queenstown, NZ."
        path="/faqs"
        keywords="Queenstown tour FAQ, private tour questions, transfer booking FAQ, ski transfer questions, Queenstown tour cancellation policy, group tour NZ"
      />
      <Navbar />

      {/* Hero */}
      <section className="pt-16 bg-gradient-to-br from-[#1e3a5f] to-[#2d5a8e] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-18 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Frequently Asked Questions</h1>
          <p className="text-blue-100 text-lg max-w-2xl mx-auto">
            Everything you need to know about our private tours, transfers, car rentals, and booking process.
          </p>
        </div>
      </section>

      {/* Category filter */}
      <section className="bg-white border-b border-gray-100 sticky top-16 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <button
              onClick={() => setActiveCategory(null)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeCategory === null
                  ? "bg-[#1e3a5f] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              All Topics
            </button>
            {FAQ_CATEGORIES.map((c) => (
              <button
                key={c.category}
                onClick={() => setActiveCategory(c.category === activeCategory ? null : c.category)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  activeCategory === c.category
                    ? "bg-[#1e3a5f] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <span>{c.icon}</span>
                <span>{c.category}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ sections */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-8">
        {displayed.map((cat) => (
          <div key={cat.category} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-50 flex items-center gap-3">
              <span className="text-2xl">{cat.icon}</span>
              <h2 className="text-lg font-bold text-gray-900">{cat.category}</h2>
              <span className="ml-auto text-xs text-gray-400 bg-gray-50 rounded-full px-2.5 py-0.5">
                {cat.faqs.length} questions
              </span>
            </div>
            <div className="px-6">
              {cat.faqs.map((faq) => (
                <FAQItem key={faq.q} q={faq.q} a={faq.a} />
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Still have questions */}
      <section className="bg-gradient-to-br from-[#1e3a5f] to-[#2d5a8e] text-white py-14">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <MessageCircle className="w-10 h-10 mx-auto mb-4 text-blue-200" />
          <h2 className="text-2xl md:text-3xl font-bold mb-3">Still Have Questions?</h2>
          <p className="text-blue-100 mb-8 text-lg">
            Our team is happy to help. Get in touch and we'll answer any questions you have.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="bg-white text-[#1e3a5f] hover:bg-gray-100 font-semibold px-8"
              onClick={() => openBooking()}
            >
              Book a Tour
            </Button>
            <a
              href="tel:+6427705025"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-8 py-3 rounded-lg transition-colors border border-white/20 text-base"
            >
              <Phone className="w-4 h-4" />
              +64 27 705 0258
            </a>
            <a
              href="mailto:info@guidednz.com"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-8 py-3 rounded-lg transition-colors border border-white/20 text-base"
            >
              <Mail className="w-4 h-4" />
              Email Us
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
