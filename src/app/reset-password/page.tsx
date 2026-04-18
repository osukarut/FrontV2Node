"use client";

import { useState, useEffect, Suspense } from "react";
import { Logo } from "@/components/logo";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck, Lock, ArrowLeft, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { useConfigStore } from "@/store/config-store";
import { resolveImageUrl } from "@/components/ui/image-uploader";

function ResetPasswordContent() {
    const { siteName, logoUrl } = useConfigStore();
    const searchParams = useSearchParams();
    const router = useRouter();
    
    const [formData, setFormData] = useState({
        email: "",
        code: "",
        new_password: "",
        confirm_password: ""
    });
    
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const emailParam = searchParams.get("email");
        if (emailParam) {
            setFormData(prev => ({ ...prev, email: emailParam }));
        }
    }, [searchParams]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (formData.new_password !== formData.confirm_password) {
            return toast.error("Las contraseñas no coinciden");
        }
        
        if (formData.code.length < 6) {
            return toast.error("Ingresa el código de 6 dígitos");
        }

        setLoading(true);

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/reset-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: formData.email,
                    code: formData.code,
                    new_password: formData.new_password
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.detail || "Error al restablecer contraseña");
            }

            toast.success("¡Contraseña actualizada correctamente!");
            router.push("/login?reset=success");
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
            {logoUrl && (
                <div className="mb-10 animate-in fade-in duration-700">
                    <img 
                        src={resolveImageUrl(logoUrl) || logoUrl} 
                        alt={`Logo ${siteName}`} 
                        className="max-h-16 w-auto object-contain" 
                    />
                </div>
            )}

            <Card className="max-w-md w-full border-none shadow-2xl bg-white/80 backdrop-blur-sm overflow-hidden animate-in zoom-in duration-300">
                <div className="h-2 bg-green-500 w-full" />
                <CardHeader className="space-y-2 text-center pb-8 pt-8">
                    <div className="flex justify-center mb-4">
                        <div className="bg-green-100 p-4 rounded-2xl">
                            <ShieldCheck className="h-8 w-8 text-green-600" />
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-bold tracking-tight text-slate-900">
                        Casi terminamos
                    </CardTitle>
                    <CardDescription className="text-slate-500">
                        Ingresa el código que enviamos a tu correo y elige tu nueva contraseña.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <Label className="text-slate-700 font-medium ml-1">Confirmar Email</Label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                <Input 
                                    type="email" 
                                    required 
                                    className="h-12 pl-12 rounded-xl bg-slate-50/50"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-slate-700 font-medium ml-1">Código de 6 dígitos</Label>
                            <Input 
                                placeholder="000000" 
                                maxLength={6}
                                required 
                                className="h-14 text-center text-3xl font-black tracking-[10px] rounded-xl border-2 focus:border-green-500 focus:ring-0 transition-all"
                                value={formData.code}
                                onChange={(e) => setFormData({ ...formData, code: e.target.value.replace(/\D/g, '') })}
                            />
                        </div>

                        <div className="space-y-2 pt-2">
                            <Label className="text-slate-700 font-medium ml-1">Nueva Contraseña</Label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                <Input 
                                    type="password" 
                                    required 
                                    className="h-12 pl-12 rounded-xl"
                                    value={formData.new_password}
                                    onChange={(e) => setFormData({ ...formData, new_password: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-slate-700 font-medium ml-1">Confirmar Contraseña</Label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                <Input 
                                    type="password" 
                                    required 
                                    className="h-12 pl-12 rounded-xl"
                                    value={formData.confirm_password}
                                    onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                                />
                            </div>
                        </div>

                        <Button 
                            type="submit" 
                            className="w-full h-14 rounded-xl text-lg font-bold bg-slate-900 hover:bg-slate-800 text-white mt-4 shadow-xl active:scale-[0.98] transition-all"
                            disabled={loading}
                        >
                            {loading ? <Loader2 className="animate-spin h-6 w-6" /> : "Actualizar Contraseña"}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="pb-8">
                    <Link href="/login" className="flex items-center justify-center w-full text-slate-400 hover:text-slate-600 transition-colors text-sm">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Cancelar y volver
                    </Link>
                </CardFooter>
            </Card>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin h-10 w-10 text-primary" /></div>}>
            <ResetPasswordContent />
        </Suspense>
    );
}
