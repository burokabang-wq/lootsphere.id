import SimpleAdminLayout from "@/components/SimpleAdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Package, Trash2, Edit, Upload, Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function AdminProducts() {
  const [selectedBrandId, setSelectedBrandId] = useState<number | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteAllDialogOpen, setDeleteAllDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<number | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [editForm, setEditForm] = useState({ logoUrl: '', description: '' });
  const [isBulkFetching, setIsBulkFetching] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const bulkFetchImagesMutation = trpc.upload.bulkFetchProductImages.useMutation({
    // Increase timeout to 5 minutes for bulk operations
    context: {
      timeout: 300000, // 5 minutes in milliseconds
    },
  });

  const brandsQuery = trpc.brands.list.useQuery();
  const productsQuery = trpc.products.list.useQuery(
    selectedBrandId !== null ? { brandId: selectedBrandId } : undefined,
    { enabled: selectedBrandId !== null }
  );
  const allProductsQuery = trpc.products.list.useQuery();
  const deleteProductMutation = trpc.products.delete.useMutation();
  const deleteAllProductsMutation = trpc.products.deleteAll.useMutation();
  const updateProductMutation = trpc.products.update.useMutation();

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;
    
    try {
      await deleteProductMutation.mutateAsync({ id: productToDelete });
      toast.success("Product deleted successfully");
      productsQuery.refetch();
      setDeleteDialogOpen(false);
      setProductToDelete(null);
    } catch (error) {
      toast.error("Failed to delete product");
    }
  };

  const handleDeleteAllProducts = async () => {
    try {
      await deleteAllProductsMutation.mutateAsync();
      toast.success("All products deleted successfully");
      productsQuery.refetch();
      brandsQuery.refetch();
      setDeleteAllDialogOpen(false);
      setSelectedBrandId(null);
    } catch (error) {
      toast.error("Failed to delete all products");
    }
  };

  const openDeleteDialog = (productId: number) => {
    setProductToDelete(productId);
    setDeleteDialogOpen(true);
  };

  const openEditDialog = (product: any) => {
    setEditingProduct(product);
    setEditForm({
      logoUrl: product.logoUrl || '',
      description: product.description || '',
    });
    setEditDialogOpen(true);
  };

  const handleUpdateProduct = async () => {
    if (!editingProduct) return;
    
    try {
      await updateProductMutation.mutateAsync({
        id: editingProduct.id,
        logoUrl: editForm.logoUrl || undefined,
        description: editForm.description || undefined,
      });
      toast.success("Product updated successfully");
      productsQuery.refetch();
      setEditDialogOpen(false);
      setEditingProduct(null);
    } catch (error) {
      toast.error("Failed to update product");
    }
  };

  const selectedBrand = brandsQuery.data?.find(b => b.id === selectedBrandId);

  return (
    <SimpleAdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">
              {selectedBrand ? selectedBrand.name : 'Products'}
            </h1>
            <p className="text-muted-foreground">
              {selectedBrand ? 'Manage product denominations' : 'Manage your product brands'}
            </p>
          </div>
          {selectedBrand && (
            <Button
              variant="outline"
              onClick={() => setSelectedBrandId(null)}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Brands
            </Button>
          )}
        </div>

        {!selectedBrand ? (
          // Brands List View
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-sm text-muted-foreground">
                Click on a brand to view and manage its products
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={async () => {
                    setIsBulkFetching(true);
                    try {
                      const result = await bulkFetchImagesMutation.mutateAsync();
                      toast.success(`Fetched ${result.success} product images, ${result.failed} failed`);
                      productsQuery.refetch();
                      allProductsQuery.refetch();
                    } catch (error) {
                      toast.error("Failed to fetch product images");
                    } finally {
                      setIsBulkFetching(false);
                    }
                  }}
                  disabled={isBulkFetching || !allProductsQuery.data || allProductsQuery.data.length === 0}
                >
                  <Download className="mr-2 h-4 w-4" />
                  {isBulkFetching ? "Fetching..." : "Auto-Fetch All Product Images"}
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => setDeleteAllDialogOpen(true)}
                  disabled={!brandsQuery.data || brandsQuery.data.length === 0}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete All Products
                </Button>
              </div>
            </div>

            {/* Search Bar */}
            <div className="flex items-center gap-4 mb-6">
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
            </div>

            {brandsQuery.isLoading ? (
              <div className="text-center py-8">Loading brands...</div>
            ) : brandsQuery.data && brandsQuery.data.length > 0 ? (
              (() => {
                const filteredBrands = brandsQuery.data.filter((brand) =>
                  brand.name.toLowerCase().includes(searchQuery.toLowerCase())
                );
                return filteredBrands.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">No brands found matching "{searchQuery}"</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredBrands.map((brand) => (
                  <Card
                    key={brand.id}
                    className="cursor-pointer hover:border-primary transition-colors"
                    onClick={() => setSelectedBrandId(brand.id)}
                  >
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        {brand.logoUrl ? (
                          <img
                            src={brand.logoUrl}
                            alt={brand.name}
                            className="w-12 h-12 object-contain rounded"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
                            <Package className="h-6 w-6 text-muted-foreground" />
                          </div>
                        )}
                        <div>
                          <CardTitle className="text-lg">{brand.name}</CardTitle>
                          <CardDescription>
                            {Array.isArray(allProductsQuery.data) ? allProductsQuery.data.filter(p => p.brandId === brand.id).length : 0} products
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
                  </div>
                );
               })()
            ) : (
              <Card>
                <CardContent className="py-8 text-center">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No brands found</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Sync products from Digiflazz to get started
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          // Products List View for Selected Brand
          <div className="space-y-4">
            {productsQuery.isLoading ? (
              <div className="text-center py-8">Loading products...</div>
            ) : productsQuery.data && productsQuery.data.length > 0 ? (
              <div className="grid gap-4">
                {productsQuery.data.map((product) => (
                  <Card key={product.id}>
                    <CardContent className="py-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold">{product.name}</h3>
                          <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
                            <span>Price: Rp {Number(product.sellingPrice).toLocaleString('id-ID')}</span>
                            {product.stock !== null && (
                              <span>Stock: {product.stock}</span>
                            )}
                            <span className="font-mono text-xs">{product.digiflazzSku}</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(product)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => openDeleteDialog(product.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-8 text-center">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No products found for this brand</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>

      {/* Delete Product Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this product? This action cannot be undone.
              You can re-sync from Digiflazz to restore it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteProduct}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete All Products Dialog */}
      <AlertDialog open={deleteAllDialogOpen} onOpenChange={setDeleteAllDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete All Products</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete ALL products? This will remove all products from all brands.
              This action cannot be undone, but you can re-sync from Digiflazz to restore them.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteAllProducts} className="bg-destructive">
              Delete All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Product Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
            <DialogDescription>
              Update logo and description for {editingProduct?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="logoUrl">Logo URL</Label>
              <Input
                id="logoUrl"
                placeholder="https://example.com/logo.png"
                value={editForm.logoUrl}
                onChange={(e) => setEditForm({ ...editForm, logoUrl: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Upload logo to S3 using manus-upload-file command and paste the CDN URL here
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Enter product description..."
                rows={6}
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Describe the product features, benefits, and usage instructions
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateProduct}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SimpleAdminLayout>
  );
}
