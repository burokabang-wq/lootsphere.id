import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Gamepad2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { data: product, isLoading } = trpc.products.getBySlug.useQuery({ slug: slug! });
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [gameUserId, setGameUserId] = useState("");
  const [gameZoneId, setGameZoneId] = useState("");

  const createOrder = trpc.orders.create.useMutation({
    onSuccess: (order) => {
      toast.success("Order berhasil dibuat!");
      // Redirect to payment
      window.location.href = `/payment/${order.orderNumber}`;
    },
    onError: (error) => {
      toast.error(error.message || "Gagal membuat order");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;

    createOrder.mutate({
      productId: product.id,
      customerEmail,
      customerName,
      customerPhone,
      gameUserId,
      gameZoneId,
    });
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
            <Button onClick={() => window.history.back()}>Kembali</Button>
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
                  <CardTitle className="text-2xl text-foreground">{product.name}</CardTitle>
                  <p className="text-muted-foreground">{product.description}</p>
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
                  <CardTitle>Form Pembelian</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="gameUserId">User ID Game</Label>
                      <Input
                        id="gameUserId"
                        value={gameUserId}
                        onChange={(e) => setGameUserId(e.target.value)}
                        placeholder="Masukkan User ID"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="gameZoneId">Zone ID (Opsional)</Label>
                      <Input
                        id="gameZoneId"
                        value={gameZoneId}
                        onChange={(e) => setGameZoneId(e.target.value)}
                        placeholder="Masukkan Zone ID jika diperlukan"
                      />
                    </div>

                    <div>
                      <Label htmlFor="customerName">Nama Lengkap</Label>
                      <Input
                        id="customerName"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Masukkan nama lengkap"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="customerEmail">Email</Label>
                      <Input
                        id="customerEmail"
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="email@example.com"
                        required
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

                    <Button
                      type="submit"
                      className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                      disabled={createOrder.isPending}
                    >
                      {createOrder.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Memproses...
                        </>
                      ) : (
                        'Beli Sekarang'
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
