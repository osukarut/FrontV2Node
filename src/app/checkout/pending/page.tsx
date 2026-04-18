"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, ShoppingBag, ArrowRight, Info } from "lucide-react";
import Link from "next/link";

function PendingContent() {
    const searchParams = useSearchParams();
    const paymentId = searchParams.get("payment_id") || "Procesando...";
    const saleId = searchParams.get("external_reference") || "N/A";

    return (
        <div className="container mx-auto px-4 py-20 max-w-2xl text-center">
            <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-md overflow-hidden">
                <CardHeader className="bg-amber-50 py-12">
                    <div className="flex justify-center mb-6">
                        <div className="bg-amber-100 p-4 rounded-full animate-pulse">
                            <Clock className="h-16 w-16 text-amber-600" />
                        </div>
                    </div>
                    <CardTitle className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        Pago en Proceso
                    </CardTitle>
                </CardHeader>
                <CardContent className="py-12 px-8 space-y-6">
                    <div className="space-y-4">
                        <p className="text-lg text-slate-600 leading-relaxed">
                            Tu pedido <span className="font-bold text-primary">#{saleId}</span> ha sido recibido, pero el pago aún está siendo procesado por tu banco o plataforma elegida.
                        </p>
                        
                        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3 text-left">
                            <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                            <p className="text-sm text-blue-700">
                                Si pagaste en efectivo (OXXO/7-Eleven), recuerda que el reflejo del pago puede tardar de 1 a 24 horas hábiles.
                            </p>
                        </div>
                    </div>

                    <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 flex flex-col gap-3 text-left">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500">ID de Operación:</span>
                            <span className="font-mono font-medium text-slate-700">{paymentId}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500">Estado Actual:</span>
                            <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-bold uppercase tracking-wider">
                                Pendiente de Acreditación
                            </span>
                        </div>
                    </div>

                    <p className="text-sm text-slate-400">
                        Te enviaremos un correo electrónico en cuanto el pago sea aprobado para iniciar el envío de tu material.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 pt-6">
                        <Button asChild variant="outline" className="flex-1 h-12 rounded-xl">
                            <Link href="/">
                                <ShoppingBag className="mr-2 h-5 w-5" />
                                Volver a la Tienda
                            </Link>
                        </Button>
                        <Button asChild className="flex-1 h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white shadow-lg">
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

export default function PendingPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        }>
            <PendingContent />
        </Suspense>
    );
}
