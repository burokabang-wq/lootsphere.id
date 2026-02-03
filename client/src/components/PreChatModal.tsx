import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { MessageCircle, MessageSquare, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface PreChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartLiveChat: (name: string, purpose: string) => void;
  existingSessionId?: string | null;
  existingCustomerName?: string;
  existingCustomerPurpose?: string;
}

export function PreChatModal({ 
  isOpen, 
  onClose, 
  onStartLiveChat,
  existingSessionId,
  existingCustomerName,
  existingCustomerPurpose
}: PreChatModalProps) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [purpose, setPurpose] = useState("");
  
  const { data: settings } = trpc.settings.getAll.useQuery();
  const whatsappNumber = settings?.find(s => s.key === 'whatsapp_number')?.value || '6281234567890';

  const handleWhatsAppClick = () => {
    const message = encodeURIComponent("Halo Admin Lootsphere");
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, "_blank");
    onClose();
  };

  const handleLiveChatClick = () => {
    // If session already exists, directly open chat without form
    if (existingSessionId && existingCustomerName && existingCustomerPurpose) {
      onStartLiveChat(existingCustomerName, existingCustomerPurpose);
      onClose();
    } else {
      setShowForm(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && purpose) {
      onStartLiveChat(name.trim(), purpose);
      setShowForm(false);
      setName("");
      setPurpose("");
      onClose();
    }
  };

  const handleBack = () => {
    setShowForm(false);
    setName("");
    setPurpose("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        {!showForm ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-center">
                Hubungi Kami
              </DialogTitle>
              <DialogDescription className="text-center">
                Pilih metode komunikasi yang Anda inginkan
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              {/* WhatsApp Option */}
              <Button
                onClick={handleWhatsAppClick}
                className="h-auto py-6 flex flex-col items-center gap-3 bg-green-600 hover:bg-green-700"
              >
                <MessageCircle className="h-8 w-8" />
                <div>
                  <div className="font-bold text-lg">WhatsApp</div>
                  <div className="text-xs opacity-90">
                    Chat langsung via WhatsApp
                  </div>
                </div>
              </Button>

              {/* Live Chat Option */}
              <Button
                onClick={handleLiveChatClick}
                className="h-auto py-6 flex flex-col items-center gap-3"
                variant="outline"
              >
                <MessageSquare className="h-8 w-8" />
                <div>
                  <div className="font-bold text-lg">Live Chat</div>
                  <div className="text-xs opacity-90">
                    Chat dengan customer service kami
                  </div>
                </div>
              </Button>
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">
                Mulai Live Chat
              </DialogTitle>
              <DialogDescription>
                Isi informasi di bawah untuk memulai percakapan
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nama Anda *</Label>
                <Input
                  id="name"
                  placeholder="Masukkan nama Anda"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="purpose">Keperluan *</Label>
                <Select value={purpose} onValueChange={setPurpose} required>
                  <SelectTrigger id="purpose">
                    <SelectValue placeholder="Pilih keperluan Anda" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="order">Seputar Orderan</SelectItem>
                    <SelectItem value="product">Pertanyaan Produk</SelectItem>
                    <SelectItem value="complaint">Keluhan/Komplain</SelectItem>
                    <SelectItem value="payment">Masalah Pembayaran</SelectItem>
                    <SelectItem value="other">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBack}
                  className="flex-1"
                >
                  Kembali
                </Button>
                <Button
                  type="submit"
                  disabled={!name.trim() || !purpose}
                  className="flex-1"
                >
                  Mulai Chat
                </Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
