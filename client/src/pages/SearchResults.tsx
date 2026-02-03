import { trpc } from "@/lib/trpc";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { ChatWidget } from "@/components/ChatWidget";
import { Card, CardContent } from "@/components/ui/card";
import { Link, useLocation } from "wouter";
import { Loader2 } from "lucide-react";

export default function SearchResults() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(location.split('?')[1]);
  const query = searchParams.get('q') || '';

  const { data: allBrands, isLoading } = trpc.brands.list.useQuery();

  // Filter brands based on search query
  const results = query.trim()
    ? allBrands?.filter(brand =>
        brand.name.toLowerCase().includes(query.toLowerCase())
      ) || []
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <WhatsAppButton />
      <ChatWidget />

      <main className="flex-1 py-12">
        <div className="container">
          <h1 className="text-3xl font-bold mb-2">Hasil Pencarian</h1>
          <p className="text-muted-foreground mb-8">
            Menampilkan hasil untuk "{query}"
          </p>

          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : results.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {results.map((brand) => (
                <Link key={brand.id} href={`/brand/${brand.id}`}>
                  <Card className="hover:border-primary transition-all cursor-pointer h-full">
                    <CardContent className="p-4 flex flex-col items-center text-center h-full">
                      {brand.logoUrl ? (
                        <div className="w-20 h-20 mb-3 flex items-center justify-center">
                          <img
                            src={brand.logoUrl}
                            alt={brand.name}
                            className="w-full h-full object-contain rounded-lg"
                          />
                        </div>
                      ) : (
                        <div className="w-20 h-20 mb-3 gaming-gradient rounded-lg flex items-center justify-center">
                          <span className="text-white font-bold text-2xl">
                            {brand.name.charAt(0)}
                          </span>
                        </div>
                      )}
                      <h3 className="font-semibold text-sm">{brand.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        {brand.categoryId === 1 && "Games"}
                        {brand.categoryId === 2 && "Vouchers"}
                        {brand.categoryId === 3 && "PPOB"}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">
                Tidak ada produk yang cocok dengan pencarian Anda.
              </p>
              <p className="text-muted-foreground mt-2">
                Coba kata kunci lain atau lihat <Link href="/" className="text-primary hover:underline">semua produk</Link>
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
