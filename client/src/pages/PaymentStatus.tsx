import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, Clock, XCircle, AlertCircle, Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";

export default function PaymentStatus() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const [, setLocation] = useLocation();
  const [pollingEnabled, setPollingEnabled] = useState(true);

  // Fetch order details with polling
  const { data: order, isLoading, refetch } = trpc.orders.getByNumber.useQuery(
    { orderNumber: orderNumber! },
    {
      enabled: !!orderNumber,
      refetchInterval: pollingEnabled ? 3000 : false, // Poll every 3 seconds
    }
  );

  // Payment info will be added to order or fetched separately if needed
  // For now, we'll work with order data only

  // Stop polling when order is completed or failed
  useEffect(() => {
    if (order && (order.status === "completed" || order.status === "failed")) {
      setPollingEnabled(false);
    }
  }, [order?.status]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} berhasil disalin!`);
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "pending":
        return {
          icon: <Clock className="h-12 w-12 text-yellow-500" />,
          title: "Menunggu Pembayaran",
          description: "Silakan selesaikan pembayaran Anda",
          color: "text-yellow-500",
          bgColor: "bg-yellow-500/10",
        };
      case "paid":
        return {
          icon: <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />,
          title: "Pembayaran Diterima",
          description: "Sedang memproses pesanan Anda...",
          color: "text-blue-500",
          bgColor: "bg-blue-500/10",
        };
      case "processing":
        return {
          icon: <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />,
          title: "Memproses Pesanan",
          description: "Pesanan Anda sedang diproses...",
          color: "text-blue-500",
          bgColor: "bg-blue-500/10",
        };
      case "completed":
        return {
          icon: <CheckCircle2 className="h-12 w-12 text-green-500" />,
          title: "Pesanan Berhasil",
          description: "Pesanan Anda telah selesai diproses",
          color: "text-green-500",
          bgColor: "bg-green-500/10",
        };
      case "failed":
        return {
          icon: <XCircle className="h-12 w-12 text-red-500" />,
          title: "Pesanan Gagal",
          description: "Terjadi kesalahan saat memproses pesanan",
          color: "text-red-500",
          bgColor: "bg-red-500/10",
        };
      case "cancelled":
        return {
          icon: <AlertCircle className="h-12 w-12 text-gray-500" />,
          title: "Pesanan Dibatalkan",
          description: "Pesanan Anda telah dibatalkan",
          color: "text-gray-500",
          bgColor: "bg-gray-500/10",
        };
      default:
        return {
          icon: <Clock className="h-12 w-12 text-gray-500" />,
          title: "Status Tidak Diketahui",
          description: "",
          color: "text-gray-500",
          bgColor: "bg-gray-500/10",
        };
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navigation />
        <div className="flex-1 flex items-center justify-center">
          <Card className="max-w-md w-full mx-4">
            <CardContent className="pt-6 text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold mb-2">Pesanan Tidak Ditemukan</h2>
              <p className="text-muted-foreground mb-4">
                Nomor pesanan tidak valid atau tidak ditemukan
              </p>
              <Button onClick={() => setLocation("/")}>Kembali ke Beranda</Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  const statusConfig = getStatusConfig(order.status);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />

      <main className="flex-1 py-12">
        <div className="container max-w-4xl">
          {/* Status Header */}
          <Card className={`mb-6 ${statusConfig.bgColor} border-2`}>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                {statusConfig.icon}
                <h1 className={`text-2xl font-bold mt-4 mb-2 ${statusConfig.color}`}>
                  {statusConfig.title}
                </h1>
                <p className="text-muted-foreground">{statusConfig.description}</p>
                {pollingEnabled && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Status akan diperbarui otomatis setiap 3 detik
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Order Details */}
            <Card>
              <CardHeader>
                <CardTitle>Detail Pesanan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Nomor Pesanan:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{order.orderNumber}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={() => copyToClipboard(order.orderNumber, "Nomor pesanan")}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Produk:</span>
                  <span className="font-medium text-right">{order.productName}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">User ID:</span>
                  <span className="font-medium">{order.gameUserId}</span>
                </div>

                {order.gameZoneId && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Zone ID:</span>
                    <span className="font-medium">{order.gameZoneId}</span>
                  </div>
                )}

                <div className="flex justify-between text-sm pt-3 border-t">
                  <span className="text-muted-foreground">Total:</span>
                  <span className="font-bold text-lg text-primary">
                    Rp {Number(order.totalAmount).toLocaleString("id-ID")}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Customer Info */}
            <Card>
              <CardHeader>
                <CardTitle>Data Pembeli</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Nama:</span>
                  <span className="font-medium">{order.customerName}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Email:</span>
                  <span className="font-medium">{order.customerEmail}</span>
                </div>

                {order.customerPhone && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">WhatsApp:</span>
                    <span className="font-medium">{order.customerPhone}</span>
                  </div>
                )}

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tanggal:</span>
                  <span className="font-medium">
                    {new Date(order.createdAt).toLocaleString("id-ID")}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment Details */}
          {/* TODO: Add payment details from transaction table */}
          {order && order.status === "pending" && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Informasi Pembayaran</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Metode Pembayaran:</span>
                  <span className="font-medium">{order.paymentMethod}</span>
                </div>

                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-yellow-500 shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-yellow-500 mb-1">Penting!</p>
                      <p className="text-muted-foreground">
                        Selesaikan pembayaran dalam waktu yang ditentukan. Halaman ini akan
                        otomatis memperbarui status pembayaran Anda.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Success Message */}
          {order.status === "completed" && (
            <Card className="mt-6 bg-green-500/10 border-green-500/20">
              <CardContent className="pt-6">
                <div className="text-center">
                  <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-xl font-bold mb-2">Terima Kasih!</h3>
                  <p className="text-muted-foreground mb-4">
                    Pesanan Anda telah berhasil diproses. Diamond/item akan masuk ke akun game
                    Anda dalam beberapa menit.
                  </p>
                  <Button onClick={() => setLocation("/")}>Kembali ke Beranda</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Failed Message */}
          {order.status === "failed" && (
            <Card className="mt-6 bg-red-500/10 border-red-500/20">
              <CardContent className="pt-6">
                <div className="text-center">
                  <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                  <h3 className="text-xl font-bold mb-2">Pesanan Gagal</h3>
                  <p className="text-muted-foreground mb-4">
                    Maaf, terjadi kesalahan saat memproses pesanan Anda. Silakan hubungi customer
                    service untuk bantuan.
                  </p>
                  <div className="flex gap-2 justify-center">
                    <Button variant="outline" onClick={() => setLocation("/")}>
                      Kembali ke Beranda
                    </Button>
                    <Button onClick={() => refetch()}>Coba Lagi</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
