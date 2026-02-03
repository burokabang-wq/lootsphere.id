import { useState } from "react";
import { trpc } from "@/lib/trpc";
import SimpleAdminLayout from "@/components/SimpleAdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, ChevronDown, ChevronRight, Flame, Plus, Trash2, Percent, TrendingDown } from "lucide-react";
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

  const calculatePricing = (product: any, discountPercent: number) => {
    const basePrice = Number(product.basePrice);
    const sellingPrice = Number(product.sellingPrice);
    const markup = sellingPrice - basePrice;
    const markupPercent = basePrice > 0 ? (markup / basePrice) * 100 : 0;
    const discountAmount = markup * (discountPercent / 100);
    const promoPrice = sellingPrice - discountAmount;
    const savings = sellingPrice - promoPrice;

    return {
      basePrice,
      sellingPrice,
      markup,
      markupPercent,
      discountAmount,
      promoPrice,
      savings,
    };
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
              Kelola promo untuk produk. Diskon akan mengurangi markup, bukan harga jual.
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
                          <div className="space-y-3">
                            {products.sort((a: any, b: any) => Number(a.sellingPrice) - Number(b.sellingPrice)).map((product: any) => {
                              const existingPromo = getPromoForProduct(product.id);
                              const currentDiscount = existingPromo ? existingPromo.discountPercent : parseInt(discountInputs[product.id] || "10");
                              const pricing = calculatePricing(product, currentDiscount);

                              return (
                                <Card
                                  key={product.id}
                                  className={`border ${
                                    existingPromo
                                      ? "border-orange-500 bg-orange-500/5"
                                      : "border-border"
                                  }`}
                                >
                                  <CardContent className="p-4">
                                    <div className="space-y-3">
                                      {/* Product Name */}
                                      <div className="flex items-start justify-between gap-4">
                                        <div>
                                          <h4 className="font-semibold text-foreground">{product.name}</h4>
                                          {existingPromo && (
                                            <Badge variant="destructive" className="mt-1">
                                              -{existingPromo.discountPercent}% OFF
                                            </Badge>
                                          )}
                                        </div>
                                      </div>

                                      {/* Pricing Breakdown */}
                                      <div className="grid grid-cols-2 gap-3 p-3 bg-secondary/50 rounded-lg text-sm">
                                        <div>
                                          <p className="text-muted-foreground">Harga Dasar (DigiFlazz)</p>
                                          <p className="font-semibold text-foreground">
                                            Rp {pricing.basePrice.toLocaleString('id-ID')}
                                          </p>
                                        </div>
                                        <div>
                                          <p className="text-muted-foreground">Markup</p>
                                          <p className="font-semibold text-green-600">
                                            +{pricing.markupPercent.toFixed(1)}% (Rp {pricing.markup.toLocaleString('id-ID')})
                                          </p>
                                        </div>
                                        <div>
                                          <p className="text-muted-foreground">Harga Normal</p>
                                          <p className="font-semibold text-foreground">
                                            Rp {pricing.sellingPrice.toLocaleString('id-ID')}
                                          </p>
                                        </div>
                                        <div>
                                          <p className="text-muted-foreground">Diskon dari Markup</p>
                                          <p className="font-semibold text-orange-600">
                                            -{currentDiscount}% (Rp {pricing.discountAmount.toLocaleString('id-ID')})
                                          </p>
                                        </div>
                                      </div>

                                      {/* Promo Price Preview */}
                                      <div className="p-3 bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/30 rounded-lg">
                                        <div className="flex items-center justify-between">
                                          <div>
                                            <p className="text-sm text-muted-foreground">Harga Promo</p>
                                            <p className="text-xl font-bold text-orange-500">
                                              Rp {pricing.promoPrice.toLocaleString('id-ID')}
                                            </p>
                                          </div>
                                          <div className="text-right">
                                            <p className="text-sm text-muted-foreground">Customer Hemat</p>
                                            <p className="text-lg font-semibold text-green-600 flex items-center gap-1">
                                              <TrendingDown className="h-4 w-4" />
                                              Rp {pricing.savings.toLocaleString('id-ID')}
                                            </p>
                                          </div>
                                        </div>
                                      </div>

                                      {/* Action Buttons */}
                                      {existingPromo ? (
                                        <Button
                                          variant="destructive"
                                          size="sm"
                                          className="w-full"
                                          onClick={() => handleDeletePromo(existingPromo.id)}
                                          disabled={deletePromoMutation.isPending}
                                        >
                                          <Trash2 className="h-4 w-4 mr-2" />
                                          Hapus dari Promo
                                        </Button>
                                      ) : (
                                        <div className="flex gap-2">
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
                                            className="flex-1"
                                          />
                                          <span className="flex items-center text-muted-foreground">
                                            <Percent className="h-4 w-4" />
                                          </span>
                                          <Button
                                            variant="default"
                                            size="sm"
                                            onClick={() => handleAddPromo(product.id)}
                                            disabled={createPromoMutation.isPending || !discountInputs[product.id]}
                                            className="bg-orange-500 hover:bg-orange-600"
                                          >
                                            <Plus className="h-4 w-4 mr-2" />
                                            Tambah Promo
                                          </Button>
                                        </div>
                                      )}
                                    </div>
                                  </CardContent>
                                </Card>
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
