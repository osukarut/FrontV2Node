"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ShoppingBag, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/context/cart-context";

function SuccessContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { clearCart } = useCart();

    const paymentId = searchParams.get("payment_id") || searchParams.get("collection_id");
    const statusFromUrl = searchParams.get("status") || searchParams.get("collection_status");
    const saleIdFromUrl = searchParams.get("external_reference");

    const [isVerifying, setIsVerifying] = useState(true);
    const [verifiedSaleId, setVerifiedSaleId] = useState<string | null>(saleIdFromUrl);

    useEffect(() => {
        const verifyPayment = async () => {
            if (!paymentId && !saleIdFromUrl) {
                setIsVerifying(false);
                return;
            }

            try {
                const baseUrl = process.env.NEXT_PUBLIC_API_URL || `${process.env.NEXT_PUBLIC_API_URL}`;
                const pId = paymentId || "sandbox_simulated";
                console.log("Verificando pago con el servidor:", pId);
                
                const url = new URL(`${baseUrl}/api/v1/sales/verify-payment/${pId}`);
                if (saleIdFromUrl) url.searchParams.append("sale_id", saleIdFromUrl);
                if (statusFromUrl) url.searchParams.append("status", statusFromUrl);

                const res = await fetch(url.toString());
                if (res.ok) {
                    const data = await res.json();
                    // Vaciamos el carrito si el pago está aprobado o pendiente (como en OXXO o transferencia)
                    // No lo vaciamos si fue rechazado para permitir reintento.
                    if (data.status === "approved" || data.status === "pending" || data.status === "in_process") {
                        console.log(`✅ Pago validado con estado: ${data.status}`);
                        if (data.sale_id) setVerifiedSaleId(data.sale_id.toString());
                        
                        localStorage.setItem('biosani_cart', '[]');
                        clearCart();
                    }
                }
            } catch (error) {
                console.error("❌ Error de verificación:", error);
            } finally {
                setIsVerifying(false);
            }
        };

        verifyPayment();
    }, [paymentId, clearCart]);

    return (
        <div className="container mx-auto px-4 py-20 max-w-2xl text-center">
            <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-md overflow-hidden">
                <CardHeader className="bg-primary/10 py-12">
                    <div className="flex justify-center mb-6">
                        <div className="bg-green-100 p-4 rounded-full animate-bounce">
                            <CheckCircle2 className="h-16 w-16 text-green-600" />
                        </div>
                    </div>
                    <CardTitle className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        ¡Pago Realizado con Éxito!
                    </CardTitle>
                </CardHeader>
                <CardContent className="py-12 px-8 space-y-6">
                    <p className="text-lg text-slate-600 leading-relaxed">
                        {isVerifying ? (
                            "Sincronizando tu pago..."
                        ) : (
                            <>Gracias por tu compra. Tu pedido <span className="font-bold text-primary">#{verifiedSaleId || "N/A"}</span> ha sido procesado correctamente.</>
                        )}
                    </p>

                    <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 flex flex-col gap-3 text-left">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500">ID de Pago MP:</span>
                            <span className="font-mono font-medium text-slate-700">{paymentId || "Procesando..."}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500">Estado:</span>
                            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase tracking-wider">
                                {statusFromUrl || "Aprobado"}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 pt-6">
                        <Button asChild variant="outline" className="flex-1 h-12 rounded-xl group">
                            <Link href="/">
                                <ShoppingBag className="mr-2 h-5 w-5" />
                                Seguir Comprando
                            </Link>
                        </Button>
                        <Button asChild className="flex-1 h-12 rounded-xl bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/25">
                            <Link href="/profile?tab=orders">
                                Ver Mis Pedidos
                                <ArrowRight className="ml-2 h-5 w-5" />
                            </Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export default function SuccessPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        }>
            <SuccessContent />
        </Suspense>
    );
}
