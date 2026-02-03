import { useAuth } from "@/_core/hooks/useAuth";
import SimpleAdminLayout from "@/components/SimpleAdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminBanners() {
  const { user, loading } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<any>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  const bannersQuery = trpc.banners.listAll.useQuery();
  const createBannerMutation = trpc.banners.create.useMutation();
  const updateBannerMutation = trpc.banners.update.useMutation();
  const deleteBannerMutation = trpc.banners.delete.useMutation();

  const handleOpenDialog = (banner?: any) => {
    if (banner) {
      setEditingBanner(banner);
      setName(banner.name);
      setDescription(banner.description || "");
      setImageUrl(banner.imageUrl);
      setDisplayOrder(banner.displayOrder?.toString() || "0");
      setIsActive(banner.isActive);
    } else {
      setEditingBanner(null);
      setName("");
      setDescription("");
      setImageUrl("");
      setDisplayOrder("0");
      setIsActive(true);
    }
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!name || !imageUrl) {
      toast.error("Name and Image URL are required");
      return;
    }

    try {
      if (editingBanner) {
        await updateBannerMutation.mutateAsync({
          id: editingBanner.id,
          name,
          description,
          imageUrl,
          displayOrder: parseInt(displayOrder),
          isActive,
        });
        toast.success("Banner updated successfully");
      } else {
        await createBannerMutation.mutateAsync({
          name,
          description,
          imageUrl,
          displayOrder: parseInt(displayOrder),
          isActive,
        });
        toast.success("Banner created successfully");
      }
      setDialogOpen(false);
      bannersQuery.refetch();
    } catch (error) {
      toast.error("Failed to save banner");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this banner?")) return;

    try {
      await deleteBannerMutation.mutateAsync({ id });
      toast.success("Banner deleted successfully");
      bannersQuery.refetch();
    } catch (error) {
      toast.error("Failed to delete banner");
    }
  };

  if (loading) {
    return (
      <SimpleAdminLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </SimpleAdminLayout>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <SimpleAdminLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold">Access Denied</h2>
          <p className="text-muted-foreground mt-2">You need admin privileges to access this page.</p>
        </div>
      </SimpleAdminLayout>
    );
  }

  return (
    <SimpleAdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Homepage Banners</h1>
            <p className="text-muted-foreground mt-1">
              Manage custom banners displayed on the homepage
            </p>
          </div>
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="mr-2 h-4 w-4" />
            Add Banner
          </Button>
        </div>

        {bannersQuery.isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : (
          <div className="grid gap-4">
            {bannersQuery.data?.map((banner) => (
              <Card key={banner.id}>
                <CardContent className="p-6">
                  <div className="flex gap-6">
                    <div className="w-48 h-32 flex-shrink-0">
                      <img
                        src={banner.imageUrl}
                        alt={banner.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-lg font-semibold">{banner.name}</h3>
                          {banner.description && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {banner.description}
                            </p>
                          )}
                          <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
                            <span>Order: {banner.displayOrder}</span>
                            <span className={banner.isActive ? "text-green-600" : "text-red-600"}>
                              {banner.isActive ? "Active" : "Inactive"}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenDialog(banner)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(banner.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {bannersQuery.data?.length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">
                    No banners yet. Click "Add Banner" to create your first banner.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingBanner ? "Edit Banner" : "Add New Banner"}</DialogTitle>
            <DialogDescription>
              {editingBanner
                ? "Update banner information"
                : "Create a new banner for the homepage"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Banner Name *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Summer Sale 2024"
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Get 50% off on all products"
                className="w-full min-h-[80px] px-3 py-2 rounded-md border border-input bg-background"
              />
            </div>

            <div>
              <Label htmlFor="imageUrl">Image URL *</Label>
              <Input
                id="imageUrl"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/banner.jpg"
                className="font-mono text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="displayOrder">Display Order</Label>
                <Input
                  id="displayOrder"
                  type="number"
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(e.target.value)}
                  placeholder="0"
                />
              </div>

              <div className="flex items-center space-x-2 pt-8">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4"
                />
                <Label htmlFor="isActive">Active</Label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {editingBanner ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SimpleAdminLayout>
  );
}
