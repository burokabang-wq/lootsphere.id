import SimpleAdminLayout from "@/components/SimpleAdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Loader2, Package, Clock, CheckCircle, XCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type OrderStatus = 'all' | 'pending' | 'processing' | 'completed' | 'failed';

export default function AdminOrders() {
  const [statusFilter, setStatusFilter] = useState<OrderStatus>('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteAllDialogOpen, setDeleteAllDialogOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<number | null>(null);
  const { data: allOrders, isLoading, refetch } = trpc.orders.list.useQuery({ limit: 100 });
  const deleteOrderMutation = trpc.orders.delete.useMutation();
  const deleteAllOrdersMutation = trpc.orders.deleteAll.useMutation();
  const retryOrderMutation = trpc.orders.retry.useMutation();
  const cancelOrderMutation = trpc.orders.cancel.useMutation();
  
  const orders = allOrders?.filter(order => 
    statusFilter === 'all' || order.status === statusFilter
  );

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; icon: any }> = {
      pending: { variant: 'secondary', icon: Clock },
      processing: { variant: 'default', icon: Package },
      completed: { variant: 'default', icon: CheckCircle },
      failed: { variant: 'destructive', icon: XCircle },
    };
    
    const config = variants[status] || variants.pending;
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {status.toUpperCase()}
      </Badge>
    );
  };

  return (
    <SimpleAdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Orders</h1>
          <p className="text-muted-foreground">Manage customer orders and transactions</p>
        </div>

        <div className="flex justify-between items-center gap-4">
          <div className="flex gap-2 flex-wrap">
          <Button 
            variant={statusFilter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter('all')}
          >
            All Orders
          </Button>
          <Button 
            variant={statusFilter === 'pending' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter('pending')}
          >
            Pending
          </Button>
          <Button 
            variant={statusFilter === 'processing' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter('processing')}
          >
            Processing
          </Button>
          <Button 
            variant={statusFilter === 'completed' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter('completed')}
          >
            Completed
          </Button>
          <Button 
            variant={statusFilter === 'failed' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter('failed')}
          >
            Failed
          </Button>
          </div>
          <Button 
            variant="destructive"
            size="sm"
            onClick={() => setDeleteAllDialogOpen(true)}
            disabled={!orders || orders.length === 0}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete All Orders
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : orders && orders.length > 0 ? (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg font-bold">{order.orderNumber}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {new Date(order.createdAt).toLocaleString('id-ID')}
                      </p>
                    </div>
                    {getStatusBadge(order.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Product:</span>
                      <span className="text-sm font-semibold">{order.productName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Customer:</span>
                      <span className="text-sm">{order.customerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Email:</span>
                      <span className="text-sm">{order.customerEmail}</span>
                    </div>
                    {order.gameUserId && (
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Game User ID:</span>
                        <span className="text-sm font-mono">{order.gameUserId}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center pt-2 border-t">
                      <span className="text-sm font-semibold">Total Amount:</span>
                      <span className="text-lg font-bold text-primary">
                        Rp {Number(order.totalAmount).toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="pt-2 flex gap-2 flex-wrap">
                      {order.status === 'failed' && (
                        <Button 
                          variant="default"
                          size="sm"
                          onClick={async () => {
                            try {
                              await retryOrderMutation.mutateAsync({ id: order.id });
                              refetch();
                            } catch (error: any) {
                              alert(error.message || 'Failed to retry order');
                            }
                          }}
                          disabled={retryOrderMutation.isPending}
                        >
                          {retryOrderMutation.isPending ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <Package className="h-4 w-4 mr-2" />
                          )}
                          Retry Order
                        </Button>
                      )}
                      {(order.status === 'pending' || order.status === 'processing') && (
                        <Button 
                          variant="outline"
                          size="sm"
                          onClick={async () => {
                            if (confirm('Cancel this order? Payment will be received but order will be marked as failed.')) {
                              try {
                                await cancelOrderMutation.mutateAsync({ id: order.id });
                                refetch();
                              } catch (error: any) {
                                alert(error.message || 'Failed to cancel order');
                              }
                            }
                          }}
                          disabled={cancelOrderMutation.isPending}
                        >
                          {cancelOrderMutation.isPending ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <XCircle className="h-4 w-4 mr-2" />
                          )}
                          Cancel Order
                        </Button>
                      )}
                      <Button 
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          setOrderToDelete(order.id);
                          setDeleteDialogOpen(true);
                        }}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                No orders found{statusFilter !== 'all' && ` with status "${statusFilter}"`}
              </p>
            </CardContent>
          </Card>
        )}
        
        {/* Delete Single Order Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Order</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this order? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={async () => {
                  if (orderToDelete) {
                    await deleteOrderMutation.mutateAsync({ id: orderToDelete });
                    await refetch();
                    setDeleteDialogOpen(false);
                    setOrderToDelete(null);
                    alert('Order deleted successfully');
                  }
                }}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        
        {/* Delete All Orders Dialog */}
        <AlertDialog open={deleteAllDialogOpen} onOpenChange={setDeleteAllDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete All Orders</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete ALL orders? This will permanently remove all order history and cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={async () => {
                  await deleteAllOrdersMutation.mutateAsync();
                  await refetch();
                  setDeleteAllDialogOpen(false);
                  alert('All orders deleted successfully');
                }}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete All
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </SimpleAdminLayout>
  );
}
