import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, Plus, Pencil, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';

export default function ProductPromos() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedPromo, setSelectedPromo] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    productId: '',
    discountPercentage: '',
    startDate: '',
    endDate: '',
  });

  const { data: promos, isLoading, refetch } = trpc.productPromos.list.useQuery();
  const { data: products } = trpc.products.list.useQuery();
  
  const createMutation = trpc.productPromos.create.useMutation({
    onSuccess: () => {
      toast.success('Promo berhasil dibuat!');
      setIsCreateDialogOpen(false);
      refetch();
      resetForm();
    },
    onError: (error) => {
      toast.error(`Gagal membuat promo: ${error.message}`);
    },
  });

  const updateMutation = trpc.productPromos.update.useMutation({
    onSuccess: () => {
      toast.success('Promo berhasil diupdate!');
      setIsEditDialogOpen(false);
      refetch();
      resetForm();
    },
    onError: (error) => {
      toast.error(`Gagal update promo: ${error.message}`);
    },
  });

  const deleteMutation = trpc.productPromos.delete.useMutation({
    onSuccess: () => {
      toast.success('Promo berhasil dihapus!');
      refetch();
    },
    onError: (error) => {
      toast.error(`Gagal hapus promo: ${error.message}`);
    },
  });

  const toggleActiveMutation = trpc.productPromos.toggleActive.useMutation({
    onSuccess: () => {
      toast.success('Status promo berhasil diubah!');
      refetch();
    },
    onError: (error) => {
      toast.error(`Gagal ubah status: ${error.message}`);
    },
  });

  const resetForm = () => {
    setFormData({
      productId: '',
      discountPercentage: '',
      startDate: '',
      endDate: '',
    });
    setSelectedPromo(null);
  };

  const handleCreate = () => {
    if (!formData.productId || !formData.discountPercentage || !formData.startDate || !formData.endDate) {
      toast.error('Semua field harus diisi!');
      return;
    }

    createMutation.mutate({
      productId: parseInt(formData.productId),
      discountPercentage: parseInt(formData.discountPercentage),
      startDate: new Date(formData.startDate),
      endDate: new Date(formData.endDate),
    });
  };

  const handleEdit = (promo: any) => {
    setSelectedPromo(promo);
    setFormData({
      productId: promo.productId.toString(),
      discountPercentage: promo.discountPercentage.toString(),
      startDate: new Date(promo.startDate).toISOString().slice(0, 16),
      endDate: new Date(promo.endDate).toISOString().slice(0, 16),
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdate = () => {
    if (!selectedPromo || !formData.productId || !formData.discountPercentage || !formData.startDate || !formData.endDate) {
      toast.error('Semua field harus diisi!');
      return;
    }

    updateMutation.mutate({
      id: selectedPromo.id,
      productId: parseInt(formData.productId),
      discountPercentage: parseInt(formData.discountPercentage),
      startDate: new Date(formData.startDate),
      endDate: new Date(formData.endDate),
    });
  };

  const handleDelete = (id: number) => {
    if (confirm('Yakin ingin menghapus promo ini?')) {
      deleteMutation.mutate({ id });
    }
  };

  const handleToggleActive = (id: number) => {
    toggleActiveMutation.mutate({ id });
  };

  const getProductName = (productId: number) => {
    const product = products?.find(p => p.id === productId);
    return product?.name || `Product ID: ${productId}`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isPromoActive = (promo: any) => {
    const now = new Date();
    const start = new Date(promo.startDate);
    const end = new Date(promo.endDate);
    return promo.isActive && now >= start && now <= end;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Product Promos</h1>
          <p className="text-muted-foreground mt-1">Kelola promo dengan countdown timer untuk produk</p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="w-4 h-4 mr-2" />
              Tambah Promo
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tambah Promo Baru</DialogTitle>
              <DialogDescription>Buat promo dengan batas waktu untuk produk tertentu</DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="product">Produk</Label>
                <Select value={formData.productId} onValueChange={(value) => setFormData({ ...formData, productId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih produk" />
                  </SelectTrigger>
                  <SelectContent>
                    {products?.map((product) => (
                      <SelectItem key={product.id} value={product.id.toString()}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="discount">Diskon (%)</Label>
                <Input
                  id="discount"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="Contoh: 20"
                  value={formData.discountPercentage}
                  onChange={(e) => setFormData({ ...formData, discountPercentage: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="startDate">Tanggal Mulai</Label>
                <Input
                  id="startDate"
                  type="datetime-local"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="endDate">Tanggal Berakhir</Label>
                <Input
                  id="endDate"
                  type="datetime-local"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Batal
              </Button>
              <Button onClick={handleCreate} disabled={createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Buat Promo
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {promos && promos.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              Belum ada promo. Klik "Tambah Promo" untuk membuat promo baru.
            </CardContent>
          </Card>
        ) : (
          promos?.map((promo) => (
            <Card key={promo.id} className={isPromoActive(promo) ? 'border-green-500' : ''}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{getProductName(promo.productId)}</CardTitle>
                    <CardDescription className="mt-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-lg text-primary">
                          {promo.discountPercentage}% OFF
                        </span>
                        {isPromoActive(promo) && (
                          <span className="px-2 py-1 bg-green-500 text-white text-xs rounded-full">
                            AKTIF
                          </span>
                        )}
                        {!promo.isActive && (
                          <span className="px-2 py-1 bg-gray-500 text-white text-xs rounded-full">
                            NONAKTIF
                          </span>
                        )}
                      </div>
                      <div className="mt-2 text-sm">
                        <div>Mulai: {formatDate(promo.startDate)}</div>
                        <div>Berakhir: {formatDate(promo.endDate)}</div>
                      </div>
                    </CardDescription>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleToggleActive(promo.id)}
                      disabled={toggleActiveMutation.isPending}
                    >
                      {promo.isActive ? (
                        <ToggleRight className="w-5 h-5 text-green-500" />
                      ) : (
                        <ToggleLeft className="w-5 h-5 text-gray-400" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(promo)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(promo.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Promo</DialogTitle>
            <DialogDescription>Update informasi promo</DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="edit-product">Produk</Label>
              <Select value={formData.productId} onValueChange={(value) => setFormData({ ...formData, productId: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih produk" />
                </SelectTrigger>
                <SelectContent>
                  {products?.map((product) => (
                    <SelectItem key={product.id} value={product.id.toString()}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="edit-discount">Diskon (%)</Label>
              <Input
                id="edit-discount"
                type="number"
                min="0"
                max="100"
                value={formData.discountPercentage}
                onChange={(e) => setFormData({ ...formData, discountPercentage: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="edit-startDate">Tanggal Mulai</Label>
              <Input
                id="edit-startDate"
                type="datetime-local"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="edit-endDate">Tanggal Berakhir</Label>
              <Input
                id="edit-endDate"
                type="datetime-local"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleUpdate} disabled={updateMutation.isPending}>
              {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Update Promo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
