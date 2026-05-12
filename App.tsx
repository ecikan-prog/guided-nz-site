import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { BookingProvider } from "./contexts/BookingContext";
import GlobalBookingModal from "./components/GlobalBookingModal";
import { Helmet } from "react-helmet-async";
import Home from "./pages/Home";
import GuidedTours from "./pages/GuidedTours";
import PrivateTransfers from "./pages/PrivateTransfers";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import BookingPage from "./pages/BookingPage";
import BookingSuccess from "./pages/BookingSuccess";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLogin from "./pages/admin/AdminLogin";
import CoronetPeak from "./pages/CoronetPeak";
import TheRemarkables from "./pages/TheRemarkables";
import Cardrona from "./pages/Cardrona";
import WineTourStandard from "./pages/WineTourStandard";
import WineTourPremium from "./pages/WineTourPremium";
import OurFleet from "./pages/OurFleet";
import CarRentals from "./pages/CarRentals";
import Accommodation from "./pages/Accommodation";
import Reviews from "./pages/Reviews";
import FAQs from "./pages/FAQs";
import PartnerLogin from "./pages/partner/PartnerLogin";
import PartnerRegister from "./pages/partner/PartnerRegister";
import PartnerDashboard from "./pages/partner/PartnerDashboard";
import BusinessCard from "./pages/BusinessCard";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/guided-tours"} component={GuidedTours} />
      <Route path={"/private-transfers"} component={PrivateTransfers} />
      <Route path={"/about-us"} component={AboutUs} />
      <Route path={"/contact-us"} component={ContactUs} />
      <Route path={"/booking/success"} component={BookingSuccess} />
      <Route path={"/booking/:slug"} component={BookingPage} />
      <Route path={"/ski-transfers/coronet-peak"} component={CoronetPeak} />
      <Route path={"/ski-transfers/the-remarkables"} component={TheRemarkables} />
      <Route path={"/ski-transfers/cardrona"} component={Cardrona} />
      <Route path={"/wine-tours/standard"} component={WineTourStandard} />
      <Route path={"/wine-tours/premium"} component={WineTourPremium} />
      <Route path={"/our-fleet"} component={OurFleet} />
      <Route path={"/car-rentals"} component={CarRentals} />
      <Route path={"/accommodation"} component={Accommodation} />
      <Route path={"/reviews"} component={Reviews} />
      <Route path={"/faqs"} component={FAQs} />
      <Route path={"/partner/login"} component={PartnerLogin} />
      <Route path={"/partner/register"} component={PartnerRegister} />
      <Route path={"/partner/dashboard"} component={PartnerDashboard} />
      <Route path={"/card"} component={BusinessCard} />
      <Route path={"/admin"} component={AdminLogin} />
      <Route path={"/admin/dashboard"} component={AdminDashboard} />
      <Route path={"/admin/:tab"} component={AdminDashboard} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

const LOCAL_BUSINESS_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "TouristInformationCenter",
  "@id": "https://www.guidednz.com/#business",
  name: "Guided NZ Tours & Transfers",
  description: "Queenstown's premier private tour and transfer company. 100% private tours to Milford Sound, Mount Cook, Wanaka, Glenorchy, and ski transfers to Coronet Peak, The Remarkables, and Cardrona.",
  url: "https://www.guidednz.com",
  telephone: "+64277050258",
  email: "Hello@guidednz.com",
  address: {
    "@type": "PostalAddress",
    streetAddress: "3/259 Hawthorn Drive",
    addressLocality: "Frankton",
    addressRegion: "Queenstown",
    postalCode: "9300",
    addressCountry: "NZ",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: -45.0312,
    longitude: 168.6626,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],
      opens: "06:00",
      closes: "22:00",
    },
  ],
  sameAs: [
    "https://www.facebook.com/guidednz",
    "https://www.instagram.com/guidednz",
  ],
  priceRange: "$$",
  currenciesAccepted: "NZD",
  paymentAccepted: "Credit Card, Debit Card, Bank Transfer",
  areaServed: [
    { "@type": "City", name: "Queenstown" },
    { "@type": "City", name: "Wanaka" },
    { "@type": "City", name: "Christchurch" },
    { "@type": "City", name: "Franz Josef" },
  ],
};

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <BookingProvider>
            <Helmet>
              <script type="application/ld+json">
                {JSON.stringify(LOCAL_BUSINESS_SCHEMA)}
              </script>
            </Helmet>
            <Toaster />
            <GlobalBookingModal />
            <Router />
          </BookingProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
