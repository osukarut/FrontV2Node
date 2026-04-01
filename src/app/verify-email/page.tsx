"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, ShieldCheck, Mail, ArrowLeft, RefreshCw, Edit2 } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";

function VerifyEmailForm() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { isSmtpActive } = useAuthStore();
    const [email, setEmail] = useState(searchParams.get("email") || "");
    const [code, setCode] = useState(["", "", "", "", "", ""]);
    const [isLoading, setIsLoading] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [isEditingEmail, setIsEditingEmail] = useState(false);
    const [newEmail, setNewEmail] = useState(email);

    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        if (!isSmtpActive) {
            router.push("/login");
            return;
        }
        if (!email) {
            router.push("/register");
        }
    }, [email, router, isSmtpActive]);

    const handleChange = (index: number, value: string) => {
        if (!/^\d*$/.test(value)) return;

        const newCode = [...code];
        newCode[index] = value.slice(-1);
        setCode(newCode);

        // Move to next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace" && !code[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        const fullCode = code.join("");
        if (fullCode.length !== 6) {
            toast.error("Por favor ingresa los 6 dígitos");
            return;
        }

        setIsLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/verify-email`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, code: fullCode }),
            });

            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.detail || "Código incorrecto o expirado");
            }

            toast.success("¡Email verificado!", {
                description: "Tu cuenta ha sido activada. Ahora puedes iniciar sesión."
            });
            router.push("/login");
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleResend = async () => {
        setIsResending(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/resend-verification`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            if (!res.ok) throw new Error("No se pudo reenviar el código");

            toast.success("Código enviado", {
                description: "Revisa tu bandeja de entrada."
            });
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setIsResending(false);
        }
    };

    const handleUpdateEmail = async () => {
        if (!newEmail || newEmail === email) {
            setIsEditingEmail(false);
            return;
        }

        setIsLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/update-unverified-email`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, new_email: newEmail }),
            });

            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.detail || "Error al actualizar email");
            }

            setEmail(newEmail);
            setIsEditingEmail(false);
            toast.success("Email actualizado", {
                description: "Se ha enviado un nuevo código a " + newEmail
            });
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-[80vh] items-center justify-center px-4 py-12 bg-slate-50/50">
            <Card className="w-full max-w-md shadow-2xl border-slate-100 rounded-[2.5rem] overflow-hidden animate-in zoom-in-95 duration-500">
                <CardHeader className="space-y-4 bg-white pt-10 pb-8 text-center border-b border-slate-50">
                    <div className="mx-auto bg-blue-50 w-20 h-20 rounded-3xl flex items-center justify-center text-blue-600 shadow-inner">
                        <ShieldCheck className="w-10 h-10" />
                    </div>
                    <div>
                        <CardTitle className="text-3xl font-black tracking-tight text-slate-900 italic uppercase">Verifica tu Email</CardTitle>
                        <CardDescription className="text-slate-500 text-base mt-2">
                            Hemos enviado un código de 6 dígitos a:
                        </CardDescription>
                        {isEditingEmail ? (
                            <div className="mt-4 flex gap-2 max-w-xs mx-auto">
                                <Input
                                    value={newEmail}
                                    onChange={(e) => setNewEmail(e.target.value)}
                                    className="h-10 rounded-xl"
                                />
                                <Button onClick={handleUpdateEmail} size="sm" className="rounded-xl">OK</Button>
                            </div>
                        ) : (
                            <div className="mt-2 flex items-center justify-center gap-2 group">
                                <span className="font-bold text-slate-900 underline decoration-blue-200 underline-offset-4">{email}</span>
                                <button
                                    onClick={() => setIsEditingEmail(true)}
                                    className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-primary transition-all"
                                >
                                    <Edit2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="pt-10 pb-10 px-8">
                    <form onSubmit={handleVerify} className="space-y-8">
                        <div className="flex justify-between gap-2 sm:gap-4">
                            {code.map((digit, idx) => (
                                <input
                                    key={idx}
                                    ref={(el) => { inputRefs.current[idx] = el; }}
                                    type="text"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handleChange(idx, e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(idx, e)}
                                    className="w-full h-14 sm:h-16 text-center text-2xl font-black rounded-2xl border-2 border-slate-100 bg-slate-50 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                                />
                            ))}
                        </div>

                        <Button
                            type="submit"
                            className="w-full h-14 text-lg font-black uppercase italic tracking-wider shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all rounded-2xl"
                            disabled={isLoading}
                        >
                            {isLoading ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : "Validar Cuenta"}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="flex flex-col space-y-6 bg-slate-50/50 border-t border-slate-100 py-8 text-center">
                    <div className="text-sm text-slate-500">
                        ¿No recibiste el código?{" "}
                        <button
                            onClick={handleResend}
                            disabled={isResending}
                            className="font-bold text-primary hover:text-primary/70 transition-colors inline-flex items-center gap-1 ml-1"
                        >
                            {isResending ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
                            Reenviar código
                        </button>
                    </div>
                    <Link href="/register" className="text-xs font-bold text-slate-400 hover:text-slate-600 flex items-center justify-center gap-2 transition-colors uppercase tracking-widest">
                        <ArrowLeft className="h-3 w-3" /> Volver al registro
                    </Link>
                </CardFooter>
            </Card>
        </div>
    );
}

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        }>
            <VerifyEmailForm />
        </Suspense>
    );
}
