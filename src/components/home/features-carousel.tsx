'use client';

import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Card, CardContent } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Autoplay from 'embla-carousel-autoplay';
import { resolveImageUrl } from '@/components/ui/image-uploader';

interface HomeFeature {
  id: number;
  title: string;
  description: string;
  image_url: string;
  sort_order: number;
}

export function FeaturesCarousel({ slides = [] }: { slides?: HomeFeature[] }) {
  // Use static slides as fallback only if no slides are provided from DB
  const displaySlides = slides.length > 0 ? slides : [
    {
      id: 1,
      title: 'Equipos de Última Generación',
      description: 'Tecnología de punta para diagnósticos precisos y tratamientos eficaces.',
      image_url: 'https://img.freepik.com/free-photo/dentist-working-patient-teeth-clinic_23-2148942296.jpg',
      sort_order: 1
    }
  ];

  return (
    <section className="w-full relative py-20 bg-gradient-to-b from-slate-50 to-white overflow-hidden">
      {/* Elementos decorativos de fondo */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-50/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 -z-10" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-slate-50 rounded-full blur-3xl translate-y-1/4 -translate-x-1/4 -z-10" />

      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex flex-col items-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-[0.2em]">
             <div className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
             El Estándar Biosäni
          </div>
          <h2 className="font-headline text-4xl md:text-6xl font-black text-center text-slate-900 tracking-tight leading-[1.1]">
            ¿Por qué <span className="text-blue-600 italic">confiar</span> en nosotros?
          </h2>
          <div className="w-24 h-2 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full" />
        </div>

        <Carousel
          opts={{
            align: 'start',
            loop: displaySlides.length > 3,
          }}
          plugins={[
            Autoplay({
              delay: 4000,
              stopOnInteraction: false,
            }),
          ]}
          className="w-full"
        >
          <CarouselContent className="-ml-8">
            {displaySlides.map((slide) => (
              <CarouselItem key={slide.id} className="pl-8 md:basis-1/2 lg:basis-1/3 py-8">
                <div className="group h-full perspective-1000">
                  <Card className="h-full overflow-hidden border border-slate-100/60 bg-white/70 backdrop-blur-sm shadow-[0_15px_40px_-15px_rgba(0,0,0,0.05)] hover:shadow-[0_45px_100px_-20px_rgba(37,99,235,0.12)] transition-all duration-700 rounded-[3rem] group-hover:-translate-y-4 flex flex-col relative">
                    
                    <CardContent className="p-0 flex flex-col h-full">
                      {slide.image_url && (
                        <div className="w-full h-64 relative overflow-hidden">
                          <Image
                            src={resolveImageUrl(slide.image_url) || slide.image_url}
                            alt={slide.title}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-110 group-hover:rotate-1"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent opacity-90" />
                          <div className="absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                        </div>
                      )}

                      <div className={`p-8 flex flex-col flex-1 relative bg-white items-center text-center justify-center ${slide.image_url ? '-mt-6 rounded-t-[3rem] border-t border-slate-50/50' : 'rounded-[3rem]'}`}>
                        <h3 className="text-xl md:text-2xl font-headline font-black text-slate-900 mb-3 group-hover:text-blue-600 transition-colors uppercase italic tracking-tight leading-tight">
                          {slide.title}
                        </h3>
                        <p className="text-slate-500 leading-relaxed font-medium text-sm md:text-base italic max-w-[260px]">
                          {slide.description}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="flex justify-center mt-12 gap-6">
            <CarouselPrevious className="static translate-x-0 translate-y-0 h-14 w-14 bg-white border-slate-100 shadow-xl text-slate-400 hover:bg-blue-600 hover:text-white hover:border-blue-600 hover:scale-110 transition-all duration-500 rounded-2xl" />
            <CarouselNext className="static translate-x-0 translate-y-0 h-14 w-14 bg-white border-slate-100 shadow-xl text-slate-400 hover:bg-blue-600 hover:text-white hover:border-blue-600 hover:scale-110 transition-all duration-500 rounded-2xl" />
          </div>
        </Carousel>
      </div>
    </section>
  );
}
