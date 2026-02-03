import { Link } from "wouter";
import { useEffect, useRef } from "react";

export default function Footer() {
  const paymentMethods = [
    { name: "Alfamart", logo: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663330970657/AgoyjAUDBBHOHykT.png" },
    { name: "Indomaret", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Logo_Indomaret.png/512px-Logo_Indomaret.png" },
    { name: "Mandiri", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Bank_Mandiri_logo_2016.svg/512px-Bank_Mandiri_logo_2016.svg.png" },
    { name: "BCA", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Bank_Central_Asia.svg/512px-Bank_Central_Asia.svg.png" },
    { name: "BNI", logo: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663330970657/CedFiDfHJRKIRnaW.webp" },
    { name: "BRI", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/BRI_2020.svg/512px-BRI_2020.svg.png" },
    { name: "Permata", logo: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663330970657/XjNNwDoWGWaszovi.png" },
    { name: "QRIS", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/QRIS_logo.svg/512px-QRIS_logo.svg.png" },
    { name: "OVO", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Logo_ovo_purple.svg/512px-Logo_ovo_purple.svg.png" },
    { name: "GoPay", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Gopay_logo.svg/512px-Gopay_logo.svg.png" },
    { name: "Dana", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Logo_dana_blue.svg/512px-Logo_dana_blue.svg.png" },
    { name: "ShopeePay", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Shopee.svg/512px-Shopee.svg.png" }
  ];

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    let scrollAmount = 0;
    const scrollSpeed = 1; // pixels per frame
    const itemWidth = 140; // approximate width of each payment method item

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
              className="flex gap-4 overflow-x-hidden items-center"
              style={{ scrollBehavior: 'auto' }}
            >
              {/* Duplicate items for infinite loop effect */}
              {[...paymentMethods, ...paymentMethods, ...paymentMethods].map((method, index) => (
                <div
                  key={`${method.name}-${index}`}
                  className="flex-shrink-0 px-4 py-3 bg-white rounded-lg border border-border flex items-center justify-center"
                  style={{ minWidth: '140px', height: '60px' }}
                >
                  <img
                    src={method.logo}
                    alt={method.name}
                    className="max-w-full max-h-full object-contain"
                    loading="lazy"
                  />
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
