import { ProductCard } from './product-card';

export interface ProductImage {
  id: number;
  image_url: string;
  sort_order: number;
  alt_text?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  image_url?: string;
  imageId?: string;
  category?: string;
  is_offer?: boolean;
  offer_price?: number;
  description?: string;
  stock?: number;
  has_iva?: boolean;
  images?: ProductImage[];
  [key: string]: any;
}

interface ProductGridProps {
  products: Product[];
  onQuickView?: (product: Product) => void;
  viewType?: 'grid' | 'list' | 'carousel';
}

export function ProductGrid({ products, onQuickView, viewType = 'grid' }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 border-2 border-dashed rounded-xl border-slate-200 bg-white">
        <div className="text-4xl mb-3">🔍</div>
        <h3 className="font-bold text-lg text-slate-700">No se encontraron productos</h3>
        <p className="mt-1 text-sm text-slate-400">
          Intenta ajustar tus filtros o busca otro término.
        </p>
      </div>
    );
  }

  if (viewType === 'carousel') {
    // Importación dinámica para evitar problemas de SSR si el componente UI es pesado
    const { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } = require("@/components/ui/carousel");
    return (
      <div className="relative w-full px-4 md:px-12">
        <Carousel className="w-full" opts={{ align: "start", loop: true }}>
          <CarouselContent className="-ml-4">
            {products.map((product: Product) => (
              <CarouselItem key={product.id} className="pl-4 basis-1/2 md:basis-1/3 lg:basis-1/4 pb-4">
                <ProductCard product={product} onQuickView={onQuickView} />
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="hidden md:block">
            <CarouselPrevious className="-left-6 bg-white shadow-xl border-slate-100 hover:bg-slate-50 transition-colors" />
            <CarouselNext className="-right-6 bg-white shadow-xl border-slate-100 hover:bg-slate-50 transition-colors" />
          </div>
        </Carousel>
      </div>
    );
  }

  const gridClasses = viewType === 'list'
    ? "flex flex-col gap-6"
    : "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-6";

  return (
    <div className={gridClasses}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onQuickView={onQuickView}
          // @ts-ignore
          isList={viewType === 'list'}
        />
      ))}
    </div>
  );
}