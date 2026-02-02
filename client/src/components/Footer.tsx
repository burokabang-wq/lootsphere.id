import { Link } from "wouter";
import { useEffect, useRef } from "react";

export default function Footer() {
  const paymentMethods = [
    "Alfamart", "Indomaret", "Mandiri", "BCA", "BNI", "BRI",
    "Permata", "QRIS", "OVO", "GoPay", "Dana", "ShopeePay"
  ];

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    let scrollAmount = 0;
    const scrollSpeed = 1; // pixels per frame
    const itemWidth = 120; // approximate width of each payment method item

    const scroll = () => {
      scrollAmount += scrollSpeed;
      
      // Reset scroll when reaching halfway (since we duplicate items)
      if (scrollAmount >= itemWidth * paymentMethods.length) {
        scrollAmount = 0;
      }
      
      scrollContainer.scrollLeft = scrollAmount;
    };

    const intervalId = setInterval(scroll, 30); // ~33fps

    return () => clearInterval(intervalId);
  }, [paymentMethods.length]);

  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="container py-8">
        {/* Payment Methods Carousel */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-foreground mb-4 text-center">
            Metode Pembayaran
          </h3>
          <div className="relative overflow-hidden">
            <div
              ref={scrollRef}
              className="flex gap-4 overflow-x-hidden"
              style={{ scrollBehavior: 'auto' }}
            >
              {/* Duplicate items for infinite loop effect */}
              {[...paymentMethods, ...paymentMethods, ...paymentMethods].map((method, index) => (
                <div
                  key={`${method}-${index}`}
                  className="flex-shrink-0 px-6 py-3 bg-secondary rounded-lg text-sm text-foreground border border-border font-medium whitespace-nowrap"
                  style={{ minWidth: '120px' }}
                >
                  {method}
                </div>
              ))}
            </div>
            {/* Gradient overlays for smooth edges */}
            <div className="absolute top-0 left-0 h-full w-20 bg-gradient-to-r from-card to-transparent pointer-events-none" />
            <div className="absolute top-0 right-0 h-full w-20 bg-gradient-to-l from-card to-transparent pointer-events-none" />
          </div>
        </div>

        {/* Links */}
        <div className="flex flex-wrap justify-center gap-6 mb-6 text-sm">
          <Link href="/terms">
            <a className="text-muted-foreground hover:text-primary transition-colors">
              Syarat & Ketentuan
            </a>
          </Link>
          <Link href="/privacy">
            <a className="text-muted-foreground hover:text-primary transition-colors">
              Kebijakan Privasi
            </a>
          </Link>
          <Link href="/contact">
            <a className="text-muted-foreground hover:text-primary transition-colors">
              Hubungi Kami
            </a>
          </Link>
          <Link href="/faq">
            <a className="text-muted-foreground hover:text-primary transition-colors">
              FAQ
            </a>
          </Link>
        </div>

        {/* Copyright */}
        <div className="text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Lootsphere ID. All rights reserved.</p>
          <p className="mt-2">Top Up Game, Voucher, dan PPOB Terpercaya</p>
        </div>
      </div>
    </footer>
  );
}
