import { MessageCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function WhatsAppButton() {
  const { data: settings } = trpc.settings.getPublic.useQuery();
  
  const whatsappNumber = settings?.find(s => s.key === 'whatsapp_number')?.value;
  
  if (!whatsappNumber) {
    return null;
  }

  const handleClick = () => {
    const message = encodeURIComponent("Halo, saya ingin bertanya tentang produk di Lootsphere ID");
    const url = `https://wa.me/${whatsappNumber}?text=${message}`;
    window.open(url, '_blank');
  };

  return (
    <button
      onClick={handleClick}
      className="fixed bottom-6 right-6 z-50 bg-green-500 hover:bg-green-600 text-white rounded-full p-4 shadow-lg transition-all duration-300 hover:scale-110 group"
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle className="h-6 w-6" />
      <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
        Chat dengan kami
      </span>
    </button>
  );
}
