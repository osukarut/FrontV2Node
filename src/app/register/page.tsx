"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, UserPlus, Mail, Lock, User, Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [showPass, setShowPass] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email,
                    password,
                    full_name: fullName
                }),
            });

            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.detail || "Error al registrarse");
            }

            toast.success("¡Cuenta creada!", {
                description: "Por favor verifica el código enviado a tu correo."
            });
            router.push(`/verify-email?email=${encodeURIComponent(email)}`);
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-[80vh] items-center justify-center px-4 py-12 bg-slate-50/50">
            <Card className="w-full max-w-md shadow-xl border-slate-100 rounded-3xl overflow-hidden animate-in slide-in-from-bottom-8 duration-500">
                <CardHeader className="space-y-1 bg-white pt-8 pb-6 text-center border-b border-slate-50">
                    <div className="mx-auto bg-primary/10 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 text-primary">
                        <UserPlus className="w-6 h-6" />
                    </div>
                    <CardTitle className="text-3xl font-bold tracking-tight text-slate-900">Crear Cuenta</CardTitle>
                    <CardDescription className="text-slate-500 text-base">
                        Únete a la familia Biosäni hoy mismo
                    </CardDescription>
                </CardHeader>
                <CardContent className="pt-8 pb-8 px-8">
                    <form onSubmit={handleRegister} className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="fullName" className="text-sm font-semibold text-slate-700 ml-1">Nombre Completo</Label>
                            <div className="relative">
                                <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <Input
                                    id="fullName"
                                    type="text"
                                    placeholder="Juan Pérez"
                                    required
                                    className="pl-10 h-11 border-slate-200 focus:ring-primary/20 bg-slate-50/30"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                />
                            </div>
                        </div>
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
                            <Label htmlFor="password" title="Contraseña" className="text-sm font-semibold text-slate-700 ml-1">Contraseña</Label>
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
                            <p className="text-[10px] text-slate-400 ml-1">Mínimo 8 caracteres, incluye una mayúscula.</p>
                        </div>
                        <Button
                            type="submit"
                            className="w-full h-11 text-base font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all rounded-xl mt-4"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                    Creando cuenta...
                                </>
                            ) : (
                                "Registrarse Ahora"
                            )}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="flex flex-col space-y-4 bg-slate-50/50 border-t border-slate-100 py-6 text-center">
                    <div className="text-sm text-slate-600">
                        ¿Ya tienes una cuenta?{" "}
                        <Link href="/login" className="font-bold text-primary hover:underline">
                            Inicia sesión
                        </Link>
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
}
