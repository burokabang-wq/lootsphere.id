import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs: FAQItem[] = [
    {
      question: "Bagaimana cara melakukan pemesanan di Lootsphere ID?",
      answer: "Pilih kategori produk (Games/Vouchers/PPOB), pilih brand yang diinginkan, pilih nominal/produk, masukkan User ID/Zone ID atau nomor tujuan, isi data pembeli, pilih metode pembayaran, lalu klik 'Beli Sekarang'. Anda akan diarahkan ke halaman pembayaran untuk menyelesaikan transaksi."
    },
    {
      question: "Berapa lama waktu pemrosesan pesanan?",
      answer: "Pesanan biasanya diproses secara otomatis dalam waktu 1-5 menit setelah pembayaran dikonfirmasi. Untuk beberapa produk tertentu, pemrosesan bisa memakan waktu hingga 15 menit. Jika pesanan Anda belum masuk dalam 24 jam, silakan hubungi customer service kami."
    },
    {
      question: "Metode pembayaran apa saja yang tersedia?",
      answer: "Kami menerima berbagai metode pembayaran: Transfer Bank (BCA, Mandiri, BNI, BRI, Permata), E-Wallet (OVO, GoPay, Dana, ShopeePay), QRIS, dan pembayaran di minimarket (Alfamart, Indomaret). Semua metode pembayaran aman dan terenkripsi."
    },
    {
      question: "Apakah transaksi di Lootsphere ID aman?",
      answer: "Ya, sangat aman! Kami menggunakan enkripsi SSL/TLS untuk melindungi data transaksi Anda. Semua pembayaran diproses melalui payment gateway resmi dan terpercaya. Kami tidak menyimpan informasi kartu kredit atau data pembayaran sensitif Anda."
    },
    {
      question: "Bagaimana jika saya salah memasukkan User ID/Zone ID?",
      answer: "Mohon berhati-hati saat memasukkan data! Produk yang sudah terkirim ke akun yang salah tidak dapat dikembalikan atau dipindahkan. Kami menyarankan untuk memeriksa kembali User ID dan Zone ID sebelum melakukan pembayaran. Gunakan fitur konfirmasi order untuk memastikan data sudah benar."
    },
    {
      question: "Apakah bisa refund jika pesanan tidak masuk?",
      answer: "Ya, jika pesanan tidak masuk dalam waktu 24 jam setelah pembayaran dikonfirmasi, Anda berhak mendapatkan refund penuh atau pengiriman ulang. Hubungi customer service kami melalui WhatsApp dengan menyertakan nomor order dan bukti pembayaran. Proses refund memakan waktu 3-7 hari kerja."
    },
    {
      question: "Bagaimana cara cek status pesanan saya?",
      answer: "Klik menu 'Cek Transaksi' di header website, lalu masukkan nomor order atau email yang digunakan saat pemesanan. Anda juga akan menerima email konfirmasi dan update status pesanan secara otomatis. Status pesanan akan update real-time di halaman status pembayaran."
    },
    {
      question: "Apakah ada minimum pembelian?",
      answer: "Tidak ada minimum pembelian! Anda bisa membeli produk mulai dari nominal terkecil yang tersedia. Setiap produk memiliki variasi nominal yang berbeda-beda sesuai dengan ketentuan dari penyedia game atau layanan."
    },
    {
      question: "Apakah harga sudah termasuk biaya admin?",
      answer: "Ya, harga yang tertera di website sudah termasuk biaya admin dan pajak. Tidak ada biaya tersembunyi. Harga yang Anda lihat adalah harga final yang harus dibayarkan."
    },
    {
      question: "Bagaimana cara mendapatkan promo atau diskon?",
      answer: "Follow Instagram kami @lootsphere.id untuk mendapatkan info promo terbaru, kode diskon, dan giveaway. Kami juga mengirimkan newsletter berisi penawaran khusus ke email pelanggan setia. Promo biasanya tersedia saat event game besar atau hari-hari spesial."
    },
    {
      question: "Apakah produk yang dijual original?",
      answer: "100% original! Kami bekerja sama langsung dengan supplier resmi dan authorized distributor. Semua diamond, coins, dan voucher yang kami jual dijamin asli dan aman untuk akun game Anda. Kami tidak menjual produk ilegal atau hasil exploit."
    },
    {
      question: "Bagaimana jika saya mengalami masalah saat transaksi?",
      answer: "Jangan khawatir! Tim customer service kami siap membantu 24/7. Hubungi kami melalui WhatsApp di 085121037031 atau klik tombol 'Hubungi Kami' di footer website. Sertakan nomor order dan screenshot masalah yang Anda alami untuk respon yang lebih cepat."
    },
    {
      question: "Apakah bisa membeli untuk server/region lain?",
      answer: "Tergantung produknya. Sebagian besar produk game bersifat global dan bisa digunakan di semua server. Namun, beberapa produk khusus untuk server tertentu (misalnya Indonesia, Asia, Global). Pastikan Anda membaca deskripsi produk dengan teliti sebelum membeli."
    },
    {
      question: "Bagaimana cara menggunakan kalkulator di website?",
      answer: "Klik menu 'Kalkulator' di header, pilih jenis kalkulator (Magic Wheel atau Zodiac Skin), masukkan jumlah spin yang sudah Anda lakukan, lalu sistem akan menghitung berapa diamond yang masih dibutuhkan untuk mendapatkan skin. Fitur ini membantu Anda merencanakan budget untuk event gacha."
    },
    {
      question: "Apakah ada program reseller atau affiliate?",
      answer: "Saat ini kami belum membuka program reseller atau affiliate. Namun, kami sedang merencanakan program kemitraan di masa depan. Follow Instagram kami untuk mendapatkan update terbaru tentang program ini."
    }
  ];

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-12 max-w-4xl">
        <h1 className="text-4xl font-bold text-foreground mb-4">Frequently Asked Questions</h1>
        <p className="text-muted-foreground mb-12">
          Temukan jawaban atas pertanyaan yang sering ditanyakan tentang layanan Lootsphere ID.
        </p>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-card border border-border rounded-lg overflow-hidden"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-accent/50 transition-colors"
              >
                <span className="font-semibold text-foreground pr-4">{faq.question}</span>
                <ChevronDown
                  className={`w-5 h-5 text-muted-foreground flex-shrink-0 transition-transform ${
                    openIndex === index ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openIndex === index && (
                <div className="px-6 pb-4 text-muted-foreground leading-relaxed">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Contact CTA */}
        <div className="mt-12 p-6 bg-primary/5 border border-primary/20 rounded-lg text-center">
          <h3 className="font-semibold text-foreground mb-2">Tidak menemukan jawaban yang Anda cari?</h3>
          <p className="text-muted-foreground mb-4">
            Hubungi customer service kami untuk bantuan lebih lanjut.
          </p>
          <a
            href="/contact"
            className="inline-block px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
          >
            Hubungi Kami
          </a>
        </div>
      </div>
    </div>
  );
}
