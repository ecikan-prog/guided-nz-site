import { Car, Users, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { type FleetVehicle } from "@/data/fleet";

interface TravelInStyleProps {
  vehicles: FleetVehicle[];
  /** Optional accent color class for the section, defaults to blue */
  accentColor?: string;
  /** Optional background class */
  bgClass?: string;
  /** Use dark mode text colors (for dark backgrounds) */
  dark?: boolean;
}

export default function TravelInStyle({
  vehicles,
  accentColor = "text-blue-600",
  bgClass = "bg-gray-50",
  dark = false,
}: TravelInStyleProps) {
  const [, navigate] = useLocation();

  if (vehicles.length === 0) return null;

  return (
    <section className={`py-12 px-4 ${bgClass}`}>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-2 mb-2">
          <Car className={`w-5 h-5 ${accentColor}`} />
          <h2 className={`text-2xl font-bold ${dark ? "text-white" : "text-gray-900"}`}>Travel In Style</h2>
        </div>
        <p className={`text-sm mb-6 ${dark ? "text-gray-300" : "text-gray-600"}`}>
          Choose the vehicle that suits your group size and comfort preference. All vehicles are well-maintained, clean, and driven by experienced local drivers.
        </p>

        <div className={`grid ${vehicles.length === 1 ? "grid-cols-1 max-w-sm" : vehicles.length === 2 ? "grid-cols-1 sm:grid-cols-2 max-w-2xl" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"} gap-5`}>
          {vehicles.map((vehicle) => (
            <div
              key={vehicle.id}
              className={`rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow ${dark ? "bg-white/10 border border-white/10" : "bg-white border border-gray-100"}`}
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                <img
                  src={vehicle.image}
                  alt={vehicle.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm rounded-full px-2.5 py-1 flex items-center gap-1 shadow-sm">
                  <Users className="w-3 h-3 text-gray-600" />
                  <span className="text-xs font-semibold text-gray-700">{vehicle.seats}-seater</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className={`font-bold text-base ${dark ? "text-white" : "text-gray-900"}`}>{vehicle.name}</h3>
                <p className={`text-xs mb-2 ${dark ? "text-gray-400" : "text-gray-500"}`}>{vehicle.type}</p>
                <p className={`text-sm leading-relaxed line-clamp-2 ${dark ? "text-gray-300" : "text-gray-600"}`}>
                  {vehicle.description}
                </p>
                {vehicle.features.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {vehicle.features.slice(0, 3).map((feature) => (
                      <span
                        key={feature}
                        className={`text-[10px] px-2 py-0.5 rounded-full ${dark ? "bg-white/10 text-gray-300" : "bg-gray-100 text-gray-600"}`}
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 text-center">
          <Button
            variant="link"
            className={`${accentColor} text-sm font-medium`}
            onClick={() => navigate("/our-fleet")}
          >
            View our full fleet <ArrowRight className="ml-1 w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </section>
  );
}
