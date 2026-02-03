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
                <div className="relative w-full h-[200px] sm:h-[280px] md:h-[350px] lg:h-[420px] xl:h-[480px] overflow-hidden rounded-lg cursor-pointer hover:opacity-95 transition-opacity">
                  <img
                    src={banner.imageUrl}
                    alt={banner.name}
                    className="w-full h-full object-cover object-center"
                  />
                  {(banner.name || banner.description) && (
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3 sm:p-4 md:p-6 lg:p-8">
                      {banner.name && (
                        <h2 className="text-sm sm:text-lg md:text-2xl lg:text-3xl xl:text-4xl font-bold text-white mb-1 sm:mb-2 line-clamp-2">
                          {banner.name}
                        </h2>
                      )}
                      {banner.description && (
                        <p className="text-xs sm:text-sm md:text-base lg:text-lg text-white/90 max-w-2xl line-clamp-2">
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
