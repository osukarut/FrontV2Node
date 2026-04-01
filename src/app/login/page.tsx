"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, Mail, Lock, ArrowRight, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
    const { user, token, initialize, setAuth } = useAuthStore();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPass, setShowPass] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const [mounted, setMounted] = useState(false);

    // Evitar que usuarios ya logueados vean esta página
    useEffect(() => {
        setMounted(true);
        initialize();
    }, [initialize]);

    useEffect(() => {
        if (mounted && token && user) {
            const role = user.role?.toLowerCase();
            if (role === 'repartidor') router.push("/admin/envios");
            else if (['webmaster', 'admin', 'empleado'].includes(role)) router.push("/admin");
            else router.push("/");
        }
    }, [mounted, token, user, router]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.detail || "Error al iniciar sesión");
            }

            const data = await res.json();
            console.log("Login Success Data:", data);
            
            if (!data.user) {
                console.error("User data missing from login response");
                throw new Error("Respuesta del servidor incompleta");
            }
            
            setAuth(data.user, data.access_token);
            await useWishlistStore.getState().syncWithServer();

            toast.success("¡Bienvenido de nuevo!");
            const role = data.user.role?.toLowerCase();
            
            // Usamos window.location.href para forzar recarga completa del estado y Next.js caché
            if (role === 'repartidor') {
                window.location.href = "/admin/envios";
            } else if (['webmaster', 'admin', 'empleado'].includes(role)) {
                window.location.href = "/admin";
            } else {
                window.location.href = "/";
            }
        } catch (err: any) {
            toast.error(err.message);
            setIsLoading(false); // Only set to false on error, to prevent layout twitch on success
        }
    };

    if (mounted && token && user) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-50">
                <Loader2 className="animate-spin h-10 w-10 text-primary" />
            </div>
        );
    }

    return (
        <div className="flex min-h-[80vh] items-center justify-center px-4 py-12 bg-slate-50/50">
            <Card className="w-full max-w-md shadow-xl border-slate-100 rounded-3xl overflow-hidden animate-in fade-in zoom-in duration-500">
                <CardHeader className="space-y-1 bg-white pt-8 pb-6 text-center border-b border-slate-50">
                    <div className="mx-auto bg-primary/10 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 text-primary">
                        <Lock className="w-6 h-6" />
                    </div>
                    <CardTitle className="text-3xl font-bold tracking-tight text-slate-900">Bienvenido</CardTitle>
                    <CardDescription className="text-slate-500 text-base">
                        Ingresa tus credenciales para continuar
                    </CardDescription>
                </CardHeader>
                <CardContent className="pt-8 pb-8 px-8">
                    <form onSubmit={handleLogin} className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-sm font-semibold text-slate-700 ml-1">Correo Electrónico</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="ejemplo@correo.com"
                                    required
                                    className="pl-10 h-11 border-slate-200 focus:ring-primary/20 bg-slate-50/30"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between ml-1">
                                <Label htmlFor="password" title="Contraseña" className="text-sm font-semibold text-slate-700">Contraseña</Label>
                                <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline">
                                    ¿Olvidaste tu contraseña?
                                </Link>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <Input
                                    id="password"
                                    type={showPass ? "text" : "password"}
                                    required
                                    className="pl-10 pr-10 h-11 border-slate-200 focus:ring-primary/20 bg-slate-50/30"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPass(!showPass)}
                                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 transition-colors"
                                    tabIndex={-1}
                                >
                                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>
                        <Button
                            type="submit"
                            className="w-full h-11 text-base font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all rounded-xl mt-4"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                    Validando...
                                </>
                            ) : (
                                <>
                                    Iniciar Sesión
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </>
                            )}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="flex flex-col space-y-4 bg-slate-50/50 border-t border-slate-100 py-6 text-center">
                    <div className="text-sm text-slate-600">
                        ¿No tienes una cuenta?{" "}
                        <Link href="/register" className="font-bold text-primary hover:underline">
                            Regístrate aquí
                        </Link>
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
}
