import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { ImageUpload } from '@/components/ImageUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Loader2, Plus, Pencil, Trash2, MoveUp, MoveDown, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function BannerManagement() {
  const { toast } = useToast();
  const utils = trpc.useUtils();

  // Fetch banners
  const { data: banners, isLoading } = trpc.banners.listAll.useQuery();
  
  // Mutations
  const createBannerMutation = trpc.banners.create.useMutation({
    onSuccess: () => {
      utils.banners.list.invalidate();
      setIsDialogOpen(false);
      resetForm();
      toast({ title: 'Success', description: 'Banner created successfully' });
    },
  });

  const updateBannerMutation = trpc.banners.update.useMutation({
    onSuccess: () => {
      utils.banners.list.invalidate();
      setIsDialogOpen(false);
      resetForm();
      toast({ title: 'Success', description: 'Banner updated successfully' });
    },
  });

  const deleteBannerMutation = trpc.banners.delete.useMutation({
    onSuccess: () => {
      utils.banners.list.invalidate();
      toast({ title: 'Success', description: 'Banner deleted successfully' });
    },
  });

  const toggleActiveMutation = trpc.banners.toggleActive.useMutation({
    onSuccess: () => {
      utils.banners.list.invalidate();
      toast({ title: 'Success', description: 'Banner status updated' });
    },
  });

  const reorderMutation = trpc.banners.reorder.useMutation({
    onSuccess: () => {
      utils.banners.list.invalidate();
      toast({ title: 'Success', description: 'Banner order updated' });
    },
  });

  // Form state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    imageUrl: '',
    description: '',
    isActive: true,
  });

  const resetForm = () => {
    setFormData({
      name: '',
      imageUrl: '',
      description: '',
      isActive: true,
    });
    setEditingBanner(null);
  };

  const handleEdit = (banner: any) => {
    setEditingBanner(banner);
    setFormData({
      name: banner.name,
      imageUrl: banner.imageUrl,
      description: banner.description || '',
      isActive: banner.isActive,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (bannerId: number) => {
    if (confirm('Are you sure you want to delete this banner?')) {
      deleteBannerMutation.mutate({ id: bannerId });
    }
  };

  const handleToggleActive = (bannerId: number) => {
    toggleActiveMutation.mutate({ id: bannerId });
  };

  const handleReorder = (bannerId: number, direction: 'up' | 'down') => {
    const currentIndex = banners?.findIndex((b: any) => b.id === bannerId) ?? -1;
    if (currentIndex === -1) return;

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= (banners?.length ?? 0)) return;

    reorderMutation.mutate({
      id: bannerId,
      newDisplayOrder: newIndex,
    });
  };

  const handleImageUpload = async (imageData: string) => {
    // TODO: Implement upload after types are regenerated
    console.log('Upload banner image:', imageData.substring(0, 50));
    setFormData({ ...formData, imageUrl: imageData });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingBanner) {
      updateBannerMutation.mutate({
        id: editingBanner.id,
        ...formData,
      });
    } else {
      createBannerMutation.mutate(formData);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container max-w-6xl py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Banner Management</h1>
          <p className="text-muted-foreground mt-2">
            Manage homepage carousel banners
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Add Banner
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingBanner ? 'Edit Banner' : 'Add New Banner'}</DialogTitle>
              <DialogDescription>
                {editingBanner ? 'Update banner information and image' : 'Create a new banner for homepage carousel'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Banner Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Special Promo - 50% Off"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <ImageUpload
                    label="Banner Image (Recommended: 1920x600px)"
                    currentImage={formData.imageUrl}
                    onUpload={handleImageUpload}
                    maxSizeMB={5}
                    aspectRatio="16/5"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Banner description or link URL"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="rounded"
                  />
                  <Label htmlFor="isActive" className="cursor-pointer">
                    Active (Show on homepage)
                  </Label>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createBannerMutation.isPending || updateBannerMutation.isPending}
                >
                  {(createBannerMutation.isPending || updateBannerMutation.isPending) ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    editingBanner ? 'Update Banner' : 'Create Banner'
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Banners List */}
      <div className="space-y-4">
        {banners?.map((banner: any, index: number) => (
          <Card key={banner.id} className={!banner.isActive ? 'opacity-60' : ''}>
            <CardContent className="p-6">
              <div className="flex gap-6">
                {/* Banner Preview */}
                <div className="w-64 flex-shrink-0">
                  <div className="aspect-[16/5] bg-muted rounded-lg overflow-hidden">
                    {banner.imageUrl ? (
                      <img
                        src={banner.imageUrl}
                        alt={banner.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        No Image
                      </div>
                    )}
                  </div>
                </div>

                {/* Banner Info */}
                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-lg">{banner.name}</h3>
                      {banner.description && (
                        <p className="text-sm text-muted-foreground truncate max-w-md">
                          {banner.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`text-xs px-2 py-1 rounded ${banner.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                          {banner.isActive ? 'Active' : 'Inactive'}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Order: {banner.displayOrder}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleReorder(banner.id, 'up')}
                        disabled={index === 0 || reorderMutation.isPending}
                      >
                        <MoveUp className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleReorder(banner.id, 'down')}
                        disabled={index === (banners?.length ?? 0) - 1 || reorderMutation.isPending}
                      >
                        <MoveDown className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleActive(banner.id)}
                        disabled={toggleActiveMutation.isPending}
                      >
                        {banner.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(banner)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(banner.id)}
                        disabled={deleteBannerMutation.isPending}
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
      </div>

      {banners?.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">No banners yet. Add your first banner!</p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Banner
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
