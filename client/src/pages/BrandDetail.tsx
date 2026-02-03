import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Gamepad2, ShoppingCart } from "lucide-react";
import { Link } from "wouter";

export default function BrandDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { data: brand, isLoading: brandLoading } = trpc.brands.getBySlug.useQuery({ slug: slug! });
  const { data: products, isLoading: productsLoading } = trpc.products.list.useQuery(
    { brandId: brand?.id },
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
                {brand.description && (
                  <p className="text-muted-foreground">{brand.description}</p>
                )}
              </div>
            </div>
          </div>

          {/* Product Denominations */}
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-6">Pilih Nominal</h2>

            {productsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : products && products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map((product) => (
                  <Link key={product.id} href={`/product/${product.slug}`}>
                    <a>
                      <Card className="product-card-hover bg-card border-border">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <h3 className="font-bold text-lg text-foreground mb-1">
                                {product.name}
                              </h3>
                              {product.description && (
                                <p className="text-sm text-muted-foreground line-clamp-2">
                                  {product.description}
                                </p>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-2xl font-bold text-primary">
                                Rp {Number(product.sellingPrice).toLocaleString('id-ID')}
                              </div>
                              <div className="text-xs text-muted-foreground">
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
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Belum ada produk tersedia untuk brand ini</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
