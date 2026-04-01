"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from "@/components/ui/sheet";
import { ShoppingCart, ShoppingBag, Trash2, Plus, Minus, CreditCard } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

export function CartSheet() {
    const { items, cartTotal, updateQuantity, removeFromCart, itemCount } = useCart();

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="relative text-slate-600 hover:text-primary border-primary/20">
                    <ShoppingCart className="h-5 w-5" />
                    {itemCount > 0 && (
                        <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-green-600 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
                            {itemCount}
                        </span>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent className="w-full sm:max-w-md flex flex-col p-0 bg-white">
                <SheetHeader className="p-6 border-b">
                    <SheetTitle className="flex items-center gap-2">
                        <ShoppingBag className="h-5 w-5 text-primary" />
                        Tu Carrito ({itemCount})
                    </SheetTitle>
                </SheetHeader>

                <div className="flex-1 overflow-hidden">
                    {items.length > 0 ? (
                        <ScrollArea className="h-full p-6">
                            <div className="space-y-6">
                                {items.map((item) => (
                                    <div key={item.id} className="flex gap-4">
                                        <div className="h-20 w-20 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
                                            {item.image_url ? (
                                                <img
                                                    src={item.image_url.startsWith('http') ? item.image_url : `${process.env.NEXT_PUBLIC_API_URL}${item.image_url}`}
                                                    alt={item.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="h-full w-full flex items-center justify-center text-slate-300">
                                                    <Box className="h-8 w-8" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 space-y-1">
                                            <h4 className="font-bold text-sm text-slate-900 line-clamp-2">{item.name}</h4>
                                            {item.is_offer && item.offer_price ? (
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-bold text-green-600">
                                                        ${(item.has_iva ? item.offer_price * 1.16 : item.offer_price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                    </span>
                                                    <span className="text-xs text-slate-400 line-through">
                                                        ${(item.has_iva ? item.price * 1.16 : item.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                    </span>
                                                    {item.has_iva && <span className="text-[10px] text-slate-400 font-bold italic">IVA Incl.</span>}
                                                </div>
                                            ) : (
                                                <div className="flex flex-col">
                                                    <p className="text-sm font-bold text-primary">
                                                        ${(item.has_iva ? item.price * 1.16 : item.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                    </p>
                                                    {item.has_iva && <span className="text-[10px] text-slate-400 font-bold italic">IVA Incl.</span>}
                                                </div>
                                            )}

                                            <div className="flex items-center justify-between pt-2">
                                                <div className="flex items-center border rounded-lg bg-slate-50">
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                        className="p-1 hover:text-primary transition-colors"
                                                    >
                                                        <Minus className="h-3 w-3" />
                                                    </button>
                                                    <span className="px-2 text-xs font-bold">{item.quantity}</span>
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                        className="p-1 hover:text-primary transition-colors"
                                                    >
                                                        <Plus className="h-3 w-3" />
                                                    </button>
                                                </div>
                                                <button
                                                    onClick={() => removeFromCart(item.id)}
                                                    className="text-slate-400 hover:text-red-500 transition-colors"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-50/50">
                            <div className="p-6 bg-white rounded-full shadow-sm mb-4">
                                <ShoppingBag className="h-12 w-12 text-slate-200" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900">Carrito vacío</h3>
                            <p className="text-slate-500 mt-2">¡Parece que aún no has agregado nada!</p>
                            <Button asChild className="mt-8 bg-primary rounded-xl px-8">
                                <Link href="/shop">Comenzar a comprar</Link>
                            </Button>
                        </div>
                    )}
                </div>

                {items.length > 0 && (
                    <div className="p-6 border-t bg-slate-50">
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Subtotal</span>
                                <span className="text-xl font-black text-slate-900">${cartTotal.toLocaleString()}</span>
                            </div>
                            <Separator />
                            <div className="space-y-3">
                                <Button asChild className="w-full h-12 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-lg">
                                    <Link href="/checkout" className="flex items-center justify-center gap-2">
                                        <CreditCard className="h-4 w-4" />
                                        Finalizar Compra
                                    </Link>
                                </Button>
                                <SheetTrigger asChild>
                                    <Button variant="ghost" className="w-full hover:bg-white text-slate-500 font-medium">
                                        Seguir comprando
                                    </Button>
                                </SheetTrigger>
                            </div>
                        </div>
                    </div>
                )}
            </SheetContent>
        </Sheet>
    );
}

const Box = ({ className }: { className?: string }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
        <path d="m3.3 7 8.7 5 8.7-5" />
        <path d="M12 22V12" />
    </svg>
);
