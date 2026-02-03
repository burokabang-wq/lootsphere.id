import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Gamepad2, ShoppingCart, CreditCard, Package, Tag, Info } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { PAYMENT_LOGOS } from "@/lib/paymentLogos";
import { Link } from "wouter";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [, setLocation] = useLocation();
  const { data: product, isLoading } = trpc.products.getBySlug.useQuery({ slug: slug! });
  
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [gameUserId, setGameUserId] = useState("");
  const [gameZoneId, setGameZoneId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("QRIS");
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const createOrderMutation = trpc.orders.create.useMutation();
  const createPaymentMutation = trpc.payment.createPayment.useMutation();

  const handleCheckout = () => {
    if (!product) return;

    if (!customerName || !customerEmail) {
      toast.error("Mohon lengkapi data customer");
      return;
    }

    if (!gameUserId) {
      toast.error("Mohon masukkan User ID game");
      return;
    }

    // Show confirmation dialog
    setShowConfirmDialog(true);
  };

  const confirmOrder = async () => {
    if (!product) return;

    setShowConfirmDialog(false);

    try {
      toast.loading("Membuat order...");

      // Create order
      const order = await createOrderMutation.mutateAsync({
        productId: product.id,
        customerName,
        customerEmail,
        customerPhone,
        gameUserId,
        gameZoneId,
        paymentMethod,
      });

      toast.dismiss();
      toast.loading("Membuat pembayaran...");

      // Create payment with selected method
      const payment = await createPaymentMutation.mutateAsync({
        orderId: order.id,
        paymentMethod: paymentMethod,
      });

      toast.dismiss();
      toast.success("Order berhasil dibuat!");

      // Redirect to payment status page
      setLocation(`/payment/${order.orderNumber}`);
    } catch (error: any) {
      toast.dismiss();
      toast.error(error.message || "Gagal membuat order");
    }
  };

  const getPaymentMethodName = (method: string) => {
    const names: Record<string, string> = {
      QRIS: "QRIS (Semua E-Wallet)",
      BCA: "Bank BCA",
      BRI: "Bank BRI",
      BNI: "Bank BNI",
      MANDIRI: "Bank Mandiri",
      PERMATA: "Bank Permata",
      OVO: "OVO",
      DANA: "DANA",
      GOPAY: "GoPay",
      SHOPEEPAY: "ShopeePay",
      ALFAMART: "Alfamart",
      INDOMARET: "Indomaret",
    };
    return names[method] || method;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navigation />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Produk tidak ditemukan</h1>
            <Link href="/">
              <Button>Kembali ke Home</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const brand = product.brand;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />

      <main className="flex-1 py-12">
        <div className="container max-w-5xl">
          {/* Enhanced Product Header with Brand Info */}
          <Card className="bg-gradient-to-br from-primary/5 via-background to-accent/5 border-primary/20 mb-8">
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                {/* Brand Logo - Now using brand.logoUrl instead of product.logoUrl */}
                <div className="flex-shrink-0">
                  <div className="w-32 h-32 bg-secondary/50 backdrop-blur-sm rounded-2xl flex items-center justify-center p-6 border-2 border-primary/10">
                    {brand?.logoUrl ? (
                      <img
                        src={brand.logoUrl}
                        alt={brand.name}
                        className="w-full h-full object-contain drop-shadow-lg"
                      />
                    ) : (
                      <Gamepad2 className="h-20 w-20 text-primary/50" />
                    )}
                  </div>
                </div>

                {/* Product Details */}
                <div className="flex-1 space-y-4">
                  {/* Brand Name */}
                  {brand && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Tag className="h-4 w-4" />
                      <span className="font-medium">{brand.name}</span>
                    </div>
                  )}

                  {/* Product Name */}
                  <div>
                    <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                      {product.name}
                    </h1>
                    <p className="text-muted-foreground">
                      Denominasi: <span className="font-semibold text-foreground">{product.name}</span>
                    </p>
                  </div>

                  {/* Price & Stock */}
                  <div className="flex flex-wrap items-center gap-6">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Harga</p>
                      <p className="text-4xl font-bold text-primary">
                        Rp {Number(product.sellingPrice).toLocaleString('id-ID')}
                      </p>
                    </div>
                    <div className="h-12 w-px bg-border" />
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Ketersediaan</p>
                      <div className="flex items-center gap-2">
                        <Package className="h-5 w-5 text-green-500" />
                        <p className="text-lg font-semibold text-foreground">
                          {(product.stock ?? 0) > 1000 ? 'Stok Tersedia' : `${product.stock ?? 0} Tersisa`}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-5 gap-8">
            {/* Left Column: Product Description (if exists) */}
            {product.description && (
              <div className="md:col-span-2 space-y-6">
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Info className="h-5 w-5 text-primary" />
                      Informasi Produk
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                      {product.description}
                    </p>
                  </CardContent>
                </Card>

                {/* Additional Info Card */}
                <Card className="bg-accent/5 border-accent/20">
                  <CardContent className="p-6">
                    <div className="space-y-3 text-sm">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-foreground">Proses Otomatis</p>
                          <p className="text-muted-foreground">Transaksi diproses secara otomatis 24/7</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-foreground">Aman & Terpercaya</p>
                          <p className="text-muted-foreground">Pembayaran aman dengan berbagai metode</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-foreground">Customer Support</p>
                          <p className="text-muted-foreground">Tim support siap membantu Anda</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Right Column: Order Form */}
            <div className={product.description ? "md:col-span-3" : "md:col-span-5"}>
              <Card className="bg-card border-border sticky top-24">
                <CardHeader className="bg-primary/5 border-b border-border">
                  <CardTitle className="text-xl">Form Pemesanan</CardTitle>
                  <p className="text-sm text-muted-foreground">Lengkapi data di bawah untuk melanjutkan pembelian</p>
                </CardHeader>
                <CardContent className="p-6 space-y-5">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="gameUserId" className="text-base font-semibold">
                        User ID Game *
                      </Label>
                      <p className="text-xs text-muted-foreground mb-2">Masukkan User ID akun game Anda</p>
                      <Input
                        id="gameUserId"
                        value={gameUserId}
                        onChange={(e) => setGameUserId(e.target.value)}
                        placeholder="Contoh: 123456789"
                        className="h-11"
                      />
                    </div>

                    <div>
                      <Label htmlFor="gameZoneId" className="text-base font-semibold">
                        Zone ID / Server ID
                      </Label>
                      <p className="text-xs text-muted-foreground mb-2">Isi jika diperlukan (opsional)</p>
                      <Input
                        id="gameZoneId"
                        value={gameZoneId}
                        onChange={(e) => setGameZoneId(e.target.value)}
                        placeholder="Contoh: 1234"
                        className="h-11"
                      />
                    </div>
                  </div>

                  <div className="border-t border-border pt-5 space-y-4">
                    <h3 className="font-semibold text-base">Data Pembeli</h3>
                    
                    <div>
                      <Label htmlFor="customerName">Nama Lengkap *</Label>
                      <Input
                        id="customerName"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Nama lengkap Anda"
                        className="h-11"
                      />
                    </div>

                    <div>
                      <Label htmlFor="customerEmail">Email *</Label>
                      <Input
                        id="customerEmail"
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="email@example.com"
                        className="h-11"
                      />
                    </div>

                    <div>
                      <Label htmlFor="customerPhone">No. WhatsApp</Label>
                      <Input
                        id="customerPhone"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="08xxxxxxxxxx"
                        className="h-11"
                      />
                    </div>
                  </div>

                  <div className="border-t border-border pt-5 space-y-3">
                    <Label className="flex items-center gap-2 text-base font-semibold">
                      <CreditCard className="h-5 w-5 text-primary" />
                      Pilih Metode Pembayaran *
                    </Label>
                    <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {Object.entries(PAYMENT_LOGOS).map(([method, logoUrl]) => (
                        <label
                          key={method}
                          htmlFor={method.toLowerCase()}
                          className="flex items-center gap-3 p-3 border-2 rounded-xl cursor-pointer hover:bg-accent/50 hover:border-primary/50 transition-all has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:checked]:shadow-sm"
                        >
                          <RadioGroupItem value={method} id={method.toLowerCase()} className="shrink-0" />
                          <img src={logoUrl} alt={method} className="h-6 w-auto object-contain" />
                        </label>
                      ))}
                    </RadioGroup>
                  </div>

                  <Button
                    onClick={handleCheckout}
                    size="lg"
                    className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all"
                    disabled={createOrderMutation.isPending || createPaymentMutation.isPending}
                  >
                    {createOrderMutation.isPending || createPaymentMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Memproses...
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="mr-2 h-5 w-5" />
                        Beli Sekarang - Rp {Number(product.sellingPrice).toLocaleString('id-ID')}
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-center text-muted-foreground">
                    Dengan melanjutkan, Anda menyetujui <Link href="/terms"><span className="text-primary hover:underline">Syarat & Ketentuan</span></Link> kami
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-primary" />
              Konfirmasi Pesanan
            </DialogTitle>
            <DialogDescription className="space-y-3 pt-4">
              <div className="bg-accent/20 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Produk:</span>
                  <span className="font-semibold text-foreground">{product.name}</span>
                </div>
                {brand && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Brand:</span>
                    <span className="font-semibold text-foreground">{brand.name}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Harga:</span>
                  <span className="font-bold text-primary">Rp {Number(product.sellingPrice).toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">User ID:</span>
                  <span className="font-semibold text-foreground">{gameUserId}</span>
                </div>
                {gameZoneId && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Zone ID:</span>
                    <span className="font-semibold text-foreground">{gameZoneId}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Pembayaran:</span>
                  <span className="font-semibold text-foreground">{getPaymentMethodName(paymentMethod)}</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Pastikan semua data sudah benar sebelum melanjutkan. Pesanan tidak dapat dibatalkan setelah pembayaran.
              </p>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
            >
              Periksa Kembali
            </Button>
            <Button
              onClick={confirmOrder}
              disabled={createOrderMutation.isPending || createPaymentMutation.isPending}
              className="bg-primary hover:bg-primary/90"
            >
              {createOrderMutation.isPending || createPaymentMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Ya, Lanjutkan
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
