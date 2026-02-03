import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Star, StarOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import SimpleAdminLayout from "@/components/SimpleAdminLayout";

export default function FeaturedBrands() {
  const { toast } = useToast();
  const { data: allBrands, isLoading } = trpc.brands.list.useQuery();
  const { data: featuredBrands } = trpc.brands.list.useQuery({ isFeatured: true });
  const utils = trpc.useUtils();
  
  const toggleFeaturedMutation = trpc.brands.toggleFeatured.useMutation({
    onSuccess: () => {
      toast({
        title: "Berhasil",
        description: "Brand unggulan berhasil diupdate",
      });
      // Invalidate both queries to refresh the lists
      utils.brands.list.invalidate();
    },
    onError: (error: any) => {
      toast({
        title: "Gagal",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleToggleFeatured = (brandId: number, currentStatus: boolean) => {
    toggleFeaturedMutation.mutate({
      id: brandId,
      isFeatured: !currentStatus,
    });
  };

  if (isLoading) {
    return (
      <SimpleAdminLayout>
        <div className="flex justify-center items-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </SimpleAdminLayout>
    );
  }

  const featuredCount = featuredBrands?.length || 0;
  const canAddMore = featuredCount < 4;

  return (
    <SimpleAdminLayout>
      <div className="container py-8">
      <Card>
        <CardHeader>
          <CardTitle>Brand Unggulan</CardTitle>
          <CardDescription>
            Pilih maksimal 4 brand untuk ditampilkan di homepage sebagai Brand Unggulan.
            Saat ini: {featuredCount}/4 brand dipilih.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Featured Brands Section */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              Brand Unggulan Aktif ({featuredCount}/4)
            </h3>
            {featuredCount === 0 ? (
              <p className="text-muted-foreground text-sm">
                Belum ada brand unggulan. Pilih brand dari daftar di bawah.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {featuredBrands?.map((brand) => (
                  <Card key={brand.id} className="border-yellow-500/50">
                    <CardContent className="p-4">
                      <div className="aspect-square bg-secondary rounded-lg flex items-center justify-center mb-3">
                        {brand.logoUrl ? (
                          <img
                            src={brand.logoUrl}
                            alt={brand.name}
                            className="w-full h-full object-contain p-2"
                          />
                        ) : (
                          <div className="text-muted-foreground text-sm">No Logo</div>
                        )}
                      </div>
                      <h4 className="font-semibold text-sm mb-2 text-center line-clamp-2">
                        {brand.name}
                      </h4>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => handleToggleFeatured(brand.id, true)}
                        disabled={toggleFeaturedMutation.isPending}
                      >
                        <StarOff className="h-4 w-4 mr-2" />
                        Hapus dari Unggulan
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* All Brands Section */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Semua Brand</h3>
            {!canAddMore && (
              <div className="bg-yellow-500/10 border border-yellow-500/50 rounded-lg p-4 mb-4">
                <p className="text-sm text-yellow-700 dark:text-yellow-400">
                  ⚠️ Maksimal 4 brand unggulan sudah tercapai. Hapus salah satu brand unggulan terlebih dahulu untuk menambah yang baru.
                </p>
              </div>
            )}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {allBrands
                ?.filter((brand) => !brand.isFeatured)
                .map((brand) => (
                  <Card key={brand.id} className="hover:border-primary transition-colors">
                    <CardContent className="p-4">
                      <div className="aspect-square bg-secondary rounded-lg flex items-center justify-center mb-3">
                        {brand.logoUrl ? (
                          <img
                            src={brand.logoUrl}
                            alt={brand.name}
                            className="w-full h-full object-contain p-2"
                          />
                        ) : (
                          <div className="text-muted-foreground text-xs">No Logo</div>
                        )}
                      </div>
                      <h4 className="font-semibold text-xs mb-2 text-center line-clamp-2">
                        {brand.name}
                      </h4>
                      <Button
                        variant="default"
                        size="sm"
                        className="w-full"
                        onClick={() => handleToggleFeatured(brand.id, false)}
                        disabled={!canAddMore || toggleFeaturedMutation.isPending}
                      >
                        <Star className="h-4 w-4 mr-2" />
                        Jadikan Unggulan
                      </Button>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </div>
        </CardContent>
      </Card>
      </div>
    </SimpleAdminLayout>
  );
}
