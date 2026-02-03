import { trpc } from "@/lib/trpc";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import PopupBanner from "@/components/PopupBanner";
import { ChatWidget } from "@/components/ChatWidget";
import { BannerCarousel } from "@/components/BannerCarousel";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Loader2, Gamepad2, Gift, CreditCard } from "lucide-react";

export default function Home() {
  const { data: categories, isLoading: categoriesLoading } = trpc.categories.list.useQuery();
  const { data: featuredBrands, isLoading: brandsLoading } = trpc.brands.list.useQuery({ isFeatured: true });
  const { data: allBrands } = trpc.brands.list.useQuery();
  const { data: allProducts, isLoading: productsLoading } = trpc.products.list.useQuery();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <WhatsAppButton />
      <PopupBanner />
      <ChatWidget />

      <main className="flex-1">
        {/* Banner Carousel */}
        <section className="py-8">
          <div className="container">
            <BannerCarousel />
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

        {/* Popular Products */}
        <section className="py-12 bg-card/30">
          <div className="container">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-foreground">Produk Populer</h2>
            </div>

            {productsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : allProducts && allProducts.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {allProducts.slice(0, 20).map((product) => (
                  <Card key={product.id} className="product-card-hover bg-card border-border overflow-hidden">
                    <div className="aspect-square bg-secondary flex items-center justify-center p-4">
                      {product.logoUrl ? (
                        <img
                          src={product.logoUrl}
                          alt={product.name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <Gamepad2 className="h-16 w-16 text-muted-foreground" />
                      )}
                    </div>
                    <CardContent className="p-3">
                      <h3 className="font-semibold text-sm text-foreground line-clamp-2 mb-2">
                        {product.name}
                      </h3>
                      <div className="flex items-center justify-between">
                        <span className="text-primary font-bold text-sm">
                          Rp {parseFloat(product.sellingPrice).toLocaleString('id-ID')}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Belum ada produk tersedia</p>
              </div>
            )}
          </div>
        </section>

        {/* All Brands by Category */}
        {categories?.map((category) => {
          const categoryBrands = allBrands?.filter(b => b.categoryId === category.id).slice(0, 10);
          if (!categoryBrands || categoryBrands.length === 0) return null;

          return (
            <section key={category.id} className="py-12">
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
