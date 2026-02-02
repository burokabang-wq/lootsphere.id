import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Image as ImageIcon, Link as LinkIcon, Upload } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminBrands() {
  const { user, loading } = useAuth();
  const [editingBrand, setEditingBrand] = useState<any>(null);
  const [brandName, setBrandName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [uploadMethod, setUploadMethod] = useState<"url" | "file">("url");

  const brandsQuery = trpc.brands.list.useQuery();
  const updateBrandMutation = trpc.brands.update.useMutation();

  const handleEditBrand = (brand: any) => {
    setEditingBrand(brand);
    setBrandName(brand.name || "");
    setLogoUrl(brand.logoUrl || "");
    setLogoPreview(brand.logoUrl || "");
    setLogoFile(null);
    setUploadMethod("url");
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
        logoUrl: finalLogoUrl,
      });

      toast.success("Brand updated successfully");
      brandsQuery.refetch();
      setEditingBrand(null);
      setBrandName("");
      setLogoUrl("");
      setLogoFile(null);
      setLogoPreview("");
    } catch (error) {
      toast.error("Failed to update logo");
    }
  };

  if (loading) return null;
  if (!user || user.role !== 'admin') {
    window.location.href = '/';
    return null;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Brand Management</h1>
          <p className="text-muted-foreground">Manage brand logos and information</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {brandsQuery.data?.map((brand) => (
            <Card key={brand.id}>
              <CardHeader>
                <CardTitle className="text-lg">{brand.name}</CardTitle>
                <CardDescription>{brand.description}</CardDescription>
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
                <Button 
                  onClick={() => handleEditBrand(brand)}
                  className="w-full gap-2"
                  variant="outline"
                >
                  <Pencil className="h-4 w-4" />
                  Edit Brand
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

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
            </div>

            <Tabs value={uploadMethod} onValueChange={(v) => setUploadMethod(v as "url" | "file")}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="url" className="gap-2">
                  <LinkIcon className="h-4 w-4" />
                  URL
                </TabsTrigger>
                <TabsTrigger value="file" className="gap-2">
                  <Upload className="h-4 w-4" />
                  Upload File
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
                disabled={!logoPreview || updateBrandMutation.isPending}
              >
                {updateBrandMutation.isPending ? "Saving..." : "Save Logo"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
