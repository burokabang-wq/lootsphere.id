import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Gamepad2, ShoppingCart, CreditCard } from "lucide-react";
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

      // Redirect to payment URL
      if (payment.paymentUrl) {
        window.location.href = payment.paymentUrl;
      } else {
        setLocation(`/check-transaction?order=${order.orderNumber}`);
      }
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
        <div className="container max-w-4xl">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Product Image & Description */}
            <div className="space-y-6">
              <Card className="bg-card border-border">
                <CardContent className="p-8">
                  <div className="aspect-square bg-secondary rounded-lg flex items-center justify-center p-8">
                    {product.logoUrl ? (
                      <img
                        src={product.logoUrl}
                        alt={product.name}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Gamepad2 className="h-32 w-32 text-muted-foreground" />
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Product Description */}
              {product.description && (
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-lg">Deskripsi Produk</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground whitespace-pre-line">
                      {product.description}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Product Info & Order Form */}
            <div className="space-y-6">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-2xl">{product.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary mb-4">
                    Rp {Number(product.sellingPrice).toLocaleString('id-ID')}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Stok: {(product.stock ?? 0) > 1000 ? 'Tersedia' : product.stock ?? 0}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle>Form Pemesanan</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="gameUserId">User ID Game *</Label>
                    <Input
                      id="gameUserId"
                      value={gameUserId}
                      onChange={(e) => setGameUserId(e.target.value)}
                      placeholder="Masukkan User ID"
                    />
                  </div>

                  <div>
                    <Label htmlFor="gameZoneId">Zone ID (jika ada)</Label>
                    <Input
                      id="gameZoneId"
                      value={gameZoneId}
                      onChange={(e) => setGameZoneId(e.target.value)}
                      placeholder="Masukkan Zone ID"
                    />
                  </div>

                  <div>
                    <Label htmlFor="customerName">Nama *</Label>
                    <Input
                      id="customerName"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nama lengkap"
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
                    />
                  </div>

                  <div>
                    <Label htmlFor="customerPhone">No. WhatsApp</Label>
                    <Input
                      id="customerPhone"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      Metode Pembayaran *
                    </Label>
                    <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {Object.entries(PAYMENT_LOGOS).map(([method, logoUrl]) => (
                        <label
                          key={method}
                          htmlFor={method.toLowerCase()}
                          className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-accent/50 transition-colors has-[:checked]:border-primary has-[:checked]:bg-accent"
                        >
                          <RadioGroupItem value={method} id={method.toLowerCase()} className="shrink-0" />
                          <img src={logoUrl} alt={method} className="h-6 w-auto object-contain" />
                        </label>
                      ))}
                    </RadioGroup>
                  </div>

                  <Button
                    onClick={handleCheckout}
                    className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                    disabled={createOrderMutation.isPending || createPaymentMutation.isPending}
                  >
                    {createOrderMutation.isPending || createPaymentMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="mr-2 h-4 w-4" />
                        Beli Sekarang
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {product.description && (
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle>Deskripsi Produk</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{product.description}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Order Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-primary" />
              Konfirmasi Pesanan
            </DialogTitle>
            <DialogDescription>
              Pastikan data pesanan Anda sudah benar sebelum melanjutkan pembayaran
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Product Info */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Gamepad2 className="h-4 w-4" />
                Produk
              </div>
              <div className="pl-6 space-y-1">
                <p className="text-sm font-semibold text-foreground">{product?.name}</p>
                <p className="text-xs text-muted-foreground">Denominasi: {product?.name}</p>
              </div>
            </div>

            {/* Price */}
            <div className="space-y-2">
              <div className="text-sm font-medium text-foreground">Total Pembayaran</div>
              <div className="pl-6">
                <p className="text-2xl font-bold text-primary">
                  Rp {Number(product?.sellingPrice || 0).toLocaleString('id-ID')}
                </p>
              </div>
            </div>

            {/* Game Account Info */}
            <div className="space-y-2 bg-secondary/50 p-3 rounded-lg">
              <div className="text-sm font-medium text-foreground">Informasi Akun Game</div>
              <div className="pl-3 space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">User ID:</span>
                  <span className="font-medium text-foreground">{gameUserId}</span>
                </div>
                {gameZoneId && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Zone ID:</span>
                    <span className="font-medium text-foreground">{gameZoneId}</span>
                  </div>
                )}
                <div className="flex items-start gap-2 mt-2 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-3 w-3 mt-0.5 shrink-0" />
                  <span>Pastikan User ID dan Zone ID sudah benar. Kami tidak bertanggung jawab atas kesalahan input.</span>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-2">
              <div className="text-sm font-medium text-foreground">Metode Pembayaran</div>
              <div className="pl-6 flex items-center gap-3">
                <img src={PAYMENT_LOGOS[paymentMethod as keyof typeof PAYMENT_LOGOS]} alt={paymentMethod} className="h-8 w-auto object-contain" />
                <span className="text-sm font-medium text-foreground">{getPaymentMethodName(paymentMethod)}</span>
              </div>
            </div>

            {/* Customer Info */}
            <div className="space-y-2">
              <div className="text-sm font-medium text-foreground">Data Pembeli</div>
              <div className="pl-6 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Nama:</span>
                  <span className="font-medium text-foreground">{customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email:</span>
                  <span className="font-medium text-foreground">{customerEmail}</span>
                </div>
                {customerPhone && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">WhatsApp:</span>
                    <span className="font-medium text-foreground">{customerPhone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
              disabled={createOrderMutation.isPending || createPaymentMutation.isPending}
            >
              Batal
            </Button>
            <Button
              onClick={confirmOrder}
              disabled={createOrderMutation.isPending || createPaymentMutation.isPending}
              className="bg-primary hover:bg-primary/90"
            >
              {createOrderMutation.isPending || createPaymentMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Lanjutkan Pembayaran
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
