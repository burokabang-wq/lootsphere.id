import SimpleAdminLayout from "@/components/SimpleAdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Image as ImageIcon, Link as LinkIcon, Upload, Trash2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminBrands() {
  const [editingBrand, setEditingBrand] = useState<any>(null);
  const [brandName, setBrandName] = useState("");
  const [categoryId, setCategoryId] = useState<number>(1);
  const [logoUrl, setLogoUrl] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [uploadMethod, setUploadMethod] = useState<"url" | "file" | "auto">("url");
  const [deletingBrandId, setDeletingBrandId] = useState<number | null>(null);
  const [autoFetchName, setAutoFetchName] = useState("");
  const [isFetchingLogo, setIsFetchingLogo] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const brandsQuery = trpc.brands.list.useQuery();
  const updateBrandMutation = trpc.brands.update.useMutation();
  const deleteBrandMutation = trpc.brands.delete.useMutation();
  const fetchLogoMutation = trpc.brands.fetchLogo.useMutation();
  const bulkActivateMutation = trpc.brands.bulkActivate.useMutation();

  const handleEditBrand = (brand: any) => {
    setEditingBrand(brand);
    setBrandName(brand.name || "");
    setCategoryId(brand.categoryId || 1);
    setLogoUrl(brand.logoUrl || "");
    setLogoPreview(brand.logoUrl || "");
    setLogoFile(null);
    setUploadMethod("url");
    setAutoFetchName(brand.name || "");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlChange = (url: string) => {
    setLogoUrl(url);
    setLogoPreview(url);
  };

  const handleAutoFetchLogo = async () => {
    if (!autoFetchName.trim()) {
      toast.error("Please enter app name to search");
      return;
    }

    setIsFetchingLogo(true);
    try {
      const result = await fetchLogoMutation.mutateAsync({
        appName: autoFetchName,
        country: "us",
      });

      if (result.success && result.logoUrl) {
        setLogoUrl(result.logoUrl);
        setLogoPreview(result.logoUrl);
        toast.success(`Logo found from ${result.source === 'itunes' ? 'App Store' : 'Google Play'}!`);
      } else {
        toast.error(result.error || "Failed to fetch logo");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to fetch logo");
    } finally {
      setIsFetchingLogo(false);
    }
  };

  const handleSaveLogo = async () => {
    if (!editingBrand) return;

    try {
      let finalLogoUrl = logoUrl;

      // If file upload, convert to base64 data URL
      if (uploadMethod === "file" && logoFile) {
        finalLogoUrl = logoPreview; // Use the preview which is already base64
      }

      await updateBrandMutation.mutateAsync({
        id: editingBrand.id,
        name: brandName,
        categoryId: categoryId,
        logoUrl: finalLogoUrl,
      });

      toast.success("Brand updated successfully");
      brandsQuery.refetch();
      setEditingBrand(null);
      setBrandName("");
      setCategoryId(1);
      setLogoUrl("");
      setLogoFile(null);
      setLogoPreview("");
    } catch (error) {
      toast.error("Failed to update brand");
    }
  };

  const handleDeleteBrand = async (brandId: number) => {
    try {
      await deleteBrandMutation.mutateAsync({ id: brandId });
      toast.success("Brand deleted successfully");
      brandsQuery.refetch();
      setDeletingBrandId(null);
    } catch (error) {
      toast.error("Failed to delete brand");
    }
  };

  // Filter brands based on search query
  const filteredBrands = brandsQuery.data?.filter((brand) =>
    brand.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <SimpleAdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Brand Management</h1>
          <p className="text-muted-foreground">Manage brand logos and information</p>
        </div>

        {/* Search Bar and Actions */}
        <div className="flex items-center gap-4">
          <Input
            placeholder="Search brands by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-md"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              onClick={() => setSearchQuery("")}
            >
              Clear
            </Button>
          )}
          <Button
            onClick={() => {
              bulkActivateMutation.mutate(undefined, {
                onSuccess: (data) => {
                  toast.success(`Successfully activated ${data.count} brands`);
                  brandsQuery.refetch();
                },
                onError: (error) => {
                  toast.error(`Failed to activate brands: ${error.message}`);
                }
              });
            }}
            disabled={bulkActivateMutation.isPending}
            variant="default"
          >
            {bulkActivateMutation.isPending ? "Activating..." : "Activate All Brands"}
          </Button>
        </div>

        {filteredBrands.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No brands found matching "{searchQuery}"</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBrands.map((brand) => (
            <Card key={brand.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{brand.name}</CardTitle>
                    <CardDescription>{brand.description}</CardDescription>
                  </div>
                  <Badge variant={brand.categoryId === 1 ? "default" : brand.categoryId === 2 ? "secondary" : "outline"}>
                    {brand.categoryId === 1 ? "Games" : brand.categoryId === 2 ? "Vouchers" : "PPOB"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="aspect-video bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                  {brand.logoUrl ? (
                    <img 
                      src={brand.logoUrl} 
                      alt={brand.name}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="text-center text-muted-foreground">
                      <ImageIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No logo</p>
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button 
                    onClick={() => handleEditBrand(brand)}
                    className="flex-1 gap-2"
                    variant="outline"
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button 
                    onClick={() => setDeletingBrandId(brand.id)}
                    className="gap-2"
                    variant="destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          </div>
        )}

        {/* Edit Logo Dialog */}
        <Dialog open={!!editingBrand} onOpenChange={(open) => !open && setEditingBrand(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Brand - {editingBrand?.name}</DialogTitle>
              <DialogDescription>
                Edit brand name and logo
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <Label htmlFor="brandName">Brand Name</Label>
                <Input
                  id="brandName"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Enter brand name"
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select value={categoryId.toString()} onValueChange={(v) => setCategoryId(Number(v))}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Games</SelectItem>
                    <SelectItem value="2">Vouchers</SelectItem>
                    <SelectItem value="3">PPOB</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Tabs value={uploadMethod} onValueChange={(v) => setUploadMethod(v as "url" | "file" | "auto")}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="url" className="gap-2">
                  <LinkIcon className="h-4 w-4" />
                  URL
                </TabsTrigger>
                <TabsTrigger value="file" className="gap-2">
                  <Upload className="h-4 w-4" />
                  Upload File
                </TabsTrigger>
                <TabsTrigger value="auto" className="gap-2">
                  <ImageIcon className="h-4 w-4" />
                  Auto-Fetch
                </TabsTrigger>
              </TabsList>

              <TabsContent value="url" className="space-y-4">
                <div>
                  <Label htmlFor="logoUrl">Logo URL</Label>
                  <Input
                    id="logoUrl"
                    value={logoUrl}
                    onChange={(e) => handleUrlChange(e.target.value)}
                    placeholder="https://example.com/logo.png"
                    className="mt-2"
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    Enter the URL of an image hosted online
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="file" className="space-y-4">
                <div>
                  <Label htmlFor="logoFile">Upload Logo</Label>
                  <Input
                    id="logoFile"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="mt-2"
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    Select an image file from your computer (PNG, JPG, etc.)
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="auto" className="space-y-4">
                <div>
                  <Label htmlFor="autoFetchName">App Name</Label>
                  <Input
                    id="autoFetchName"
                    value={autoFetchName}
                    onChange={(e) => setAutoFetchName(e.target.value)}
                    placeholder="e.g., Mobile Legends, Free Fire, PUBG"
                    className="mt-2"
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    Enter the app name to search on App Store and Google Play
                  </p>
                </div>
                <Button
                  onClick={handleAutoFetchLogo}
                  disabled={isFetchingLogo || !autoFetchName.trim()}
                  className="w-full"
                >
                  {isFetchingLogo ? "Fetching..." : "Fetch Logo"}
                </Button>
              </TabsContent>
            </Tabs>

            {/* Logo Preview */}
            {logoPreview && (
              <div className="space-y-2">
                <Label>Preview</Label>
                <div className="aspect-video bg-muted rounded-lg flex items-center justify-center overflow-hidden border-2 border-border">
                  <img 
                    src={logoPreview} 
                    alt="Logo preview"
                    className="w-full h-full object-contain"
                    onError={() => {
                      toast.error("Failed to load image");
                      setLogoPreview("");
                    }}
                  />
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingBrand(null)}>
                Cancel
              </Button>
              <Button 
                onClick={handleSaveLogo}
                disabled={updateBrandMutation.isPending}
              >
                {updateBrandMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={!!deletingBrandId} onOpenChange={(open) => !open && setDeletingBrandId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete this brand and all its products. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deletingBrandId && handleDeleteBrand(deletingBrandId)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete Brand
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </SimpleAdminLayout>
  );
}
