import { trpc } from "@/lib/trpc";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import PopupBanner from "@/components/PopupBanner";
import { ChatWidget } from "@/components/ChatWidget";
import { BannerCarousel } from "@/components/BannerCarousel";
import TrustBadges from "@/components/TrustBadges";
import TestimonialSection from "@/components/TestimonialSection";
import LiveTransactionNotification from "@/components/LiveTransactionNotification";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Loader2, Gamepad2, Gift, CreditCard, ChevronDown, ChevronUp, Flame } from "lucide-react";
import { useState, useEffect } from "react";

export default function Home() {
  const { data: categories, isLoading: categoriesLoading } = trpc.categories.list.useQuery();
  const { data: allBrands, isLoading: brandsLoading } = trpc.brands.list.useQuery();
  const { data: featuredBrands } = trpc.brands.list.useQuery({ isFeatured: true });
  const { data: hotPromos, isLoading: hotPromosLoading } = trpc.hotPromos.list.useQuery();
  const { data: allProducts } = trpc.products.list.useQuery({});
  
  // DEBUG: Log data to diagnose production issue
  useEffect(() => {
    console.log('=== HOME PAGE DEBUG ===');
    console.log('Categories:', categories);
    console.log('All Brands:', allBrands);
    console.log('Categories Loading:', categoriesLoading);
    console.log('Brands Loading:', brandsLoading);
    
    if (categories && allBrands) {
      categories.forEach(cat => {
        const categoryBrands = allBrands.filter(b => b.categoryId === cat.id);
        console.log(`Category "${cat.name}" (ID: ${cat.id}):`, categoryBrands.length, 'brands');
        console.log('Sample brands:', categoryBrands.slice(0, 3).map(b => ({ name: b.name, categoryId: b.categoryId })));
      });
    }
  }, [categories, allBrands, categoriesLoading, brandsLoading]);
  
  // Track which categories are expanded
  const [expandedCategories, setExpandedCategories] = useState<Record<number, boolean>>({});

  const toggleCategory = (categoryId: number) => {
    setExpandedCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <WhatsAppButton />
      <PopupBanner />
      <ChatWidget />
      <LiveTransactionNotification />

      <main className="flex-1">
        {/* Banner Carousel */}
        <section className="py-8">
          <div className="container">
            <BannerCarousel />
          </div>
        </section>

        {/* SEO H1 Heading - Hidden but readable by search engines */}
        <h1 className="sr-only">Lootsphere ID - Top Up Game & Voucher Digital Termurah Indonesia</h1>

        {/* Trust Badges */}
        <section className="py-8 bg-background">
          <div className="container">
            <TrustBadges />
          </div>
        </section>

        {/* Categories Quick Access */}
        <section className="py-12 bg-card/50">
          <div className="container">
            <div className="grid grid-cols-3 gap-6">
              <Card className="gaming-border bg-card hover:gaming-glow transition-all cursor-pointer">
                <CardContent className="p-4 text-center">
                  <Gamepad2 className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <h3 className="text-base font-bold text-foreground mb-1">Games</h3>
                  <p className="text-xs text-muted-foreground">100+ Game Populer</p>
                </CardContent>
              </Card>
              
              <Card className="gaming-border bg-card hover:gaming-glow transition-all cursor-pointer">
                <CardContent className="p-4 text-center">
                  <Gift className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <h3 className="text-base font-bold text-foreground mb-1">Vouchers</h3>
                  <p className="text-xs text-muted-foreground">Gift Card & Voucher</p>
                </CardContent>
              </Card>
              
              <Card className="gaming-border bg-card hover:gaming-glow transition-all cursor-pointer">
                <CardContent className="p-4 text-center">
                  <CreditCard className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <h3 className="text-base font-bold text-foreground mb-1">PPOB</h3>
                  <p className="text-xs text-muted-foreground">Pulsa, Token, & Tagihan</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Hot Promo Section */}
        {hotPromos && hotPromos.length > 0 && (
          <section className="py-12 bg-gradient-to-br from-orange-500/10 to-red-500/10">
            <div className="container">
              <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-8">
                <Flame className="h-6 w-6 md:h-8 md:w-8 text-orange-500" />
                <h2 className="text-xl md:text-3xl font-bold text-foreground">Hot Promo 🔥</h2>
                <span className="text-xs md:text-sm text-muted-foreground ml-auto">
                  {Math.min(hotPromos.length, 4)} dari {hotPromos.length} produk
                </span>
              </div>

              {hotPromosLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-4">
                  {hotPromos.slice(0, 4).map((promo: any) => {
                    // Use product data from promo (already includes brandSlug from backend)
                    const product = promo.product;
                    if (!product) return null;

                    const originalPrice = Number(product.sellingPrice);
                    const discountedPrice = Number(promo.discountedPrice);
                    const savings = originalPrice - discountedPrice;
                    // Calculate actual discount percentage from price difference
                    const actualDiscountPercent = originalPrice > 0 
                      ? ((savings / originalPrice) * 100).toFixed(2)
                      : '0';

                    return (
                      <Link key={promo.id} href={`/brand/${product.brandSlug}`}>
                        <Card className="product-card-hover bg-card border-orange-500/50 overflow-hidden cursor-pointer relative">
                          {/* Discount Badge */}
                          <div className="absolute top-1 right-1 z-10">
                            <div className="bg-red-500 text-white px-2 py-0.5 rounded-full text-xs font-bold shadow-lg">
                              -{actualDiscountPercent}%
                            </div>
                          </div>

                          <div className="aspect-square bg-secondary flex items-center justify-center p-2">
                            {promo.brand?.logoUrl ? (
                              <img
                                src={promo.brand.logoUrl}
                                alt={promo.brand.name}
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <Gamepad2 className="h-16 w-16 text-muted-foreground" />
                            )}
                          </div>

                          <CardContent className="p-2">
                            <h3 className="font-semibold text-xs text-foreground mb-1 line-clamp-2">
                              {product.name}
                            </h3>
                            
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1">
                                <span className="text-[10px] text-muted-foreground line-through">
                                  Rp {originalPrice.toLocaleString('id-ID')}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-orange-500">
                                  Rp {discountedPrice.toLocaleString('id-ID')}
                                </span>
                              </div>
                              <div className="text-[10px] text-green-500 font-medium">
                                Hemat Rp {savings.toLocaleString('id-ID')}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Featured Brands */}
        {featuredBrands && featuredBrands.length > 0 && (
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
                <div className="grid grid-cols-4 gap-4">
                  {featuredBrands.map((brand) => (
                    <Link key={brand.id} href={`/brand/${brand.slug}`}>
                      <Card className="product-card-hover bg-card border-border overflow-hidden cursor-pointer">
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
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* All Brands by Category - Only show Games, Vouchers, PPOB */}
        {categories?.filter(cat => ['Games', 'Vouchers', 'PPOB'].includes(cat.name)).map((category) => {
          const categoryBrands = allBrands?.filter(b => b.categoryId === category.id).sort((a, b) => a.name.localeCompare(b.name)) || [];

          const isExpanded = expandedCategories[category.id] || false;
          const displayBrands = isExpanded ? categoryBrands : categoryBrands.slice(0, 16);
          const hasMore = categoryBrands.length > 16;

          return (
            <section key={category.id} className="py-12">
              <div className="container">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-3xl font-bold text-foreground">{category.name}</h2>
                  <span className="text-sm text-muted-foreground">
                    {categoryBrands.length} brands
                  </span>
                </div>

                {categoryBrands && categoryBrands.length > 0 ? (
                  <div className="grid grid-cols-4 gap-4">
                    {displayBrands.map((brand) => (
                      <Link key={brand.id} href={`/brand/${brand.slug}`}>
                        <Card className="product-card-hover bg-card border-border overflow-hidden cursor-pointer">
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
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <p>Tidak ada brands tersedia untuk kategori ini.</p>
                  </div>
                )}

                {hasMore && (
                  <div className="flex justify-center mt-8">
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => toggleCategory(category.id)}
                      className="gap-2"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-4 w-4" />
                          Sembunyikan
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4" />
                          Lihat Selengkapnya ({categoryBrands.length - 16} lainnya)
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>
            </section>
          );
        })}

        {/* Testimonials - Moved to bottom after all products */}
        <TestimonialSection />
      </main>

      <Footer />
    </div>
  );
}
