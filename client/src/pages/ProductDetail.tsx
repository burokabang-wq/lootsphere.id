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
import { Link } from "wouter";
import { toast } from "sonner";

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

  const createOrderMutation = trpc.orders.create.useMutation();
  const createPaymentMutation = trpc.payment.createPayment.useMutation();

  const handleCheckout = async () => {
    if (!product) return;

    if (!customerName || !customerEmail) {
      toast.error("Mohon lengkapi data customer");
      return;
    }

    if (!gameUserId) {
      toast.error("Mohon masukkan User ID game");
      return;
    }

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
            {/* Product Image */}
            <Card className="bg-card border-border">
              <CardContent className="p-8">
                <div className="aspect-square bg-secondary rounded-lg flex items-center justify-center p-8">
                  <Gamepad2 className="h-32 w-32 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>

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
                    <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="grid grid-cols-3 gap-2">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="QRIS" id="qris" />
                        <Label htmlFor="qris" className="cursor-pointer text-sm">QRIS</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="BCAVA" id="bca" />
                        <Label htmlFor="bca" className="cursor-pointer text-sm">BCA</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="BRIVA" id="bri" />
                        <Label htmlFor="bri" className="cursor-pointer text-sm">BRI</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="BNIVA" id="bni" />
                        <Label htmlFor="bni" className="cursor-pointer text-sm">BNI</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="MANDIRIVA" id="mandiri" />
                        <Label htmlFor="mandiri" className="cursor-pointer text-sm">Mandiri</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="PERMATAVA" id="permata" />
                        <Label htmlFor="permata" className="cursor-pointer text-sm">Permata</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="OVO" id="ovo" />
                        <Label htmlFor="ovo" className="cursor-pointer text-sm">OVO</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="DANA" id="dana" />
                        <Label htmlFor="dana" className="cursor-pointer text-sm">Dana</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="GOPAY" id="gopay" />
                        <Label htmlFor="gopay" className="cursor-pointer text-sm">GoPay</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="SHOPEEPAY" id="shopeepay" />
                        <Label htmlFor="shopeepay" className="cursor-pointer text-sm">ShopeePay</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="ALFAMART" id="alfamart" />
                        <Label htmlFor="alfamart" className="cursor-pointer text-sm">Alfamart</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="INDOMARET" id="indomaret" />
                        <Label htmlFor="indomaret" className="cursor-pointer text-sm">Indomaret</Label>
                      </div>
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
    </div>
  );
}
