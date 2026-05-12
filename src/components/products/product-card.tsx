'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlusCircle, Eye } from 'lucide-react';
import { useCart } from '@/context/cart-context';
import { toast } from 'sonner';
import { type Product } from '@/components/products/product-grid';
import { SmartProductImage } from '@/components/ui/image-uploader';
import { WishlistButton } from '@/components/products/wishlist-button';
import { useConfigStore } from '@/store/config-store';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then(res => res.json());

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
  isList?: boolean;
}

export function ProductCard({ product: initialProduct, onQuickView, isList = false }: ProductCardProps) {
  const { addToCart } = useCart();
  const { taxRate } = useConfigStore();
  const taxMultiplier = 1 + (taxRate / 100);

  const { data } = useSWR(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/inventory/${initialProduct.id}`, fetcher, {
    fallbackData: initialProduct,
    refreshInterval: 10000 // 10 segundos
  });

  const product = data || initialProduct;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product as any);
    toast.success("¡Agregado!", { description: product.name });
  };

  if (isList) {
    return (
      <div className="group bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-xl hover:border-slate-200 transition-all duration-300 flex items-center p-4 gap-6">
        <Link href={`/product/${product.id}`} prefetch={false} className="block relative w-32 h-32 flex-shrink-0 bg-slate-50 rounded-xl overflow-hidden">
          <SmartProductImage
            imageUrl={product.image_url}
            alt={product.name}
            className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
          />
          {product.is_offer && (
            <span className="absolute top-1 left-1 bg-red-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow z-10 uppercase tracking-wider">
              Oferta
            </span>
          )}
        </Link>
        <div className="flex-1 flex flex-col justify-between py-1">
          <div className="space-y-1">
            <Link href={`/product/${product.id}`} prefetch={false}>
              <h3 className="text-lg font-bold text-slate-800 hover:text-primary transition-colors line-clamp-1">{product.name}</h3>
            </Link>
            <p className="text-sm text-slate-500 line-clamp-2">{product.description || "Sin descripción disponible."}</p>
          </div>
          <div className="flex items-center justify-between mt-4">
            <div>
              {product.is_offer && product.offer_price ? (
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black text-red-600">
                    ${(product.has_iva ? product.offer_price * taxMultiplier : product.offer_price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-xs text-slate-400 line-through">
                    ${(product.has_iva ? product.price * taxMultiplier : product.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              ) : (
                <span className="text-xl font-bold text-slate-900">
                  ${(product.has_iva ? product.price * taxMultiplier : product.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              )}
              {product.has_iva && <p className="text-[10px] text-slate-400 font-medium">IVA incluido</p>}
            </div>
            <div className="flex gap-2">
              {onQuickView && (
                <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-400 hover:text-primary" onClick={(e) => { e.stopPropagation(); onQuickView(product); }}>
                  <Eye className="h-5 w-5" />
                </Button>
              )}
              <Button 
                onClick={handleAddToCart} 
                disabled={(product.stock ?? 0) <= 0}
                className={`h-10 px-6 rounded-xl font-bold transition-all ${(product.stock ?? 0) <= 0 ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
              >
                <PlusCircle className="mr-2 h-4 w-4" /> 
                {(product.stock ?? 0) <= 0 ? 'Agotado' : 'Agregar'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group bg-white rounded-xl border border-slate-100 overflow-hidden hover:shadow-lg hover:border-slate-200 transition-all duration-300 flex flex-col h-full">
      {/* Imagen — llena todo el espacio */}
      <Link href={`/product/${product.id}`} prefetch={false} className="block relative">
        <div className="aspect-square relative overflow-hidden bg-slate-50">
          <SmartProductImage
            imageUrl={product.image_url}
            alt={product.name}
            className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
          />

          {/* Badge Oferta — MÁS VISIBLE */}
          {product.is_offer && (
            <span className="absolute top-2 left-2 bg-gradient-to-r from-red-600 to-red-500 text-white text-[11px] font-black px-2.5 py-1 rounded-lg shadow-lg uppercase tracking-wider animate-pulse z-10">
              🔥 Oferta
            </span>
          )}

          {/* Botón Flotante Wishlist */}
          <WishlistButton
            productId={product.id.toString()}
            productName={product.name}
          />

          {/* Descuento porcentaje */}
          {product.is_offer && product.offer_price && product.price > 0 && (
            <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[11px] font-black px-2 py-1 rounded-lg z-10">
              -{Math.round((1 - product.offer_price / product.price) * 100)}%
            </span>
          )}

          {/* Overlay con ojo en hover */}
          {onQuickView && (
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); onQuickView(product); }}
              className="absolute inset-0 bg-black/0 group-hover:bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 z-20"
              title="Vista rápida"
            >
              <span className="bg-white rounded-full p-3 shadow-xl transform scale-50 group-hover:scale-100 transition-transform duration-300">
                <Eye className="h-5 w-5 text-slate-800" />
              </span>
            </button>
          )}
        </div>
      </Link>

      {/* Info */}
      <div className="p-3 flex flex-col flex-grow">
        <h3 className="text-[13px] font-semibold text-slate-800 leading-tight line-clamp-2 flex-grow min-h-[2.5em]">
          <Link href={`/product/${product.id}`} prefetch={false} className="hover:text-primary transition-colors">
            {product.name}
          </Link>
        </h3>

        {/* Precio + Ojo */}
        <div className="mt-2 flex items-center justify-between">
          <div>
            {product.is_offer && product.offer_price ? (
              <div className="flex flex-col">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-base font-black text-red-600">
                    ${(product.has_iva ? product.offer_price * taxMultiplier : product.offer_price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-[11px] text-slate-400 line-through">
                    ${(product.has_iva ? product.price * taxMultiplier : product.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            ) : (
              <span className="text-base font-bold text-slate-900">
                ${(product.has_iva ? product.price * taxMultiplier : product.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            )}
            {product.has_iva && <p className="text-[9px] text-slate-400 font-medium">IVA incluido</p>}
          </div>

          {/* Ojo junto al precio */}
          {onQuickView && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onQuickView(product); }}
              className="text-slate-300 hover:text-primary transition-colors p-1.5 rounded-lg hover:bg-primary/5"
              title="Vista rápida"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Botón agregar */}
      <div className="px-3 pb-3">
          <Button
            size="sm"
            variant={(product.stock ?? 0) <= 0 ? "ghost" : "outline"}
            disabled={(product.stock ?? 0) <= 0}
            className={`w-full h-8 text-xs rounded-lg border-slate-200 transition-all font-medium ${(product.stock ?? 0) <= 0 ? 'bg-slate-50 text-slate-400 grayscale' : 'hover:bg-primary hover:text-white hover:border-primary'}`}
            onClick={handleAddToCart}
          >
            <PlusCircle className="mr-1.5 h-3.5 w-3.5" />
            {(product.stock ?? 0) <= 0 ? 'Agotado' : 'Agregar'}
          </Button>
      </div>
    </div>
  );
}
