import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "./ui/button";

export default function PopupBanner() {
  const [open, setOpen] = useState(false);
  const settingsQuery = trpc.settings.getAll.useQuery();

  useEffect(() => {
    if (settingsQuery.data) {
      const settings = settingsQuery.data;
      const enabled = settings.find(s => s.key === 'popup_banner_enabled')?.value === 'true';
      
      // Check if user has already seen the popup
      const hasSeenPopup = localStorage.getItem('popup_banner_seen');
      
      if (enabled && !hasSeenPopup) {
        // Show popup after a short delay
        setTimeout(() => {
          setOpen(true);
        }, 1000);
      }
    }
  }, [settingsQuery.data]);

  const handleClose = () => {
    setOpen(false);
    // Mark as seen in localStorage
    localStorage.setItem('popup_banner_seen', 'true');
  };

  if (!settingsQuery.data) return null;

  const settings = settingsQuery.data;
  const title = settings.find(s => s.key === 'popup_banner_title')?.value || '';
  const description = settings.find(s => s.key === 'popup_banner_description')?.value || '';
  const imageUrl = settings.find(s => s.key === 'popup_banner_image')?.value || '';

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[500px]">
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-4 top-4"
          onClick={handleClose}
        >
          <X className="h-4 w-4" />
        </Button>
        
        {imageUrl && (
          <div className="w-full mb-4">
            <img
              src={imageUrl}
              alt={title}
              className="w-full h-auto rounded-lg object-cover max-h-[300px]"
            />
          </div>
        )}
        
        <DialogHeader>
          <DialogTitle className="text-2xl">{title}</DialogTitle>
          <DialogDescription className="text-base mt-2">
            {description}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex justify-end mt-4">
          <Button onClick={handleClose}>
            Tutup
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
