import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Clock } from "lucide-react";

// Function to censor middle part of order number for privacy
function censorOrderNumber(orderNumber: string): string {
  if (orderNumber.length <= 8) return orderNumber;
  const start = orderNumber.substring(0, 6);
  const end = orderNumber.substring(orderNumber.length - 4);
  const middle = "*".repeat(Math.min(6, orderNumber.length - 10));
  return `${start}${middle}${end}`;
}

// Function to format date to Indonesian format
function formatDate(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const options: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  return dateObj.toLocaleDateString('id-ID', options);
}

export function RecentTransactions() {
  const { data: recentOrders, isLoading } = trpc.orders.recentCompleted.useQuery({ limit: 10 });

  if (isLoading) {
    return (
      <section className="py-12 bg-card/30">
        <div className="container">
          <div className="text-center">
            <Clock className="h-8 w-8 mx-auto mb-4 text-primary animate-spin" />
            <p className="text-muted-foreground">Memuat transaksi terbaru...</p>
          </div>
        </div>
      </section>
    );
  }

  if (!recentOrders || recentOrders.length === 0) {
    return null;
  }

  return (
    <section className="py-12 bg-card/30">
      <div className="container">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Transaksi Berhasil</h2>
          <p className="text-muted-foreground">10 Transaksi Terakhir yang Berhasil Diproses</p>
        </div>

        <Card className="gaming-border bg-card/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              Riwayat Transaksi Real-time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-3 md:p-4 rounded-lg bg-background/50 border border-border hover:border-primary/50 transition-colors"
                >
                  {/* Mobile: Stacked layout */}
                  <div className="flex flex-col gap-2 md:hidden">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-primary font-semibold truncate max-w-[60%]">
                        {censorOrderNumber(order.orderNumber)}
                      </span>
                      <div className="flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-green-500" />
                        <span className="text-[10px] font-semibold text-green-500">BERHASIL</span>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </div>
                    <div className="text-xs text-foreground font-medium line-clamp-2">
                      {order.brandName ? `${order.brandName} - ${order.productName}` : order.productName}
                    </div>
                  </div>
                  
                  {/* Desktop: Horizontal layout */}
                  <div className="hidden md:flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-mono text-sm text-primary font-semibold">
                          {censorOrderNumber(order.orderNumber)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(order.createdAt)}
                        </span>
                      </div>
                      <div className="text-sm text-foreground font-medium">
                        {order.brandName ? `${order.brandName} - ${order.productName}` : order.productName}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <span className="text-xs font-semibold text-green-500">BERHASIL</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="text-center mt-6">
          <p className="text-xs text-muted-foreground">
            ✨ Transaksi diproses otomatis & real-time • Nomor order disensor untuk privasi
          </p>
        </div>
      </div>
    </section>
  );
}
