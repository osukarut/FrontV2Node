"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XCircle, RefreshCw, ShoppingCart } from "lucide-react";
import Link from "next/link";

function FailureContent() {
    const searchParams = useSearchParams();
    const status = searchParams.get("status");
    const saleId = searchParams.get("sale_id");

    return (
        <div className="container mx-auto px-4 py-20 max-w-2xl text-center">
            <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-md overflow-hidden">
                <CardHeader className="bg-red-50 py-12">
                    <div className="flex justify-center mb-6">
                        <div className="bg-red-100 p-4 rounded-full">
                            <XCircle className="h-16 w-16 text-red-600" />
                        </div>
                    </div>
                    <CardTitle className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        Algo no salió bien
                    </CardTitle>
                </CardHeader>
                <CardContent className="py-12 px-8 space-y-6">
                    <p className="text-lg text-slate-600 leading-relaxed">
                        Lo sentimos, el pago para tu orden <span className="font-bold text-primary">#{saleId || "N/A"}</span> no pudo ser completado.
                    </p>

                    <div className="bg-red-50 rounded-2xl p-6 border border-red-100 flex flex-col gap-3 text-left">
                        <p className="text-sm text-red-800">
                            <strong>Motivo:</strong> {status || "Rechazado por la entidad bancaria o error en el proceso."}
                        </p>
                        <p className="text-xs text-red-600">
                            Puedes intentar nuevamente con otro método de pago o revisar los datos de tu tarjeta.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 pt-6">
                        <Button asChild variant="outline" className="flex-1 h-12 rounded-xl">
                            <Link href="/cart">
                                <ShoppingCart className="mr-2 h-5 w-5" />
                                Ir al Carrito
                            </Link>
                        </Button>
                        <Button asChild className="flex-1 h-12 rounded-xl bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-200">
                            <Link href="/checkout">
                                <RefreshCw className="mr-2 h-5 w-5" />
                                Reintentar Pago
                            </Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export default function FailurePage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        }>
            <FailureContent />
        </Suspense>
    );
}
