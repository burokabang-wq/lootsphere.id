import { MessageCircle, Instagram, Mail, Clock } from "lucide-react";

export default function Contact() {
  const whatsappNumber = "6285121037031";
  const whatsappMessage = "Halo Admin Lootsphere.id";
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;
  const instagramLink = "https://www.instagram.com/lootsphere.id/";

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-12 max-w-4xl">
        <h1 className="text-4xl font-bold text-foreground mb-4">Hubungi Kami</h1>
        <p className="text-muted-foreground mb-12">
          Kami siap membantu Anda! Hubungi kami melalui salah satu channel di bawah ini.
        </p>

        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {/* WhatsApp Card */}
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="block p-8 bg-card border border-border rounded-lg hover:border-primary transition-colors group"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-green-500/10 rounded-full group-hover:bg-green-500/20 transition-colors">
                <MessageCircle className="w-8 h-8 text-green-500" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground">WhatsApp</h3>
                <p className="text-sm text-muted-foreground">Chat langsung dengan kami</p>
              </div>
            </div>
            <p className="text-foreground font-mono text-lg mb-2">+{whatsappNumber}</p>
            <p className="text-sm text-muted-foreground">
              Klik untuk chat langsung via WhatsApp. Respon cepat dan ramah!
            </p>
          </a>

          {/* Instagram Card */}
          <a
            href={instagramLink}
            target="_blank"
            rel="noopener noreferrer"
            className="block p-8 bg-card border border-border rounded-lg hover:border-primary transition-colors group"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-pink-500/10 rounded-full group-hover:bg-pink-500/20 transition-colors">
                <Instagram className="w-8 h-8 text-pink-500" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground">Instagram</h3>
                <p className="text-sm text-muted-foreground">Follow untuk update & promo</p>
              </div>
            </div>
            <p className="text-foreground font-mono text-lg mb-2">@lootsphere.id</p>
            <p className="text-sm text-muted-foreground">
              Ikuti kami untuk mendapatkan info promo, giveaway, dan update terbaru!
            </p>
          </a>
        </div>

        {/* Additional Info */}
        <div className="bg-card border border-border rounded-lg p-8 space-y-6">
          <h2 className="text-2xl font-semibold text-foreground mb-6">Informasi Layanan</h2>
          
          <div className="flex items-start gap-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Clock className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">Jam Operasional</h3>
              <p className="text-muted-foreground">
                Customer service kami tersedia <strong className="text-foreground">24/7</strong> untuk membantu Anda.
                Respon tercepat pada jam 08:00 - 22:00 WIB.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <MessageCircle className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">Respon Time</h3>
              <p className="text-muted-foreground">
                Kami berusaha merespon setiap pertanyaan dalam waktu <strong className="text-foreground">5-15 menit</strong>.
                Untuk pertanyaan kompleks, maksimal 1 jam.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Mail className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">Topik yang Bisa Dibantu</h3>
              <ul className="text-muted-foreground space-y-1">
                <li>• Bantuan transaksi dan pembayaran</li>
                <li>• Pertanyaan produk dan harga</li>
                <li>• Keluhan atau masalah pesanan</li>
                <li>• Informasi promo dan diskon</li>
                <li>• Saran dan feedback</li>
              </ul>
            </div>
          </div>
        </div>

        {/* FAQ Link */}
        <div className="mt-8 p-6 bg-primary/5 border border-primary/20 rounded-lg">
          <h3 className="font-semibold text-foreground mb-2">Punya pertanyaan umum?</h3>
          <p className="text-muted-foreground mb-4">
            Cek halaman FAQ kami untuk jawaban cepat atas pertanyaan yang sering ditanyakan.
          </p>
          <a
            href="/faq"
            className="inline-block px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
          >
            Lihat FAQ
          </a>
        </div>
      </div>
    </div>
  );
}
