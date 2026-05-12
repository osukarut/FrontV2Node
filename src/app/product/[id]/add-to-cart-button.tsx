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
        <div className="flex flex-col gap-3">
            <div className="flex items-center gap-4">
                <div className={`flex items-center border rounded-md ${product.stock <= 0 ? 'bg-slate-100 border-slate-100 opacity-50' : 'border-slate-200 bg-slate-50'}`}>
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={handleDecrease} 
                        disabled={quantity <= 1 || product.stock <= 0} 
                        className="h-10 w-10 text-slate-500 hover:text-primary"
                    >
                        <Minus className="h-4 w-4" />
                    </Button>
                    <div className="w-12 text-center font-semibold text-slate-700">
                        {product.stock <= 0 ? 0 : quantity}
                    </div>
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={handleIncrease} 
                        disabled={quantity >= product.stock || product.stock <= 0} 
                        className="h-10 w-10 text-slate-500 hover:text-primary"
                    >
                        <Plus className="h-4 w-4" />
                    </Button>
                </div>

                <Button
                    size="lg"
                    onClick={handleAddToCart}
                    disabled={product.stock <= 0}
                    className={`shadow-lg flex-1 md:flex-none tracking-wide font-bold ${product.stock <= 0 ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-primary hover:bg-primary/90 text-white'}`}
                >
                    <ShoppingCart className="mr-2 h-5 w-5" />
                    {product.stock <= 0 ? 'Fuera de Stock' : 'Agregar al Carrito'}
                </Button>
            </div>
            {product.stock <= 0 && (
                <p className="text-xs font-bold text-red-500 italic mt-1 animate-pulse">
                    ⚠️ Temporalmente sin existencias.
                </p>
            )}
        </div>
    );
}
