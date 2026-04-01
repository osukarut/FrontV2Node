'use client';

import {
  CardTitle,
  CardDescription,
  CardHeader,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { products } from '@/lib/placeholder-data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { PlusCircle, Trash2 } from 'lucide-react';
import { Heart } from "lucide-react";
import Link from 'next/link';

const wishlistItems = [products[8], products[1], products[3]];

export function Wishlist() {
  return (
    <div>
      <CardHeader className="p-0 mb-6">
        <CardTitle className="font-headline text-2xl">Mi Wishlist</CardTitle>
        <CardDescription>
          Tus productos guardados para futuras compras.
        </CardDescription>
      </CardHeader>
      <div className="space-y-4">
        {wishlistItems.map((item) => {
          const itemImage = PlaceHolderImages.find(
            (img) => img.id === item.imageId
          );
          return (
            <div
              key={item.id}
              className="flex items-center gap-4 p-4 border rounded-lg"
            >
              <div className="relative h-20 w-20 rounded-md overflow-hidden border">
                {itemImage && (
                  <Image
                    src={itemImage.imageUrl}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex-grow">
                <Link href={`/product/${item.id}`} className="font-medium hover:text-primary leading-tight">
                  {item.name}
                </Link>
                <p className="text-muted-foreground text-sm mt-1">
                  {item.category}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                 <p className="font-bold text-lg">
                    ${item.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
                <div className="flex gap-2">
                    <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-destructive"
                    >
                        <Trash2 className="h-4 w-4 mr-1" /> Eliminar
                    </Button>
                    <Button size="sm" variant="outline">
                        <PlusCircle className="h-4 w-4 mr-1" /> Agregar
                    </Button>
                </div>
              </div>
            </div>
          );
        })}
        {wishlistItems.length === 0 && (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <Heart className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">Tu wishlist está vacía</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    Guarda productos que te gusten para verlos aquí.
                </p>
                 <Button asChild className="mt-6">
                    <Link href="/shop">Explorar productos</Link>
                </Button>
            </div>
        )}
      </div>
    </div>
  );
}
