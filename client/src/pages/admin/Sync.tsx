import { useAuth } from "@/_core/hooks/useAuth";
import SimpleAdminLayout from "@/components/SimpleAdminLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Loader2, RefreshCw, CheckCircle, XCircle, Clock } from "lucide-react";
import { toast } from "sonner";

export default function AdminSync() {
  const { user, loading } = useAuth();
  const { data: syncLogs, refetch: refetchLogs } = trpc.digiflazz.getSyncLogs.useQuery({ limit: 10 });
  const { data: balance } = trpc.digiflazz.checkBalance.useQuery();
  const syncMutation = trpc.digiflazz.syncProducts.useMutation();

  if (loading) return null;
  if (!user || user.role !== 'admin') {
    window.location.href = '/';
    return null;
  }

  const handleSync = async () => {
    try {
      toast.loading("Syncing products from Digiflazz...");
      const result = await syncMutation.mutateAsync({});
      toast.dismiss();
      toast.success(`Sync completed! Added: ${result.productsAdded}, Updated: ${result.productsUpdated}`);
      refetchLogs();
    } catch (error: any) {
      toast.dismiss();
      toast.error(error.message || "Failed to sync products");
    }
  };

  return (
    <SimpleAdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Digiflazz Sync</h1>
          <p className="text-muted-foreground">Sync products from Digiflazz automatically</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Digiflazz Balance</CardTitle>
              <CardDescription>Current balance in your Digiflazz account</CardDescription>
            </CardHeader>
            <CardContent>
              {balance ? (
                <div className="text-3xl font-bold text-primary">{balance.formatted}</div>
              ) : (
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Manual Sync</CardTitle>
              <CardDescription>Trigger product sync manually</CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={handleSync} 
                disabled={syncMutation.isPending}
                className="w-full"
              >
                {syncMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Syncing...
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Sync Now
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sync History</CardTitle>
            <CardDescription>Recent sync operations</CardDescription>
          </CardHeader>
          <CardContent>
            {syncLogs && syncLogs.length > 0 ? (
              <div className="space-y-3">
                {syncLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                    <div className="flex items-center gap-3">
                      {log.status === 'success' ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : log.status === 'failed' ? (
                        <XCircle className="h-5 w-5 text-red-500" />
                      ) : (
                        <Clock className="h-5 w-5 text-yellow-500" />
                      )}
                      <div>
                        <p className="font-semibold text-foreground">{log.syncType}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(log.createdAt).toLocaleString('id-ID')}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-foreground">
                        +{log.productsAdded} | ~{log.productsUpdated}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {log.status.toUpperCase()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No sync history yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </SimpleAdminLayout>
  );
}
