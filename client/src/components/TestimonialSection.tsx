import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Star, Quote, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";

export default function TestimonialSection() {
  const { data: testimonials, isLoading } = trpc.testimonials.list.useQuery();
  const [currentPage, setCurrentPage] = useState(0);
  
  // Auto-rotate every 5 minutes (300000ms)
  useEffect(() => {
    if (!testimonials || testimonials.length <= 6) return;
    
    const totalPages = Math.ceil(testimonials.length / 6);
    const interval = setInterval(() => {
      setCurrentPage((prev) => (prev + 1) % totalPages);
    }, 300000); // 5 minutes
    
    return () => clearInterval(interval);
  }, [testimonials]);

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating
                ? "fill-yellow-500 text-yellow-500"
                : "text-muted-foreground"
            }`}
          />
        ))}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  return (
    <section className="py-12 bg-card/30">
      <div className="container">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Apa Kata Mereka? ⭐
          </h2>
          <p className="text-muted-foreground">
            Testimoni dari pelanggan yang puas dengan layanan kami
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 md:gap-6">
          {testimonials
            .slice(currentPage * 6, currentPage * 6 + 6)
            .map((testimonial) => (
            <Card
              key={testimonial.id}
              className="bg-card border-border hover:border-primary/50 transition-all relative overflow-hidden"
            >
              <div className="absolute top-2 right-2 text-primary/20 md:top-4 md:right-4">
                <Quote className="h-6 w-6 md:h-12 md:w-12" />
              </div>
              <CardContent className="p-2 md:p-6 relative z-10">
                <div className="flex items-start gap-2 mb-2 md:gap-4 md:mb-4">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 md:w-12 md:h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs md:text-lg">
                      {testimonial.customerName.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-foreground mb-1 text-[10px] md:text-base truncate">
                      {testimonial.customerName}
                    </h3>
                    <div className="scale-75 md:scale-100 origin-left">
                      {renderStars(testimonial.rating)}
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground text-[9px] md:text-sm mb-2 md:mb-3 line-clamp-2 md:line-clamp-4">
                  "{testimonial.reviewText}"
                </p>
                {testimonial.productName && (
                  <div className="text-[8px] md:text-xs text-muted-foreground/70 border-t border-border pt-1 md:pt-3 truncate">
                    <span className="text-primary">{testimonial.productName}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
