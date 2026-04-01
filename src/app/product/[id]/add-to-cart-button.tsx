'use client';

import { useCart } from '@/context/cart-context';
import { Button } from '@/components/ui/button';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export function AddToCartButton({ product }: { product: any }) {
    const { addToCart } = useCart();
    const [quantity, setQuantity] = useState(1);

    const handleDecrease = () => setQuantity(q => Math.max(1, q - 1));
    const handleIncrease = () => setQuantity(q => Math.min(product.stock || 100, q + 1));

    const handleAddToCart = () => {
        addToCart(product, quantity);
        toast.success("¡Agregado al Carrito!", {
            description: `${quantity} x ${product.name} se han añadido.`,
        });
    };

    return (
        <div className="flex items-center gap-4">
            <div className="flex items-center border border-slate-200 rounded-md bg-slate-50">
                <Button variant="ghost" size="icon" onClick={handleDecrease} disabled={quantity <= 1} className="h-10 w-10 text-slate-500 hover:text-primary">
                    <Minus className="h-4 w-4" />
                </Button>
                <div className="w-12 text-center font-semibold text-slate-700">
                    {quantity}
                </div>
                <Button variant="ghost" size="icon" onClick={handleIncrease} disabled={quantity >= product.stock} className="h-10 w-10 text-slate-500 hover:text-primary">
                    <Plus className="h-4 w-4" />
                </Button>
            </div>

            <Button
                size="lg"
                onClick={handleAddToCart}
                className="bg-primary hover:bg-primary/90 text-white shadow-lg flex-1 md:flex-none tracking-wide"
            >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Agregar al Carrito
            </Button>
        </div>
    );
}
