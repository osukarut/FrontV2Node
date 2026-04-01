"use client";

import { Heart } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlist-store';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useState, useEffect } from 'react';

interface WishlistButtonProps {
    productId: string;
    productName: string;
    className?: string;
    variant?: 'card' | 'detail';
}

export function WishlistButton({ productId, productName, className, variant = 'card' }: WishlistButtonProps) {
    const { isInWishlist, addItem, removeItem } = useWishlistStore();
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const inWishlist = isMounted ? isInWishlist(productId) : false;

    const toggleWishlist = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (inWishlist) {
            removeItem(productId);
            toast.info("Removido de tu Wishlist", { description: productName });
        } else {
            addItem(productId);
            toast.success("¡Agregado a tu Wishlist!", { description: productName, icon: "❤️" });
        }
    };

    if (variant === 'detail') {
        return (
            <button
                onClick={toggleWishlist}
                className={cn(
                    "flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 transition-all font-semibold",
                    inWishlist
                        ? "border-pink-200 bg-pink-50 text-pink-600 hover:bg-pink-100"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
                    className
                )}
            >
                <Heart
                    className={cn("h-5 w-5 transition-transform", inWishlist && "fill-current scale-110")}
                />
                {inWishlist ? "En tu Wishlist" : "Agregar a Wishlist"}
            </button>
        );
    }

    // Card Variant (default)
    return (
        <button
            onClick={toggleWishlist}
            className={cn(
                "absolute top-2 right-2 p-2 rounded-full shadow-md transition-all z-30 group/btn bg-white/80 backdrop-blur hover:bg-white",
                inWishlist ? "text-pink-500" : "text-slate-400 hover:text-pink-500",
                className
            )}
            title="Agregar a Wishlist"
        >
            <Heart
                className={cn("h-5 w-5 transition-transform group-hover/btn:scale-110", inWishlist && "fill-current scale-110")}
            />
        </button>
    );
}
