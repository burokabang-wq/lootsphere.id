import { useState } from "react";
import { trpc } from "@/lib/trpc";
import SimpleAdminLayout from "@/components/SimpleAdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, ChevronDown, ChevronRight, Flame, Plus, Trash2, Percent } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function HotPromo() {
  const { toast } = useToast();
  const [expandedBrands, setExpandedBrands] = useState<Record<number, boolean>>({});
  const [discountInputs, setDiscountInputs] = useState<Record<number, string>>({});
  
  const { data: brands, isLoading: brandsLoading } = trpc.brands.list.useQuery();
  const { data: allProducts, isLoading: productsLoading } = trpc.products.list.useQuery({});
  const { data: hotPromos, isLoading: promosLoading } = trpc.hotPromos.list.useQuery();
  const utils = trpc.useUtils();

  const createPromoMutation = trpc.hotPromos.create.useMutation({
    onSuccess: () => {
      toast({
        title: "Berhasil",
        description: "Hot promo berhasil ditambahkan",
      });
      utils.hotPromos.list.invalidate();
    },
    onError: (error: any) => {
      toast({
        title: "Gagal",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deletePromoMutation = trpc.hotPromos.delete.useMutation({
    onSuccess: () => {
      toast({
        title: "Berhasil",
        description: "Hot promo berhasil dihapus",
      });
      utils.hotPromos.list.invalidate();
    },
    onError: (error: any) => {
      toast({
        title: "Gagal",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const toggleBrand = (brandId: number) => {
    setExpandedBrands(prev => ({
      ...prev,
      [brandId]: !prev[brandId]
    }));
  };

  const handleAddPromo = (productId: number) => {
    const discount = parseInt(discountInputs[productId] || "0");
    if (discount < 1 || discount > 99) {
      toast({
        title: "Error",
        description: "Discount harus antara 1-99%",
        variant: "destructive",
      });
      return;
    }

    createPromoMutation.mutate({
      productId,
      discountPercent: discount,
    });

    // Clear input after adding
    setDiscountInputs(prev => ({
      ...prev,
      [productId]: ""
    }));
  };

  const handleDeletePromo = (promoId: number) => {
    if (confirm("Yakin ingin menghapus hot promo ini?")) {
      deletePromoMutation.mutate({ id: promoId });
    }
  };

  const getPromoForProduct = (productId: number) => {
    return hotPromos?.find((p: any) => p.productId === productId);
  };

  const getProductsForBrand = (brandId: number) => {
    return allProducts?.filter((p: any) => p.brandId === brandId) || [];
  };

  if (brandsLoading || promosLoading || productsLoading) {
    return (
      <SimpleAdminLayout>
        <div className="flex justify-center items-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </SimpleAdminLayout>
    );
  }

  return (
    <SimpleAdminLayout>
      <div className="container py-8">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Flame className="h-6 w-6 text-orange-500" />
              <CardTitle>Hot Promo Management</CardTitle>
            </div>
            <CardDescription>
              Kelola promo untuk produk. Pilih brand, lalu tentukan diskon untuk setiap denominasi.
              Saat ini ada {hotPromos?.length || 0} produk dalam hot promo.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {brands?.sort((a, b) => a.name.localeCompare(b.name)).map((brand) => {
                const isExpanded = expandedBrands[brand.id];
                const products = getProductsForBrand(brand.id);

                return (
                  <Card key={brand.id} className="border-border">
                    <CardHeader className="py-4">
                      <div
                        className="flex items-center justify-between cursor-pointer"
                        onClick={() => toggleBrand(brand.id)}
                      >
                        <div className="flex items-center gap-3">
                          {isExpanded ? (
                            <ChevronDown className="h-5 w-5 text-muted-foreground" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-muted-foreground" />
                          )}
                          
                          {brand.logoUrl ? (
                            <img
                              src={brand.logoUrl}
                              alt={brand.name}
                              className="w-10 h-10 object-contain"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-secondary rounded flex items-center justify-center">
                              <span className="text-xs text-muted-foreground">No Logo</span>
                            </div>
                          )}
                          
                          <div>
                            <h3 className="font-semibold text-foreground">{brand.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              {products.length} produk
                            </p>
                          </div>
                        </div>

                        <Badge variant="secondary">
                          {products.filter((p: any) => getPromoForProduct(p.id)).length} promo aktif
                        </Badge>
                      </div>
                    </CardHeader>

                    {isExpanded && (
                      <CardContent className="pt-0">
                        {products.length > 0 ? (
                          <div className="space-y-2">
                            {products.sort((a: any, b: any) => Number(a.sellingPrice) - Number(b.sellingPrice)).map((product: any) => {
                              const existingPromo = getPromoForProduct(product.id);
                              const discountedPrice = existingPromo
                                ? Number(existingPromo.discountedPrice)
                                : null;

                              return (
                                <div
                                  key={product.id}
                                  className={`flex items-center justify-between p-4 rounded-lg border ${
                                    existingPromo
                                      ? "bg-orange-500/10 border-orange-500/50"
                                      : "bg-secondary/50 border-border"
                                  }`}
                                >
                                  <div className="flex-1">
                                    <h4 className="font-medium text-foreground">{product.name}</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                      <span className="text-sm text-muted-foreground">
                                        Harga Normal: Rp {Number(product.sellingPrice).toLocaleString('id-ID')}
                                      </span>
                                      {existingPromo && discountedPrice !== null && (
                                        <>
                                          <span className="text-sm text-muted-foreground">→</span>
                                          <span className="text-sm font-semibold text-orange-500">
                                            Rp {discountedPrice.toLocaleString('id-ID')}
                                          </span>
                                          <Badge variant="destructive" className="ml-2">
                                            -{existingPromo.discountPercent}%
                                          </Badge>
                                        </>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    {existingPromo ? (
                                      <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => handleDeletePromo(existingPromo.id)}
                                        disabled={deletePromoMutation.isPending}
                                      >
                                        <Trash2 className="h-4 w-4 mr-2" />
                                        Hapus Promo
                                      </Button>
                                    ) : (
                                      <>
                                        <div className="flex items-center gap-1">
                                          <Input
                                            type="number"
                                            min="1"
                                            max="99"
                                            placeholder="10"
                                            value={discountInputs[product.id] || ""}
                                            onChange={(e) =>
                                              setDiscountInputs(prev => ({
                                                ...prev,
                                                [product.id]: e.target.value
                                              }))
                                            }
                                            className="w-20"
                                          />
                                          <Percent className="h-4 w-4 text-muted-foreground" />
                                        </div>
                                        <Button
                                          variant="default"
                                          size="sm"
                                          onClick={() => handleAddPromo(product.id)}
                                          disabled={createPromoMutation.isPending || !discountInputs[product.id]}
                                        >
                                          <Plus className="h-4 w-4 mr-2" />
                                          Tambah Promo
                                        </Button>
                                      </>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-center text-muted-foreground py-4">
                            Belum ada produk untuk brand ini
                          </p>
                        )}
                      </CardContent>
                    )}
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </SimpleAdminLayout>
  );
}
