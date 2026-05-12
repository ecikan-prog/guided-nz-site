import { createContext, useContext, useState, ReactNode } from "react";

export interface BookingProduct {
  productId: number;
  productName: string;
  productType: "tour" | "transfer";
}

interface BookingContextValue {
  isOpen: boolean;
  selectedProduct: BookingProduct | null;
  openBooking: (product?: BookingProduct) => void;
  closeBooking: () => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<BookingProduct | null>(null);

  const openBooking = (product?: BookingProduct) => {
    setSelectedProduct(product || null);
    setIsOpen(true);
  };

  const closeBooking = () => {
    setIsOpen(false);
    setSelectedProduct(null);
  };

  return (
    <BookingContext.Provider value={{ isOpen, selectedProduct, openBooking, closeBooking }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking(): BookingContextValue {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking must be used inside BookingProvider");
  return ctx;
}
