import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Search, Package, Clock, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { RecentTransactions } from "@/components/RecentTransactions";

export default function CheckTransaction() {
  const [orderNumber, setOrderNumber] = useState("");
  const [searchedOrderNumber, setSearchedOrderNumber] = useState("");
  
  const { data: order, isLoading, error } = trpc.orders.getByNumber.useQuery(
    { orderNumber: searchedOrderNumber },
    { enabled: searchedOrderNumber.length > 0 }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim()) {
      toast.error("Please enter an order number");
      return;
    }
    setSearchedOrderNumber(orderNumber.trim());
  };

  const getStatusConfig = (status: string) => {
    const configs: Record<string, { variant: any; icon: any; color: string; label: string }> = {
      pending: { 
        variant: 'secondary', 
        icon: Clock, 
        color: 'text-yellow-500',
        label: 'Pending Payment'
      },
      processing: { 
        variant: 'default', 
        icon: Package, 
        color: 'text-blue-500',
        label: 'Processing'
      },
      completed: { 
        variant: 'default', 
        icon: CheckCircle, 
        color: 'text-green-500',
        label: 'Completed'
      },
      failed: { 
        variant: 'destructive', 
        icon: XCircle, 
        color: 'text-red-500',
        label: 'Failed'
      },
    };
    
    return configs[status] || configs.pending;
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      
      <main className="flex-1 container py-12">
        <div className="max-w-2xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-foreground">Track Your Order</h1>
            <p className="text-muted-foreground">
              Enter your order number to check the status of your transaction
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Order Tracking</CardTitle>
              <CardDescription>
                Format: LSID-PRODUCTCODE-XXXX (e.g., LSID-MLBB-8472)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSearch} className="flex gap-2">
                <Input
                  placeholder="Enter your order number..."
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  className="flex-1"
                />
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Search className="h-4 w-4 mr-2" />
                      Search
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {searchedOrderNumber && (
            <>
              {isLoading ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                    <p className="text-muted-foreground mt-4">Searching for your order...</p>
                  </CardContent>
                </Card>
              ) : error || !order ? (
                <Card className="border-destructive">
                  <CardContent className="py-12 text-center">
                    <XCircle className="h-12 w-12 mx-auto text-destructive mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Order Not Found</h3>
                    <p className="text-muted-foreground">
                      No order found with number: <span className="font-mono font-semibold">{searchedOrderNumber}</span>
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Please check your order number and try again
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-2xl font-bold">{order.orderNumber}</CardTitle>
                        <CardDescription className="mt-2">
                          Order placed on {new Date(order.createdAt).toLocaleString('id-ID', {
                            dateStyle: 'long',
                            timeStyle: 'short'
                          })}
                        </CardDescription>
                      </div>
                      {(() => {
                        const config = getStatusConfig(order.status);
                        const Icon = config.icon;
                        return (
                          <Badge variant={config.variant} className="flex items-center gap-2 px-4 py-2">
                            <Icon className="h-4 w-4" />
                            <span className="font-semibold">{config.label}</span>
                          </Badge>
                        );
                      })()}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-4 p-4 bg-secondary rounded-lg">
                      <h3 className="font-semibold text-lg">Order Details</h3>
                      
                      <div className="grid gap-3">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Product:</span>
                          <span className="font-semibold">{order.productName}</span>
                        </div>
                        
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Quantity:</span>
                          <span className="font-semibold">{order.quantity}x</span>
                        </div>
                        
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Unit Price:</span>
                          <span className="font-semibold">
                            Rp {Number(order.unitPrice).toLocaleString('id-ID')}
                          </span>
                        </div>
                        
                        <div className="flex justify-between items-center pt-3 border-t">
                          <span className="text-lg font-semibold">Total Amount:</span>
                          <span className="text-2xl font-bold text-primary">
                            Rp {Number(order.totalAmount).toLocaleString('id-ID')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-4 p-4 bg-secondary rounded-lg">
                      <h3 className="font-semibold text-lg">Customer Information</h3>
                      
                      <div className="grid gap-3">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Name:</span>
                          <span className="font-semibold">{order.customerName}</span>
                        </div>
                        
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Email:</span>
                          <span className="font-semibold">{order.customerEmail}</span>
                        </div>
                        
                        {order.customerPhone && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Phone:</span>
                            <span className="font-semibold">{order.customerPhone}</span>
                          </div>
                        )}
                        
                        {order.gameUserId && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Game User ID:</span>
                            <span className="font-mono font-semibold">{order.gameUserId}</span>
                          </div>
                        )}
                        
                        {order.gameZoneId && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Game Zone ID:</span>
                            <span className="font-mono font-semibold">{order.gameZoneId}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {order.status === 'pending' && (
                      <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                        <p className="text-sm text-yellow-700 dark:text-yellow-300">
                          <strong>Waiting for payment:</strong> Please complete your payment to process this order.
                        </p>
                      </div>
                    )}

                    {order.status === 'processing' && (
                      <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                        <p className="text-sm text-blue-700 dark:text-blue-300">
                          <strong>Processing:</strong> Your order is being processed. You will receive your items shortly.
                        </p>
                      </div>
                    )}

                    {order.status === 'completed' && (
                      <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                        <p className="text-sm text-green-700 dark:text-green-300">
                          <strong>Success:</strong> Your order has been completed successfully! Check your email for details.
                        </p>
                      </div>
                    )}

                    {order.status === 'failed' && (
                      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                        <p className="text-sm text-red-700 dark:text-red-300">
                          <strong>Failed:</strong> Your order could not be completed. Please contact support for assistance.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {/* Recent Successful Transactions */}
          <div className="mt-12">
            <RecentTransactions />
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
