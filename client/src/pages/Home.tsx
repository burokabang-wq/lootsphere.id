import { trpc } from "@/lib/trpc";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import PopupBanner from "@/components/PopupBanner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Loader2, Gamepad2, Gift, CreditCard } from "lucide-react";

export default function Home() {
  const { data: categories, isLoading: categoriesLoading } = trpc.categories.list.useQuery();
  const { data: featuredBrands, isLoading: brandsLoading } = trpc.brands.list.useQuery({ isFeatured: true });
  const { data: allBrands } = trpc.brands.list.useQuery();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <WhatsAppButton />
      <PopupBanner />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="gaming-gradient py-20">
          <div className="container text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
              Lootsphere ID
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-8">
              Top Up All Games - Murah, Cepat, dan Aman
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
                Lihat Produk
              </Button>
              <Link href="/check-transaction">
                <a>
                  <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                    Cek Transaksi
                  </Button>
                </a>
              </Link>
            </div>
          </div>
        </section>

        {/* Categories Quick Access */}
        <section className="py-12 bg-card/50">
          <div className="container">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="gaming-border bg-card hover:gaming-glow transition-all cursor-pointer">
                <CardContent className="p-6 text-center">
                  <Gamepad2 className="h-12 w-12 mx-auto mb-4 text-primary" />
                  <h3 className="text-xl font-bold text-foreground mb-2">Games</h3>
                  <p className="text-muted-foreground">100+ Game Populer</p>
                </CardContent>
              </Card>
              
              <Card className="gaming-border bg-card hover:gaming-glow transition-all cursor-pointer">
                <CardContent className="p-6 text-center">
                  <Gift className="h-12 w-12 mx-auto mb-4 text-primary" />
                  <h3 className="text-xl font-bold text-foreground mb-2">Vouchers</h3>
                  <p className="text-muted-foreground">Gift Card & Voucher</p>
                </CardContent>
              </Card>
              
              <Card className="gaming-border bg-card hover:gaming-glow transition-all cursor-pointer">
                <CardContent className="p-6 text-center">
                  <CreditCard className="h-12 w-12 mx-auto mb-4 text-primary" />
                  <h3 className="text-xl font-bold text-foreground mb-2">PPOB</h3>
                  <p className="text-muted-foreground">Pulsa, Token, & Tagihan</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Featured Brands */}
        <section className="py-12">
          <div className="container">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-foreground">Brand Unggulan</h2>
            </div>

            {brandsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {featuredBrands?.slice(0, 10).map((brand) => (
                  <Link key={brand.id} href={`/brand/${brand.slug}`}>
                    <a>
                      <Card className="product-card-hover bg-card border-border overflow-hidden">
                        <div className="aspect-square bg-secondary flex items-center justify-center p-4">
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
                        <CardContent className="p-3">
                          <h3 className="font-semibold text-sm text-foreground text-center line-clamp-2">
                            {brand.name}
                          </h3>
                        </CardContent>
                      </Card>
                    </a>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* All Brands by Category */}
        {categories?.map((category) => {
          const categoryBrands = allBrands?.filter(b => b.categoryId === category.id).slice(0, 10);
          if (!categoryBrands || categoryBrands.length === 0) return null;

          return (
            <section key={category.id} className="py-12 bg-card/30">
              <div className="container">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-3xl font-bold text-foreground">{category.name}</h2>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {categoryBrands.map((brand) => (
                    <Link key={brand.id} href={`/brand/${brand.slug}`}>
                      <a>
                        <Card className="product-card-hover bg-card border-border overflow-hidden">
                          <div className="aspect-square bg-secondary flex items-center justify-center p-4">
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
                          <CardContent className="p-3">
                            <h3 className="font-semibold text-sm text-foreground text-center line-clamp-2">
                              {brand.name}
                            </h3>
                          </CardContent>
                        </Card>
                      </a>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </main>

      <Footer />
    </div>
  );
}
