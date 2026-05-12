export interface FleetVehicle {
  id: string;
  name: string;
  type: string;
  seats: number;
  rego?: string;
  image: string;
  description: string;
  features: string[];
  /** Which passenger tier sizes this vehicle suits: "small" (1-4), "medium" (5-7), "large" (7-12) */
  suitableFor: ("small" | "medium" | "large")[];
}

export const fleetVehicles: FleetVehicle[] = [
  {
    id: "mercedes-vclass",
    name: "Mercedes V-Class",
    type: "Luxury MPV",
    seats: 7,
    rego: "LWS717",
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/mercedes-vclass_3779f342.jpg",
    description: "Our flagship luxury vehicle. The Mercedes V-Class offers first-class comfort with premium leather seating, climate control, and ample luggage space for up to 7 passengers.",
    features: ["Premium leather seats", "Climate control", "USB charging", "Panoramic windows", "Generous luggage space"],
    suitableFor: ["small", "medium"],
  },
  {
    id: "toyota-hiace",
    name: "Toyota HiAce Commuter",
    type: "12-Seater Van",
    seats: 12,
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/toyota-hiace_a6286359.jpg",
    description: "Perfect for larger groups and families. The Toyota HiAce Commuter seats up to 12 passengers with generous headroom, tinted windows, and plenty of luggage space for ski gear or suitcases.",
    features: ["12 comfortable seats", "Tinted privacy windows", "Large luggage bay", "Air conditioning", "High roof headroom"],
    suitableFor: ["large"],
  },
  {
    id: "jaguar-fpace",
    name: "Jaguar F-Pace",
    type: "Premium SUV",
    seats: 4,
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/jaguar-fpace_b6f45906.jpg",
    description: "For couples and small groups seeking a premium experience. The Jaguar F-Pace combines British luxury with all-wheel drive capability, ideal for scenic tours and airport transfers.",
    features: ["Luxury leather interior", "All-wheel drive", "Premium sound system", "Heated seats", "Sport performance"],
    suitableFor: ["small"],
  },
  {
    id: "nissan-elgrand",
    name: "Nissan Elgrand",
    type: "7-Seater People Mover",
    seats: 7,
    rego: "QSG18",
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/nissan-elgrand_484a7271.jpg",
    description: "A spacious and comfortable people mover for families and mid-size groups. The Nissan Elgrand features captain's chairs, sliding doors, and excellent visibility of New Zealand's stunning scenery.",
    features: ["Captain's chairs", "Sliding doors", "Panoramic views", "Air conditioning", "Spacious interior"],
    suitableFor: ["small", "medium"],
  },
  {
    id: "nissan-xtrail",
    name: "Nissan X-Trail",
    type: "Compact SUV",
    seats: 5,
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/nissan-xtrail_c3b62b54.jpg",
    description: "A versatile and capable SUV perfect for couples and small groups. The Nissan X-Trail handles alpine roads with confidence and offers a comfortable ride for scenic tours and transfers.",
    features: ["All-wheel drive", "Comfortable seating", "Good luggage space", "Modern infotainment", "Fuel efficient"],
    suitableFor: ["small"],
  },
  {
    id: "honda-odyssey",
    name: "Honda Odyssey",
    type: "7-Seater People Mover",
    seats: 7,
    rego: "RAJ3079",
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/honda-odyssey_73be8f78.jpg",
    description: "A sleek and refined people mover that combines style with practicality. The Honda Odyssey offers a smooth ride, flexible seating, and excellent fuel economy for longer transfers.",
    features: ["Flexible seating layout", "Smooth ride quality", "Low-floor entry", "Climate control", "Excellent fuel economy"],
    suitableFor: ["small", "medium"],
  },
  {
    id: "holden-equinox",
    name: "Holden Equinox",
    type: "SUV",
    seats: 5,
    rego: "LUP94",
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/holden-equinox_f654bb0a.jpg",
    description: "A reliable and comfortable SUV for couples and small groups. The Holden Equinox offers a confident driving experience with modern safety features and a spacious cabin.",
    features: ["Modern safety suite", "Comfortable cabin", "Good ground clearance", "Apple CarPlay", "Spacious boot"],
    suitableFor: ["small"],
  },
];

/** Get vehicles suitable for a given passenger count */
export function getVehiclesForGroupSize(passengers: number): FleetVehicle[] {
  if (passengers <= 4) return fleetVehicles.filter(v => v.suitableFor.includes("small"));
  if (passengers <= 7) return fleetVehicles.filter(v => v.suitableFor.includes("medium"));
  return fleetVehicles.filter(v => v.suitableFor.includes("large"));
}

/** Get the top 2-3 most relevant vehicles for a product's passenger range */
export function getVehiclesForProduct(minPax: number, maxPax: number): FleetVehicle[] {
  const relevant = new Set<FleetVehicle>();
  if (minPax <= 4) fleetVehicles.filter(v => v.suitableFor.includes("small")).forEach(v => relevant.add(v));
  if ((minPax <= 7 && maxPax >= 5) || maxPax >= 5) fleetVehicles.filter(v => v.suitableFor.includes("medium")).forEach(v => relevant.add(v));
  if (maxPax >= 8) fleetVehicles.filter(v => v.suitableFor.includes("large")).forEach(v => relevant.add(v));
  // Return max 3 most impressive vehicles (Mercedes first, then by seats desc)
  const arr = Array.from(relevant);
  arr.sort((a, b) => {
    if (a.id === "mercedes-vclass") return -1;
    if (b.id === "mercedes-vclass") return 1;
    return b.seats - a.seats;
  });
  return arr.slice(0, 3);
}
