import { CountdownTimer } from './CountdownTimer';
import { Tag } from 'lucide-react';

interface PromoBadgeProps {
  discountPercentage: number;
  endDate: Date;
  originalPrice: number;
  onExpire?: () => void;
}

export function PromoBadge({ discountPercentage, endDate, originalPrice, onExpire }: PromoBadgeProps) {
  const discountedPrice = originalPrice - (originalPrice * discountPercentage / 100);

  return (
    <div className="space-y-2">
      {/* Promo Badge */}
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs font-bold rounded-full">
        <Tag className="w-3.5 h-3.5" />
        <span>PROMO {discountPercentage}% OFF</span>
      </div>

      {/* Price Display */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground line-through">
          Rp {originalPrice.toLocaleString('id-ID')}
        </span>
        <span className="text-lg font-bold text-primary">
          Rp {discountedPrice.toLocaleString('id-ID')}
        </span>
      </div>

      {/* Countdown Timer */}
      <CountdownTimer endDate={endDate} onExpire={onExpire} />
    </div>
  );
}
