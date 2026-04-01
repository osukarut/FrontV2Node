'use client';

import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import { Button } from '../ui/button';
import Link from 'next/link';
import { resolveImageUrl } from '@/components/ui/image-uploader';

export interface CarouselMedia {
  id: number;
  title: string;
  description: string;
  image_url: string;
  media_type?: string; // 'image' | 'video'
  link: string;
  link_text: string;
}

interface HeaderCarouselProps {
  slides: CarouselMedia[];
}

export function HeaderCarousel({ slides }: HeaderCarouselProps) {
  if (!slides || slides.length === 0) return null;

  return (
    <section className="relative w-full bg-slate-900 overflow-hidden border-b border-white/5">
      <Carousel
        opts={{
          align: 'start',
          loop: true,
        }}
        plugins={[
          Autoplay({
            delay: 6000,
            stopOnInteraction: true,
          }),
        ]}
        className="w-full"
      >
        <CarouselContent className="ml-0">
          {slides.map((slide) => {
            const isVideo = slide.media_type === 'video';
            const src = resolveImageUrl(slide.image_url) || slide.image_url;

            return (
              <CarouselItem key={slide.id} className="pl-0 basis-full">
                <div className="relative h-[450px] md:h-[600px] w-full overflow-hidden group">
                  {/* ─── Media Layer ─── */}
                  {isVideo ? (
                    <video
                      src={src}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-[2000ms] group-hover:scale-110"
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                    />
                  ) : (
                    <Image
                      src={src}
                      alt={slide.title || 'Banner promocional'}
                      fill
                      className="object-cover transition-transform duration-[2000ms] group-hover:scale-110"
                      priority={slide.id === slides[0].id}
                    />
                  )}

                  {/* Progressive Overlay para Legibilidad */}
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/30 to-transparent z-10" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent z-10" />

                  {/* Content Layer (Centered vertically for Hero impact) */}
                  <div className="absolute inset-0 z-20 flex items-center">
                    <div className="container mx-auto px-4 md:px-12">
                      <div className="max-w-2xl space-y-6 animate-in fade-in slide-in-from-left-8 duration-1000">
                        <div className="inline-block px-3 py-1 bg-blue-600/20 backdrop-blur-md border border-blue-500/30 rounded-full">
                          <span className="text-blue-400 text-xs font-black uppercase tracking-[0.2em]">Exclusivo Biosäni</span>
                        </div>
                        <h3 className="font-headline text-4xl md:text-7xl font-black text-white leading-none drop-shadow-2xl">
                          {slide.title}
                        </h3>
                        <p className="text-lg md:text-xl text-slate-200 font-light max-w-xl leading-relaxed drop-shadow-lg">
                          {slide.description}
                        </p>
                        {slide.link && (
                          <div className="pt-4">
                            <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-full px-10 h-14 shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:shadow-[0_0_30px_rgba(37,99,235,0.6)] transition-all transform hover:scale-105 active:scale-95">
                              <Link href={slide.link}>{slide.link_text || 'Explorar Ahora'}</Link>
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>

        {/* Navigation Controles Minimalistas */}
        <div className="absolute bottom-6 right-6 md:right-12 z-30 flex gap-3">
          <CarouselPrevious className="static h-12 w-12 bg-white/10 hover:bg-white/20 border-white/20 text-white translate-x-0 translate-y-0 backdrop-blur-md rounded-full shadow-2xl" />
          <CarouselNext className="static h-12 w-12 bg-white/10 hover:bg-white/20 border-white/20 text-white translate-x-0 translate-y-0 backdrop-blur-md rounded-full shadow-2xl" />
        </div>
      </Carousel>
    </section>
  );
}
