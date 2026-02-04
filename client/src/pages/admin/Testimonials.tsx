import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import SimpleAdminLayout from "@/components/SimpleAdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Pencil, Trash2, Star, Eye, EyeOff, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminTestimonials() {
  const { toast } = useToast();
  const { data: testimonials, isLoading, refetch } = trpc.testimonials.list.useQuery();
  const createMutation = trpc.testimonials.create.useMutation();
  const updateMutation = trpc.testimonials.update.useMutation();
  const deleteMutation = trpc.testimonials.delete.useMutation();
  const toggleActiveMutation = trpc.testimonials.toggleActive.useMutation();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<any>(null);
  const [formData, setFormData] = useState({
    customerName: "",
    rating: 5,
    reviewText: "",
    productName: "",
  });

  const handleCreate = async () => {
    try {
      await createMutation.mutateAsync(formData);
      toast({ title: "Testimoni berhasil ditambahkan!" });
      setIsCreateOpen(false);
      setFormData({ customerName: "", rating: 5, reviewText: "", productName: "" });
      refetch();
    } catch (error) {
      toast({ title: "Gagal menambahkan testimoni", variant: "destructive" });
    }
  };

  const handleUpdate = async () => {
    if (!editingTestimonial) return;
    try {
      await updateMutation.mutateAsync({
        id: editingTestimonial.id,
        ...formData,
      });
      toast({ title: "Testimoni berhasil diupdate!" });
      setEditingTestimonial(null);
      setFormData({ customerName: "", rating: 5, reviewText: "", productName: "" });
      refetch();
    } catch (error) {
      toast({ title: "Gagal mengupdate testimoni", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus testimoni ini?")) return;
    try {
      await deleteMutation.mutateAsync({ id });
      toast({ title: "Testimoni berhasil dihapus!" });
      refetch();
    } catch (error) {
      toast({ title: "Gagal menghapus testimoni", variant: "destructive" });
    }
  };

  const handleToggleActive = async (id: number) => {
    try {
      await toggleActiveMutation.mutateAsync({ id });
      toast({ title: "Status testimoni berhasil diubah!" });
      refetch();
    } catch (error) {
      toast({ title: "Gagal mengubah status testimoni", variant: "destructive" });
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? "fill-yellow-500 text-yellow-500" : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <SimpleAdminLayout>
      <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Kelola Testimoni</h1>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Tambah Testimoni
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tambah Testimoni Baru</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Nama Pelanggan</Label>
                <Input
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  placeholder="Ahmad"
                />
              </div>
              <div>
                <Label>Rating (1-5)</Label>
                <Input
                  type="number"
                  min="1"
                  max="5"
                  value={formData.rating}
                  onChange={(e) => setFormData({ ...formData, rating: parseInt(e.target.value) })}
                />
              </div>
              <div>
                <Label>Review</Label>
                <Textarea
                  value={formData.reviewText}
                  onChange={(e) => setFormData({ ...formData, reviewText: e.target.value })}
                  placeholder="Pelayanan sangat cepat dan harga terjangkau!"
                  rows={4}
                />
              </div>
              <div>
                <Label>Nama Produk (Opsional)</Label>
                <Input
                  value={formData.productName}
                  onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                  placeholder="Mobile Legends 100 Diamond"
                />
              </div>
              <Button onClick={handleCreate} className="w-full">
                Simpan
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {testimonials?.map((testimonial: any) => (
          <Card key={testimonial.id} className={!testimonial.isActive ? "opacity-50" : ""}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{testimonial.customerName}</CardTitle>
                  {renderStars(testimonial.rating)}
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleToggleActive(testimonial.id)}
                  >
                    {testimonial.isActive ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </Button>
                  <Dialog
                    open={editingTestimonial?.id === testimonial.id}
                    onOpenChange={(open) => {
                      if (open) {
                        setEditingTestimonial(testimonial);
                        setFormData({
                          customerName: testimonial.customerName,
                          rating: testimonial.rating,
                          reviewText: testimonial.reviewText,
                          productName: testimonial.productName || "",
                        });
                      } else {
                        setEditingTestimonial(null);
                      }
                    }}
                  >
                    <DialogTrigger asChild>
                      <Button size="sm" variant="ghost">
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Edit Testimoni</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label>Nama Pelanggan</Label>
                          <Input
                            value={formData.customerName}
                            onChange={(e) =>
                              setFormData({ ...formData, customerName: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <Label>Rating (1-5)</Label>
                          <Input
                            type="number"
                            min="1"
                            max="5"
                            value={formData.rating}
                            onChange={(e) =>
                              setFormData({ ...formData, rating: parseInt(e.target.value) })
                            }
                          />
                        </div>
                        <div>
                          <Label>Review</Label>
                          <Textarea
                            value={formData.reviewText}
                            onChange={(e) =>
                              setFormData({ ...formData, reviewText: e.target.value })
                            }
                            rows={4}
                          />
                        </div>
                        <div>
                          <Label>Nama Produk (Opsional)</Label>
                          <Input
                            value={formData.productName}
                            onChange={(e) =>
                              setFormData({ ...formData, productName: e.target.value })
                            }
                          />
                        </div>
                        <Button onClick={handleUpdate} className="w-full">
                          Update
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(testimonial.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-2">"{testimonial.reviewText}"</p>
              {testimonial.productName && (
                <p className="text-xs text-primary">Produk: {testimonial.productName}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {testimonials?.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Belum ada testimoni. Tambahkan yang pertama!</p>
        </div>
      )}
      </div>
    </SimpleAdminLayout>
  );
}
