import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Gamepad2, ShoppingCart, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";

export default function BrandDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { data: brand, isLoading: brandLoading } = trpc.brands.getBySlug.useQuery({ slug: slug! });
  const { data: products, isLoading: productsLoading } = trpc.products.list.useQuery(
    { brandId: brand?.id },
    { enabled: !!brand }
  );
  const { data: hotPromos } = trpc.hotPromos.listByBrand.useQuery(
    { brandId: brand?.id! },
    { enabled: !!brand }
  );

  if (brandLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!brand) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navigation />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Brand tidak ditemukan</h1>
            <Link href="/">
              <a>
                <Button>Kembali ke Home</Button>
              </a>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />

      <main className="flex-1 py-12">
        <div className="container">
          {/* Brand Header */}
          <div className="mb-12">
            <div className="flex items-center gap-6 mb-6">
              <div className="w-24 h-24 bg-secondary rounded-lg flex items-center justify-center p-4">
                {brand.logoUrl ? (
                  <img
                    src={brand.logoUrl}
                    alt={brand.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Gamepad2 className="h-16 w-16 text-muted-foreground" />
                )}
              </div>
              <div>
                <h1 className="text-4xl font-bold text-foreground mb-2">{brand.name}</h1>
                <p className="text-muted-foreground">Top up {brand.name}</p>
              </div>
            </div>
          </div>

          {/* Two Column Layout: Instructions (Left) + Denominations (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: How to Top Up Instructions */}
            <div className="lg:col-span-4">
              <Card className="bg-card border-border sticky top-24">
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold text-foreground mb-6">Cara Top Up</h2>
                  
                  <div className="space-y-4">
                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <span className="text-primary font-bold">1</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground mb-1">Pilih Nominal</h3>
                        <p className="text-sm text-muted-foreground">
                          Pilih nominal atau paket yang kamu inginkan dari daftar di sebelah kanan. Kami menyediakan berbagai pilihan sesuai kebutuhanmu.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <span className="text-primary font-bold">2</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground mb-1">Masukkan Data</h3>
                        <p className="text-sm text-muted-foreground">
                          Isi data akun kamu dengan benar (User ID, Zone ID, atau nomor telepon sesuai produk). Pastikan data yang dimasukkan sudah tepat ya!
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <span className="text-primary font-bold">3</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground mb-1">Pilih Pembayaran</h3>
                        <p className="text-sm text-muted-foreground">
                          Pilih metode pembayaran favoritmu. Kami menerima berbagai metode pembayaran seperti E-Wallet, Transfer Bank, dan QRIS.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <span className="text-primary font-bold">4</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground mb-1">Selesai!</h3>
                        <p className="text-sm text-muted-foreground">
                          Setelah pembayaran berhasil, pesananmu akan diproses otomatis dalam hitungan detik. Cepat dan mudah!
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-primary/10 rounded-lg border border-primary/20">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-foreground text-sm mb-1">Kenapa Pilih Kami?</h4>
                        <ul className="text-xs text-muted-foreground space-y-1">
                          <li>✓ Proses otomatis & instan</li>
                          <li>✓ Harga kompetitif & terpercaya</li>
                          <li>✓ Customer service 24/7</li>
                          <li>✓ Aman & terjamin</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column: Product Denominations */}
            <div className="lg:col-span-8">
              <h2 className="text-2xl font-bold text-foreground mb-6">Pilih Nominal</h2>

              {productsLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : products && products.length > 0 ? (
                (() => {
                  // Group products by category automatically
                  const groupedProducts: Record<string, typeof products> = {};
                  
                  products.forEach((product) => {
                    // Extract category from product name
                    let category = 'Diamond'; // default
                    const name = product.name.toLowerCase();
                    
                    if (name.includes('weekly') && name.includes('pass')) {
                      category = 'Weekly Diamond Pass';
                    } else if (name.includes('monthly') && name.includes('pass')) {
                      category = 'Monthly Diamond Pass';
                    } else if (name.includes('twilight') && name.includes('pass')) {
                      category = 'Twilight Pass';
                    } else if (name.includes('starlight') && name.includes('pass')) {
                      category = 'Starlight Pass';
                    } else if (name.includes('pass')) {
                      category = 'Pass';
                    } else if (name.includes('membership')) {
                      category = 'Membership';
                    } else if (name.includes('voucher')) {
                      category = 'Voucher';
                    } else if (name.includes('bundle')) {
                      category = 'Bundle';
                    } else if (name.match(/\d+\s*(diamond|dm|💎)/i)) {
                      category = 'Diamond';
                    } else if (name.match(/\d+\s*(uc|unknown cash)/i)) {
                      category = 'UC';
                    } else if (name.match(/\d+\s*(cp|cod points)/i)) {
                      category = 'CP';
                    } else if (name.match(/\d+\s*(crystal|genesis)/i)) {
                      category = 'Crystal';
                    } else if (name.match(/\d+\s*(gold|coin)/i)) {
                      category = 'Gold/Coin';
                    }
                    
                    if (!groupedProducts[category]) {
                      groupedProducts[category] = [];
                    }
                    groupedProducts[category].push(product);
                  });
                  
                  // Sort each group by price (cheapest to most expensive)
                  Object.keys(groupedProducts).forEach((category) => {
                    groupedProducts[category].sort((a, b) => Number(a.sellingPrice) - Number(b.sellingPrice));
                  });
                  
                  // Define category order (Diamond first, then alphabetically)
                  const categoryOrder = ['Diamond', 'UC', 'CP', 'Crystal', 'Gold/Coin', 'Weekly Diamond Pass', 'Monthly Diamond Pass', 'Starlight Pass', 'Twilight Pass', 'Pass', 'Membership', 'Voucher', 'Bundle'];
                  const sortedCategories = Object.keys(groupedProducts).sort((a, b) => {
                    const indexA = categoryOrder.indexOf(a);
                    const indexB = categoryOrder.indexOf(b);
                    if (indexA === -1 && indexB === -1) return a.localeCompare(b);
                    if (indexA === -1) return 1;
                    if (indexB === -1) return -1;
                    return indexA - indexB;
                  });
                  
                  return (
                    <div className="space-y-8">
                      {sortedCategories.map((category) => (
                        <div key={category}>
                          <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                            <span className="text-primary">●</span>
                            {category}
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {groupedProducts[category].map((product) => {
                    const promo = hotPromos?.find((p: any) => p.productId === product.id);
                    const isPromo = !!promo;
                    const displayPrice = isPromo ? Number(promo.discountedPrice) : Number(product.sellingPrice);
                    const originalPrice = Number(product.sellingPrice);
                    const savings = originalPrice - displayPrice;

                              return (
                                <Link key={product.id} href={`/product/${product.slug}`}>
                                  <a>
                                    <Card className={`product-card-hover h-full ${
                                      isPromo ? 'bg-orange-500/5 border-orange-500' : 'bg-card border-border'
                                    }`}>
                                      <CardContent className="p-6 relative">
                                        {isPromo && (
                                          <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                                            -{promo.discountPercent}%
                                          </div>
                                        )}
                                        
                                        <h3 className="font-bold text-lg text-foreground mb-4">
                                          {product.name}
                                        </h3>
                                        
                                        <div className="flex items-center justify-between">
                                          <div>
                                            {isPromo && (
                                              <div className="text-sm text-muted-foreground line-through mb-1">
                                                Rp {originalPrice.toLocaleString('id-ID')}
                                              </div>
                                            )}
                                            <div className={`text-2xl font-bold ${
                                              isPromo ? 'text-orange-500' : 'text-primary'
                                            }`}>
                                              Rp {displayPrice.toLocaleString('id-ID')}
                                            </div>
                                            {isPromo && (
                                              <div className="text-xs text-green-600 font-medium mt-1">
                                                Hemat Rp {savings.toLocaleString('id-ID')}
                                              </div>
                                            )}
                                            <div className="text-xs text-muted-foreground mt-1">
                                              Stok: {(product.stock ?? 0) > 1000 ? 'Tersedia' : product.stock}
                                            </div>
                                          </div>
                                          <Button size="sm" className="bg-accent hover:bg-accent/90 text-accent-foreground">
                                            <ShoppingCart className="h-4 w-4 mr-2" />
                                            Beli
                                          </Button>
                                        </div>
                                      </CardContent>
                                    </Card>
                                  </a>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Belum ada produk tersedia untuk brand ini</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
