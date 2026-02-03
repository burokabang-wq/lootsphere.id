import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { ImageUpload } from '@/components/ImageUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Loader2, Plus, Pencil, Trash2, ExternalLink } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function BrandManagement() {
  const { toast } = useToast();
  const utils = trpc.useUtils();

  // Fetch brands
  const { data: brands, isLoading } = trpc.brands.list.useQuery();
  
  // Mutations
  const createBrandMutation = trpc.brands.create.useMutation({
    onSuccess: () => {
      utils.brands.list.invalidate();
      setIsDialogOpen(false);
      resetForm();
      toast({ title: 'Success', description: 'Brand created successfully' });
    },
  });

  const updateBrandMutation = trpc.brands.update.useMutation({
    onSuccess: () => {
      utils.brands.list.invalidate();
      setIsDialogOpen(false);
      resetForm();
      toast({ title: 'Success', description: 'Brand updated successfully' });
    },
  });

  const deleteBrandMutation = trpc.brands.delete.useMutation({
    onSuccess: () => {
      utils.brands.list.invalidate();
      toast({ title: 'Success', description: 'Brand deleted successfully' });
    },
  });

  const fetchLogoMutation = trpc.brands.fetchLogo.useMutation({
    onSuccess: (result) => {
      if (result.success && result.logoUrl) {
        toast({ title: 'Success', description: 'Logo fetched successfully' });
      } else {
        toast({ title: 'Warning', description: result.error || 'Could not fetch logo', variant: 'destructive' });
      }
    },
  });

  // Bulk fetch state
  const [isBulkFetching, setIsBulkFetching] = useState(false);
  const [bulkFetchProgress, setBulkFetchProgress] = useState({ current: 0, total: 0 });

  // Form state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    logoUrl: '',
    categoryId: 1, // Default to Games category
    appStoreLink: '',
    playStoreLink: '',
  });

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      logoUrl: '',
      categoryId: 1,
      appStoreLink: '',
      playStoreLink: '',
    });
    setEditingBrand(null);
  };

  const handleEdit = (brand: any) => {
    setEditingBrand(brand);
    setFormData({
      name: brand.name,
      slug: brand.slug,
      logoUrl: brand.logoUrl || '',
      categoryId: brand.categoryId || 1,
      appStoreLink: brand.appStoreLink || '',
      playStoreLink: brand.playStoreLink || '',
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (brandId: number) => {
    if (confirm('Are you sure you want to delete this brand?')) {
      deleteBrandMutation.mutate({ id: brandId });
    }
  };

  const handleLogoUpload = async (imageData: string) => {
    // TODO: Implement upload after types are regenerated
    console.log('Upload brand logo:', imageData.substring(0, 50));
    setFormData({ ...formData, logoUrl: imageData });
  };

  const handleBulkFetchLogos = async () => {
    if (!brands || brands.length === 0) {
      toast({ title: 'No brands', description: 'No brands available to fetch logos', variant: 'destructive' });
      return;
    }

    if (!confirm(`Fetch logos for all ${brands.length} brands? This may take a few minutes.`)) {
      return;
    }

    setIsBulkFetching(true);
    setBulkFetchProgress({ current: 0, total: brands.length });

    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < brands.length; i++) {
      const brand = brands[i];
      setBulkFetchProgress({ current: i + 1, total: brands.length });

      try {
        const result = await fetchLogoMutation.mutateAsync({
          appName: brand.name,
          country: 'us',
        });

        if (result.success && result.logoUrl) {
          // Update brand with fetched logo
          await updateBrandMutation.mutateAsync({
            id: brand.id,
            logoUrl: result.logoUrl,
          });
          successCount++;
        } else {
          failCount++;
        }
      } catch (error) {
        console.error(`Failed to fetch logo for ${brand.name}:`, error);
        failCount++;
      }

      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    setIsBulkFetching(false);
    setBulkFetchProgress({ current: 0, total: 0 });
    utils.brands.list.invalidate();

    toast({
      title: 'Bulk fetch completed',
      description: `Successfully fetched ${successCount} logos. Failed: ${failCount}`,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingBrand) {
      updateBrandMutation.mutate({
        id: editingBrand.id,
        ...formData,
      });
    } else {
      createBrandMutation.mutate(formData);
    }
  };

  const handleAutoFetchLogo = async () => {
    // TODO: Implement auto-fetch from app store links
    toast({
      title: 'Feature Coming Soon',
      description: 'Auto-fetch logo from app stores will be available soon',
    });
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
          <h1 className="text-3xl font-bold">Brand Management</h1>
          <p className="text-muted-foreground mt-2">
            Manage game and product brands with logos
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleBulkFetchLogos}
            disabled={isBulkFetching || !brands || brands.length === 0}
          >
            {isBulkFetching ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Fetching {bulkFetchProgress.current}/{bulkFetchProgress.total}
              </>
            ) : (
              <>
                <ExternalLink className="mr-2 h-4 w-4" />
                Auto-Fetch All Logos
              </>
            )}
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="mr-2 h-4 w-4" />
                Add Brand
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingBrand ? 'Edit Brand' : 'Add New Brand'}</DialogTitle>
              <DialogDescription>
                {editingBrand ? 'Update brand information and logo' : 'Create a new brand with logo'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Brand Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                      setFormData({ ...formData, name, slug });
                    }}
                    placeholder="Mobile Legends"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="slug">Slug (URL-friendly)</Label>
                  <Input
                    id="slug"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="mobile-legends"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <ImageUpload
                    label="Brand Logo"
                    currentImage={formData.logoUrl}
                    onUpload={handleLogoUpload}
                    maxSizeMB={2}
                    aspectRatio="1/1"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="appStoreLink">App Store Link</Label>
                    <Input
                      id="appStoreLink"
                      type="url"
                      value={formData.appStoreLink}
                      onChange={(e) => setFormData({ ...formData, appStoreLink: e.target.value })}
                      placeholder="https://apps.apple.com/..."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="playStoreLink">Google Play Link</Label>
                    <Input
                      id="playStoreLink"
                      type="url"
                      value={formData.playStoreLink}
                      onChange={(e) => setFormData({ ...formData, playStoreLink: e.target.value })}
                      placeholder="https://play.google.com/..."
                    />
                  </div>
                </div>

                {(formData.appStoreLink || formData.playStoreLink) && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAutoFetchLogo}
                    className="w-full"
                  >
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Auto-Fetch Logo from App Store
                  </Button>
                )}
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
                  disabled={createBrandMutation.isPending || updateBrandMutation.isPending}
                >
                  {(createBrandMutation.isPending || updateBrandMutation.isPending) ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    editingBrand ? 'Update Brand' : 'Create Brand'
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Brands Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {brands?.map((brand: any) => (
          <Card key={brand.id} className="group relative">
            <CardHeader className="p-4">
              <div className="aspect-square bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                {brand.logoUrl ? (
                  <img
                    src={brand.logoUrl}
                    alt={brand.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="text-4xl font-bold text-muted-foreground">
                    {brand.name.charAt(0)}
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <h3 className="font-semibold text-sm truncate">{brand.name}</h3>
              <p className="text-xs text-muted-foreground truncate">{brand.slug}</p>
              
              <div className="flex gap-2 mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleEdit(brand)}
                >
                  <Pencil className="h-3 w-3" />
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleDelete(brand.id)}
                  disabled={deleteBrandMutation.isPending}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {brands?.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">No brands yet. Add your first brand!</p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Brand
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
