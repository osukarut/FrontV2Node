"use client";

import { useState } from "react";
import { Logo } from "@/components/logo";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CheckCircle2, KeyRound, Mail, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useConfigStore } from "@/store/config-store";
import { resolveImageUrl } from "@/components/ui/image-uploader";

export default function ForgotPasswordPage() {
    const { siteName, logoUrl } = useConfigStore();
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [isSent, setIsSent] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/forgot-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.detail || "Error al solicitar restauración");
            }

            setIsSent(true);
            toast.success("Código de recuperación enviado");
            // Redirigir a reset despues de 3 segundos o dejar que el usuario de click
            setTimeout(() => {
                router.push(`/reset-password?email=${encodeURIComponent(email)}`);
            }, 5000);
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
            {logoUrl && (
                <div className="mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <img 
                        src={resolveImageUrl(logoUrl) || logoUrl} 
                        alt={`Logo ${siteName}`} 
                        className="max-h-16 w-auto object-contain" 
                    />
                </div>
            )}

            <Card className="max-w-md w-full border-none shadow-2xl bg-white/80 backdrop-blur-sm overflow-hidden animate-in fade-in zoom-in duration-500">
                <div className="h-2 bg-primary w-full" />
                <CardHeader className="space-y-1 text-center pb-8 pt-8">
                    <div className="flex justify-center mb-4">
                        <div className="bg-primary/10 p-4 rounded-2xl">
                            {isSent ? <CheckCircle2 className="h-8 w-8 text-green-600" /> : <KeyRound className="h-8 w-8 text-primary" />}
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-bold tracking-tight text-slate-900">
                        {isSent ? "¡Código Enviado!" : "¿Olvidaste tu contraseña?"}
                    </CardTitle>
                    <CardDescription className="text-slate-500 text-base leading-relaxed">
                        {isSent 
                            ? "Revisa tu bandeja de entrada. Te hemos enviado un código de 6 dígitos para restablecer tu acceso." 
                            : "No te preocupes, sucede. Ingresa tu correo y te enviaremos las instrucciones de recuperación."
                        }
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {!isSent ? (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-slate-700 font-medium ml-1">Correo Electrónico</Label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                    <Input 
                                        id="email" 
                                        type="email" 
                                        placeholder="ejemplo@correo.com" 
                                        required 
                                        className="h-14 pl-12 rounded-xl bg-slate-50/50 border-slate-200 focus:bg-white transition-all text-lg"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        disabled={loading}
                                    />
                                </div>
                            </div>
                            <Button 
                                type="submit" 
                                className="w-full h-14 rounded-xl text-lg font-bold shadow-lg shadow-primary/25 bg-primary hover:bg-primary/90 transition-all active:scale-[0.98]"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Enviando...
                                    </>
                                ) : "Enviar Instrucciones"}
                            </Button>
                        </form>
                    ) : (
                        <div className="space-y-6 text-center">
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 italic text-sm text-slate-600">
                                Redirigiéndote a la pantalla de validación en unos segundos...
                            </div>
                            <Button asChild className="w-full h-14 rounded-xl bg-primary hover:bg-primary/90 font-bold shadow-lg shadow-primary/10">
                                <Link href={`/reset-password?email=${encodeURIComponent(email)}`}>
                                    Ingresar Código Ahora
                                </Link>
                            </Button>
                        </div>
                    )}
                </CardContent>
                <CardFooter className="pb-8 pt-2">
                    <Link 
                        href="/login" 
                        className="flex items-center justify-center w-full text-slate-500 hover:text-primary transition-colors font-medium group"
                    >
                        <ArrowLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                        Volver a Inicio de Sesión
                    </Link>
                </CardFooter>
            </Card>

            <p className="mt-10 text-slate-400 text-sm">
                &copy; {new Date().getFullYear()} BioSäni Equipamiento Médico
            </p>
        </div>
    );
}
