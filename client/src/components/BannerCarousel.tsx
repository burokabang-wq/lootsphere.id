import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";

export function BannerCarousel() {
  const bannersQuery = trpc.banners.list.useQuery();

  if (bannersQuery.isLoading || !bannersQuery.data || bannersQuery.data.length === 0) {
    return null;
  }

  return (
    <div className="w-full">
      <Carousel
        opts={{
          align: "start",
          loop: true,
        }}
        plugins={[
          Autoplay({
            delay: 5000,
          }),
        ]}
        className="w-full"
      >
        <CarouselContent>
          {bannersQuery.data.map((banner) => (
            <CarouselItem key={banner.id}>
              <Link href={`/product/${banner.name.toLowerCase().replace(/\s+/g, '-')}`}>
                <div className="relative w-full h-[400px] md:h-[500px] overflow-hidden rounded-lg cursor-pointer hover:opacity-95 transition-opacity">
                  <img
                    src={banner.imageUrl}
                    alt={banner.name}
                    className="w-full h-full object-cover"
                  />
                  {(banner.name || banner.description) && (
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-8">
                      {banner.name && (
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
                          {banner.name}
                        </h2>
                      )}
                      {banner.description && (
                        <p className="text-lg text-white/90 max-w-2xl">
                          {banner.description}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
        {bannersQuery.data.length > 1 && (
          <>
            <CarouselPrevious className="left-4" />
            <CarouselNext className="right-4" />
          </>
        )}
      </Carousel>
    </div>
  );
}
