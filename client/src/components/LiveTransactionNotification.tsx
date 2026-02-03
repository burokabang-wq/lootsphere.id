import { useEffect, useState } from "react";
import { ShoppingBag, X } from "lucide-react";

interface TransactionNotification {
  id: string;
  customerName: string;
  productName: string;
  timestamp: Date;
}

export default function LiveTransactionNotification() {
  const [notification, setNotification] = useState<TransactionNotification | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  // Simulated transaction notifications (in production, this would come from real orders)
  const sampleTransactions = [
    { customerName: "Ahmad", productName: "Mobile Legends 100 Diamond" },
    { customerName: "Budi", productName: "Free Fire 50 Diamond" },
    { customerName: "Siti", productName: "PUBG Mobile 60 UC" },
    { customerName: "Rina", productName: "Mobile Legends Weekly Pass" },
    { customerName: "Doni", productName: "Genshin Impact Blessing" },
    { customerName: "Maya", productName: "Free Fire 100 Diamond" },
    { customerName: "Rudi", productName: "Mobile Legends 250 Diamond" },
    { customerName: "Lina", productName: "PUBG Mobile 325 UC" },
  ];

  useEffect(() => {
    const showRandomNotification = () => {
      const randomTransaction = sampleTransactions[Math.floor(Math.random() * sampleTransactions.length)];
      const newNotification: TransactionNotification = {
        id: Math.random().toString(36).substr(2, 9),
        customerName: randomTransaction.customerName,
        productName: randomTransaction.productName,
        timestamp: new Date(),
      };

      setNotification(newNotification);
      setIsVisible(true);

      // Auto-hide after 5 seconds
      setTimeout(() => {
        setIsVisible(false);
      }, 5000);
    };

    // Show first notification after 5 seconds
    const initialTimeout = setTimeout(showRandomNotification, 5000);

    // Show subsequent notifications every 15-30 seconds
    const interval = setInterval(() => {
      const randomDelay = Math.random() * 15000 + 15000; // 15-30 seconds
      setTimeout(showRandomNotification, randomDelay);
    }, 30000);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(interval);
    };
  }, []);

  const handleClose = () => {
    setIsVisible(false);
  };

  if (!notification || !isVisible) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 animate-in slide-in-from-bottom-5 duration-500">
      <div className="bg-card border-2 border-green-500/50 rounded-lg shadow-2xl p-4 max-w-sm flex items-start gap-3">
        <div className="flex-shrink-0">
          <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
            <ShoppingBag className="h-5 w-5 text-green-500" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground mb-1">
            Pembelian Baru! 🎉
          </p>
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">{notification.customerName}</span> baru saja membeli{" "}
            <span className="font-medium text-primary">{notification.productName}</span>
          </p>
          <p className="text-xs text-muted-foreground/70 mt-1">
            {new Date(notification.timestamp).toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
        <button
          onClick={handleClose}
          className="flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
