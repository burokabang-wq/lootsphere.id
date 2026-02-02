import { useState } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Search, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function CheckTransaction() {
  const [orderNumber, setOrderNumber] = useState("");
  const [searchTriggered, setSearchTriggered] = useState(false);
  
  const { data: order, isLoading, refetch } = trpc.orders.getByNumber.useQuery(
    { orderNumber },
    { enabled: searchTriggered && orderNumber.length > 0 }
  );

  const handleSearch = () => {
    if (!orderNumber) {
      toast.error("Masukkan nomor order");
      return;
    }
    setSearchTriggered(true);
    refetch();
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <main className="flex-1 py-12">
        <div className="container max-w-2xl">
          <div className="text-center mb-8">
            <Search className="h-16 w-16 mx-auto text-primary mb-4" />
            <h1 className="text-4xl font-bold text-foreground mb-2">Cek Transaksi</h1>
            <p className="text-muted-foreground">Masukkan nomor order untuk mengecek status transaksi</p>
          </div>
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Cari Order</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="orderNumber">Nomor Order</Label>
                <Input
                  id="orderNumber"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="ORD-XXXXXXXXX"
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <Button onClick={handleSearch} className="w-full bg-accent hover:bg-accent/90" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                Cari
              </Button>

              {searchTriggered && !isLoading && order && (
                <div className="mt-6 p-6 bg-secondary rounded-lg space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Order Number:</span>
                    <span className="font-semibold text-foreground">{order.orderNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Produk:</span>
                    <span className="font-semibold text-foreground">{order.productName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total:</span>
                    <span className="font-semibold text-primary">Rp {Number(order.totalAmount).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status:</span>
                    <span className={`font-semibold ${order.status === 'completed' ? 'text-green-500' : order.status === 'failed' ? 'text-red-500' : 'text-yellow-500'}`}>
                      {order.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              )}

              {searchTriggered && !isLoading && !order && (
                <div className="mt-6 p-6 bg-destructive/10 rounded-lg text-center">
                  <p className="text-destructive">Order tidak ditemukan</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
