import { Link } from "wouter";

export default function Footer() {
  const paymentMethods = [
    "Alfamart", "Indomaret", "Mandiri", "BCA", "BNI", "BRI",
    "Permata", "QRIS", "OVO", "GoPay", "Dana", "ShopeePay"
  ];

  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="container py-8">
        {/* Payment Methods */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-foreground mb-4 text-center">
            Metode Pembayaran
          </h3>
          <div className="flex flex-wrap justify-center gap-4">
            {paymentMethods.map((method) => (
              <div
                key={method}
                className="px-4 py-2 bg-secondary rounded-lg text-sm text-foreground border border-border"
              >
                {method}
              </div>
            ))}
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
