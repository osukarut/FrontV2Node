"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { toast } from "sonner";
import {
    User, Package, MapPin, Loader2, Save, Eye, EyeOff, Plus,
    Trash2, Star, Pencil, ChevronDown, ChevronUp, ShoppingBag, Truck,
    CheckCircle2, Clock, Home, Building2, Camera,
    Briefcase, Receipt, Bell, Mail
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SmartProductImage, resolveImageUrl } from "@/components/ui/image-uploader";
import { useConfigStore } from "@/store/config-store";
import { CreateReviewDialog } from "@/components/products/create-review-dialog";

const API = `${process.env.NEXT_PUBLIC_API_URL}/api/v1/profile`;
const UPLOAD_API = `${process.env.NEXT_PUBLIC_API_URL}/api/v1/uploads/`;

// ──────────────────── Types ────────────────────
interface Profile {
    id: number; email: string; full_name: string; phone: string | null;
    avatar_url: string | null; role: string; is_active: boolean; is_verified: boolean;
    created_at: string; updated_at: string | null;
    company_name: string | null; professional_license: string | null; specialty: string | null;
    rfc: string | null; fiscal_regime: string | null; billing_email: string | null;
    birthdate: string | null; gender: string | null;
}
interface Address {
    id: number; user_id: number; name: string; full_name: string; phone: string | null;
    address: string; ext_number: string; int_number: string | null; neighborhood: string;
    city: string; state: string; zip: string; country: string; references: string | null;
    is_default: boolean; is_active: boolean; created_at: string; updated_at: string;
}
interface OrderItem {
    id: number; product_id: number; products?: { name: string; image_url: string };
    quantity: number; unit_price: number; subtotal: number;
}
interface Order {
    id: number; sale_type: string; total_amount: number; payment_status: string;
    shipping_status: string; shipping_address: string | null; shipping_cost: number;
    notes: string | null; created_at: string; sale_details?: OrderItem[];
    tracking_company?: string | null; tracking_number?: string | null;
}

// ──────────────────── Helpers ────────────────────
function authHeaders(token: string) {
    return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}

const TABS = [
    { key: "profile", label: "Mi Perfil", icon: User },
    { key: "professional", label: "Profesional", icon: Briefcase },
    { key: "fiscal", label: "Facturación", icon: Receipt },
    { key: "orders", label: "Mis Pedidos", icon: Package },
    { key: "addresses", label: "Direcciones", icon: MapPin },
    { key: "notifications", label: "Notificaciones", icon: Bell },
] as const;

type TabKey = typeof TABS[number]["key"];

const STATES_MX = [
    "Aguascalientes", "Baja California", "Baja California Sur", "Campeche", "Chiapas", "Chihuahua",
    "Ciudad de México", "Coahuila", "Colima", "Durango", "Estado de México", "Guanajuato", "Guerrero",
    "Hidalgo", "Jalisco", "Michoacán", "Morelos", "Nayarit", "Nuevo León", "Oaxaca", "Puebla",
    "Querétaro", "Quintana Roo", "San Luis Potosí", "Sinaloa", "Sonora", "Tabasco", "Tamaulipas",
    "Tlaxcala", "Veracruz", "Yucatán", "Zacatecas"
];

const SPECIALTIES = [
    "Odontología General", "Ortodoncia", "Endodoncia", "Periodoncia", "Cirugía Maxilofacial",
    "Odontopediatría", "Prostodoncia", "Implantología", "Medicina General", "Cirugía General",
    "Dermatología", "Cardiología", "Oftalmología", "Pediatría", "Ginecología",
    "Traumatología", "Enfermería", "Laboratorio Clínico", "Farmacia", "Otro"
];

const FISCAL_REGIMES = [
    { code: "601", label: "General de Ley Personas Morales" },
    { code: "603", label: "Personas Morales con Fines no Lucrativos" },
    { code: "605", label: "Sueldos y Salarios" },
    { code: "606", label: "Arrendamiento" },
    { code: "612", label: "Personas Físicas con Actividades Empresariales y Profesionales" },
    { code: "616", label: "Sin Obligaciones Fiscales" },
    { code: "621", label: "Incorporación Fiscal" },
    { code: "625", label: "Régimen de Actividades Agrícolas" },
    { code: "626", label: "RESICO (Simplificado de Confianza)" },
];

// ──────────────────── Component ────────────────────
function ProfileContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user, token, initialize, isSmtpActive } = useAuthStore();
    const { enableReviews } = useConfigStore();
    const [activeTab, setActiveTab] = useState<TabKey>("profile");
    const [loading, setLoading] = useState(true);

    // Profile state
    const [profile, setProfile] = useState<Profile | null>(null);
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [showPass, setShowPass] = useState(false);
    const [saving, setSaving] = useState(false);
    const [birthdate, setBirthdate] = useState("");
    const [gender, setGender] = useState("");
    const [avatarUrl, setAvatarUrl] = useState("");
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const avatarRef = useRef<HTMLInputElement>(null);

    // Professional state
    const [companyName, setCompanyName] = useState("");
    const [professionalLicense, setProfessionalLicense] = useState("");
    const [specialty, setSpecialty] = useState("");
    const [savingPro, setSavingPro] = useState(false);

    // Fiscal state
    const [rfc, setRfc] = useState("");
    const [fiscalRegime, setFiscalRegime] = useState("");
    const [billingEmail, setBillingEmail] = useState("");
    const [savingFiscal, setSavingFiscal] = useState(false);

    // Orders state
    const [orders, setOrders] = useState<Order[]>([]);
    const [expandedOrder, setExpandedOrder] = useState<number | null>(null);

    // Notifications state
    const [notifications, setNotifications] = useState<any[]>([]);

    // Addresses state
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [showAddressForm, setShowAddressForm] = useState(false);
    const [editingAddress, setEditingAddress] = useState<Address | null>(null);
    const [addressForm, setAddressForm] = useState({
        name: "Casa", full_name: "", phone: "", address: "", ext_number: "",
        int_number: "", neighborhood: "", city: "", state: "", zip: "",
        country: "México", references: "", is_default: false
    });

    const [tempEmail, setTempEmail] = useState("");

    useEffect(() => { initialize(); }, [initialize]);

    useEffect(() => {
        const tab = searchParams.get("tab") as TabKey | null;
        if (tab && TABS.some(t => t.key === tab)) {
            if (tab === "notifications" && !isSmtpActive) {
                setActiveTab("profile");
            } else {
                setActiveTab(tab);
            }
        }
    }, [searchParams, isSmtpActive]);

    // ─── Verificación en segundo plano para Mercado Pago ───
    const fetchProfile = useCallback(async () => {
        if (!token) return;
        try {
            const res = await fetch(API, { headers: authHeaders(token) });
            if (!res.ok) throw new Error();
            const data: Profile = await res.json();
            setProfile(data);
            setFullName(data.full_name || "");
            setPhone(data.phone || "");
            setBirthdate(data.birthdate || "");
            setGender(data.gender || "");
            setAvatarUrl(data.avatar_url || "");
            setCompanyName(data.company_name || "");
            setProfessionalLicense(data.professional_license || "");
            setSpecialty(data.specialty || "");
            setRfc(data.rfc || "");
            setFiscalRegime(data.fiscal_regime || "");
            setBillingEmail(data.billing_email || "");
            setTempEmail(data.email || "");
        } catch { toast.error("Error cargando perfil"); }
    }, [token]);

    const fetchOrders = useCallback(async () => {
        if (!token) return;
        try {
            const res = await fetch(`${API}/orders`, { headers: authHeaders(token) });
            if (!res.ok) throw new Error();
            setOrders(await res.json());
        } catch { toast.error("Error cargando pedidos"); }
    }, [token]);

    const fetchAddresses = useCallback(async () => {
        if (!token) return;
        try {
            const res = await fetch(`${API}/addresses`, { headers: authHeaders(token) });
            if (!res.ok) throw new Error();
            setAddresses(await res.json());
        } catch { toast.error("Error cargando direcciones"); }
    }, [token]);

    const fetchNotifications = useCallback(async () => {
        if (!token) return;
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/notifications/?limit=20`, { headers: authHeaders(token) });
            if (!res.ok) {
                // Silently ignore if notifications are disabled or there's an error fetching them,
                // to avoid alarming the user with red error toasts.
                console.warn("Could not fetch notifications. Status:", res.status);
                return;
            }
            setNotifications(await res.json());
        } catch (error) { 
            console.error("Error cargando notificaciones:", error); 
        }
    }, [token]);

    useEffect(() => {
        if (!token) { setLoading(false); return; }
        setLoading(true);
        Promise.all([fetchProfile(), fetchOrders(), fetchAddresses(), fetchNotifications()]).finally(() => setLoading(false));
    }, [token, fetchProfile, fetchOrders, fetchAddresses, fetchNotifications]);

    const handleRetryPayment = async (orderId: number) => {
        if (!token) return;
        try {
            toast.loading("Generando link de pago...");
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/sales/online/${orderId}/retry-payment`, {
                method: "POST",
                headers: authHeaders(token)
            });
            
            toast.dismiss();
            
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || "Error al generar link");
            }
            
            const data = await res.json();
            if (data.init_point) {
                toast.success("Redirigiendo a Mercado Pago...");
                window.location.href = data.init_point;
            } else {
                toast.error("No se pudo obtener el link de pago");
            }
        } catch (error: any) {
            toast.dismiss();
            toast.error(error.message || "Error al procesar el pago");
        }
    };

    // ─── Verificación en segundo plano para Mercado Pago ───
    useEffect(() => {
        const msg = searchParams.get("msg");
        const saleId = searchParams.get("sale_id");
        
        if (msg === "pending_payment" && saleId && token) {
            const verifyBackground = async () => {
                try {
                    const baseUrl = process.env.NEXT_PUBLIC_API_URL || `${process.env.NEXT_PUBLIC_API_URL}`;
                    const url = new URL(`${baseUrl}/api/v1/sales/verify-payment/sandbox_simulated`);
                    url.searchParams.append("sale_id", saleId);
                    url.searchParams.append("status", "approved");

                    const res = await fetch(url.toString(), { headers: authHeaders(token) });
                    if (res.ok) {
                        const data = await res.json();
                        if (data.status === "approved" || data.updated_to_approved) {
                            toast.success("Pago validado exitosamente", { description: "Tu pedido ha sido aprobado." });
                            fetchOrders(); 
                            
                            // Limpiar URL para no reintentar
                            const urlWithoutMsg = new URL(window.location.href);
                            urlWithoutMsg.searchParams.delete("msg");
                            window.history.replaceState({}, "", urlWithoutMsg.toString());
                        }
                    }
                } catch (error) {
                    console.error("Error en validación de fondo:", error);
                }
            };
            
            // Retardo seguro para asegurar que el backend pudo haber procesado la preferencia
            const timeoutId = setTimeout(verifyBackground, 1500);
            return () => clearTimeout(timeoutId);
        }
    }, [searchParams, token, fetchOrders]);

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
        }
    }, [loading, user, router]);

    if (!loading && !user) {
        return null;
    }

    // ─── Generic profile PATCH helper ───────────────
    const patchProfile = async (body: Record<string, any>) => {
        if (!token) return false;
        const res = await fetch(API, {
            method: "PUT", headers: authHeaders(token), body: JSON.stringify(body)
        });
        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.detail || "Error al guardar");
        }
        const updated: Profile = await res.json();
        setProfile(updated);
        useAuthStore.getState().setAuth(
            { id: updated.id, email: updated.email, full_name: updated.full_name, role: updated.role, role_id: useAuthStore.getState().user?.role_id ?? 0 },
            token
        );
        return true;
    };

    // ─── Avatar Upload ──────────────────────────
    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !token) return;
        setUploadingAvatar(true);
        try {
            const fd = new FormData();
            fd.append("category", "users");
            fd.append("file", file);
            const res = await fetch(UPLOAD_API, { 
                method: "POST", 
                headers: { "Authorization": `Bearer ${token}` },
                body: fd 
            });
            if (!res.ok) throw new Error("Error subiendo imagen");
            const data = await res.json();
            setAvatarUrl(data.url);
            await patchProfile({ avatar_url: data.url });
            toast.success("Foto de perfil actualizada");
        } catch (err: any) { toast.error(err.message); }
        finally { setUploadingAvatar(false); if (avatarRef.current) avatarRef.current.value = ""; }
    };

    // ─── Save Personal Info ─────────────────────────
    const handleSavePersonal = async () => {
        setSaving(true);
        try {
            const body: any = {
                full_name: fullName,
                phone: phone || null,
                birthdate: birthdate || null,
                gender: gender || null,
            };
            if (newPassword) {
                body.current_password = currentPassword;
                body.new_password = newPassword;
            }
            if (tempEmail !== profile?.email) {
                // Si cambió el email y no está verificado, usamos el endpoint especial
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/update-unverified-email`, {
                    method: "PATCH",
                    headers: authHeaders(token as string),
                    body: JSON.stringify({ email: profile?.email, new_email: tempEmail })
                });
                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.detail || "Error al actualizar email");
                }
                toast.success("Email actualizado", { description: "Verifica el nuevo código enviado." });
                router.push(`/verify-email?email=${encodeURIComponent(tempEmail)}`);
                return;
            }

            await patchProfile(body);
            setCurrentPassword(""); setNewPassword("");
            toast.success("Datos personales actualizados");
        } catch (e: any) { toast.error(e.message); }
        finally { setSaving(false); }
    };

    // ─── Save Professional ──────────────────────────
    const handleSaveProfessional = async () => {
        setSavingPro(true);
        try {
            await patchProfile({
                company_name: companyName || null,
                professional_license: professionalLicense || null,
                specialty: specialty || null,
            });
            toast.success("Datos profesionales actualizados");
        } catch (e: any) { toast.error(e.message); }
        finally { setSavingPro(false); }
    };

    // ─── Save Fiscal ────────────────────────────────
    const handleSaveFiscal = async () => {
        setSavingFiscal(true);
        try {
            await patchProfile({
                rfc: rfc || null,
                fiscal_regime: fiscalRegime || null,
                billing_email: billingEmail || null,
            });
            toast.success("Datos fiscales actualizados");
        } catch (e: any) { toast.error(e.message); }
        finally { setSavingFiscal(false); }
    };

    // ─── Address CRUD ─────────────────────────────
    const resetAddressForm = () => {
        setAddressForm({
            name: "Casa", full_name: profile?.full_name || "", phone: profile?.phone || "",
            address: "", ext_number: "", int_number: "", neighborhood: "", city: "",
            state: "", zip: "", country: "México", references: "", is_default: false
        });
        setEditingAddress(null);
        setShowAddressForm(false);
    };

    const handleSaveAddress = async () => {
        if (!token) return;
        setSaving(true);
        try {
            const url = editingAddress ? `${API}/addresses/${editingAddress.id}` : `${API}/addresses`;
            const method = editingAddress ? "PUT" : "POST";
            const res = await fetch(url, {
                method, headers: authHeaders(token), body: JSON.stringify(addressForm)
            });
            if (!res.ok) { const err = await res.json(); throw new Error(err.detail || "Error"); }
            toast.success(editingAddress ? "Dirección actualizada" : "Dirección agregada");
            resetAddressForm();
            fetchAddresses();
        } catch (e: any) { toast.error(e.message); }
        finally { setSaving(false); }
    };

    const handleDeleteAddress = async (id: number) => {
        if (!token || !confirm("¿Eliminar esta dirección?")) return;
        try {
            await fetch(`${API}/addresses/${id}`, { method: "DELETE", headers: authHeaders(token) });
            toast.success("Dirección eliminada"); fetchAddresses();
        } catch { toast.error("Error eliminando dirección"); }
    };

    const handleSetDefault = async (id: number) => {
        if (!token) return;
        try {
            await fetch(`${API}/addresses/${id}`, {
                method: "PUT", headers: authHeaders(token), body: JSON.stringify({ is_default: true })
            });
            toast.success("Dirección principal actualizada"); fetchAddresses();
        } catch { toast.error("Error actualizando dirección"); }
    };

    const startEditAddress = (addr: Address) => {
        setEditingAddress(addr);
        setAddressForm({
            name: addr.name || (addr as any).label, full_name: addr.full_name, phone: addr.phone || "",
            address: addr.address || (addr as any).street, ext_number: addr.ext_number, int_number: addr.int_number || "",
            neighborhood: addr.neighborhood, city: addr.city, state: addr.state,
            zip: addr.zip || (addr as any).zip_code, country: addr.country, references: addr.references || "",
            is_default: addr.is_default
        });
        setShowAddressForm(true);
    };

    // ─── Status badges ────────────────────────────
    const shippingBadge = (status: string) => {
        const map: Record<string, { label: string; color: string; icon: any }> = {
            pending: { label: "Por procesar", color: "bg-amber-100 text-amber-700", icon: Clock },
            processing: { label: "Preparando", color: "bg-orange-100 text-orange-700", icon: Package },
            shipped: { label: "Enviado", color: "bg-blue-100 text-blue-700", icon: Truck },
            sent: { label: "Enviado", color: "bg-blue-100 text-blue-700", icon: Truck },
            delivered: { label: "Entregado", color: "bg-emerald-100 text-emerald-700", icon: CheckCircle2 },
            pickup: { label: "Recoger en tienda", color: "bg-purple-100 text-purple-700", icon: Building2 },
        };
        const s = map[status] || { label: status, color: "bg-slate-100 text-slate-600", icon: Clock };
        const Icon = s.icon;
        return <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${s.color}`}><Icon className="h-3.5 w-3.5" /> {s.label}</span>;
    };
    const paymentBadge = (status: string) => {
        const map: Record<string, { label: string; color: string }> = {
            pending: { label: "Pendiente", color: "bg-amber-100 text-amber-700" },
            completed: { label: "Pagado", color: "bg-emerald-100 text-emerald-700" },
            cancelled: { label: "Cancelado", color: "bg-red-100 text-red-700" },
        };
        const s = map[status] || { label: status, color: "bg-slate-100 text-slate-600" };
        return <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${s.color}`}>{s.label}</span>;
    };

    if (loading) {
        return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
    }

    // ═══════════════════════════════════════════════
    //  RENDER
    // ═══════════════════════════════════════════════
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
            <div className="container mx-auto px-4 py-8 max-w-5xl">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Mi Cuenta</h1>
                    <p className="text-slate-500 mt-1">Administra tu información, pedidos y direcciones de envío</p>
                </div>

                <div className="grid gap-6 md:grid-cols-[260px_1fr]">
                    {/* ═══════ LEFT COLUMN: Avatar + Nav ═══════ */}
                    <div className="space-y-4">
                        {/* Avatar Card */}
                        <Card className="border-slate-100 shadow-lg rounded-3xl overflow-hidden">
                            <CardContent className="pt-8 pb-6 text-center">
                                {/* Avatar */}
                                <div className="relative inline-block mb-4">
                                    <div className="w-24 h-24 rounded-3xl overflow-hidden bg-gradient-to-br from-primary/20 to-primary/5 border-2 border-white shadow-lg">
                                        {avatarUrl ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={resolveImageUrl(avatarUrl) || avatarUrl}
                                                alt={profile?.full_name || ""}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <User className="h-12 w-12 text-primary/50" />
                                            </div>
                                        )}
                                    </div>
                                    <input ref={avatarRef} type="file" className="hidden"
                                        accept="image/jpeg,image/png,image/webp" onChange={handleAvatarUpload} />
                                    <button onClick={() => avatarRef.current?.click()} disabled={uploadingAvatar}
                                        className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary text-white rounded-xl shadow-lg flex items-center justify-center hover:bg-primary/90 transition disabled:opacity-50"
                                        title="Cambiar foto">
                                        {uploadingAvatar ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
                                    </button>
                                </div>

                                <h3 className="font-bold text-lg text-slate-900">{profile?.full_name}</h3>
                                <p className="text-sm text-slate-400 mt-0.5">{profile?.email}</p>
                                {profile?.company_name && (
                                    <p className="text-xs text-slate-500 mt-1 flex items-center justify-center gap-1">
                                        <Building2 className="h-3 w-3" /> {profile.company_name}
                                    </p>
                                )}
                                <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full">
                                    {profile?.role === "admin" ? "Administrador" : profile?.role === "webmaster" ? "Webmaster" : "Cliente"}
                                </div>
                                {profile?.specialty && (
                                    <div className="mt-2 block">
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full">
                                            <Briefcase className="h-2.5 w-2.5" /> {profile.specialty}
                                        </span>
                                    </div>
                                )}
                                <p className="text-xs text-slate-400 mt-4">
                                    Miembro desde {profile ? new Date(profile.created_at).toLocaleDateString("es-MX", { month: "long", year: "numeric" }) : ""}
                                </p>
                            </CardContent>
                        </Card>

                        {/* Navigation Tabs — vertical below avatar */}
                        <nav className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                            {TABS.filter(tab => tab.key !== "notifications" || isSmtpActive).map((tab, idx) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold transition-all text-left
                                            ${idx > 0 ? "border-t border-slate-50" : ""}
                                            ${isActive
                                                ? "bg-primary/5 text-primary border-l-[3px] border-l-primary"
                                                : "text-slate-500 hover:text-slate-700 hover:bg-slate-50 border-l-[3px] border-l-transparent"
                                            }`}
                                    >
                                        <Icon className="h-4 w-4 flex-shrink-0" />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </nav>
                    </div>

                    {/* ═══════ RIGHT COLUMN: Tab Content ═══════ */}
                    <div className="min-w-0">
                        {/* ── UNVERIFIED BANNER ── */}
                        {profile && !profile.is_verified && isSmtpActive && (
                            <Card className="mb-6 border-amber-200 bg-amber-50 shadow-md rounded-[2rem] overflow-hidden">
                                <CardContent className="p-6 flex flex-col sm:flex-row items-center gap-6">
                                    <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600 flex-shrink-0">
                                        <Mail className="w-8 h-8" />
                                    </div>
                                    <div className="flex-1 text-center sm:text-left">
                                        <h4 className="font-bold text-amber-900 text-lg">Tu cuenta aún no está verificada</h4>
                                        <p className="text-amber-700 text-sm mt-1">
                                            Por favor verifica tu correo para poder realizar compras y acceder a todas las funcionalidades.
                                        </p>
                                    </div>
                                    <Button
                                        onClick={() => router.push(`/verify-email?email=${encodeURIComponent(profile.email)}`)}
                                        className="bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl px-6"
                                    >
                                        Verificar Ahora
                                    </Button>
                                </CardContent>
                            </Card>
                        )}

                        {/* ── TAB: MI PERFIL ── */}
                        {activeTab === "profile" && profile && (
                            <Card className="border-slate-100 shadow-lg rounded-3xl">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-xl flex items-center gap-2">
                                        <User className="h-5 w-5 text-primary" /> Información Personal
                                    </CardTitle>
                                    <CardDescription>Tus datos básicos de contacto y seguridad</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-5">
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-1.5">
                                            <Label className="text-sm font-semibold text-slate-700">Correo Electrónico</Label>
                                            <Input
                                                value={tempEmail}
                                                onChange={e => setTempEmail(e.target.value)}
                                                disabled={profile.is_verified}
                                                className={`h-10 ${profile.is_verified ? "bg-slate-50 text-slate-400 cursor-not-allowed" : ""}`}
                                            />
                                            <p className="text-[10px] text-slate-400">
                                                {profile.is_verified ? "El correo verificado solo puede ser modificado por el administrador." : "Puedes modificar tu correo antes de verificarlo."}
                                            </p>
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-sm font-semibold text-slate-700">Nombre Completo *</Label>
                                            <Input value={fullName} onChange={e => setFullName(e.target.value)}
                                                placeholder="Tu nombre completo" className="h-10" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-sm font-semibold text-slate-700">Teléfono</Label>
                                            <Input value={phone} onChange={e => setPhone(e.target.value)}
                                                placeholder="+52 55 1234 5678" className="h-10" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-sm font-semibold text-slate-700">Género</Label>
                                            <select value={gender} onChange={e => setGender(e.target.value)}
                                                className="w-full h-10 rounded-md border border-slate-200 px-3 text-sm bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary">
                                                <option value="">Seleccionar...</option>
                                                <option value="Masculino">Masculino</option>
                                                <option value="Femenino">Femenino</option>
                                                <option value="Otro">Otro</option>
                                                <option value="Prefiero no decir">Prefiero no decir</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-sm font-semibold text-slate-700">Fecha de Nacimiento</Label>
                                            <Input type="date" value={birthdate} onChange={e => setBirthdate(e.target.value)} className="h-10" />
                                        </div>
                                    </div>

                                    {/* Password section */}
                                    <div className="border-t border-slate-100 pt-5 mt-2">
                                        <h4 className="font-bold text-sm text-slate-700 mb-3 flex items-center gap-2">
                                            <Eye className="h-4 w-4 text-primary" /> Cambiar Contraseña
                                        </h4>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div className="space-y-1.5">
                                                <Label className="text-sm text-slate-600">Contraseña Actual</Label>
                                                <div className="relative">
                                                    <Input type={showPass ? "text" : "password"} value={currentPassword}
                                                        onChange={e => setCurrentPassword(e.target.value)} className="h-10 pr-10" />
                                                    <button type="button" onClick={() => setShowPass(!showPass)}
                                                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">
                                                        {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label className="text-sm text-slate-600">Nueva Contraseña</Label>
                                                <Input type={showPass ? "text" : "password"} value={newPassword}
                                                    onChange={e => setNewPassword(e.target.value)} className="h-10"
                                                    placeholder="Mínimo 6 caracteres" />
                                            </div>
                                        </div>
                                    </div>

                                    <Button onClick={handleSavePersonal} disabled={saving}
                                        className="h-11 font-bold shadow-lg shadow-primary/20 mt-2">
                                        {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                        Guardar Datos Personales
                                    </Button>
                                </CardContent>
                            </Card>
                        )}

                        {/* ── TAB: DATOS PROFESIONALES ── */}
                        {activeTab === "professional" && profile && (
                            <Card className="border-slate-100 shadow-lg rounded-3xl">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-xl flex items-center gap-2">
                                        <Briefcase className="h-5 w-5 text-primary" /> Datos Profesionales
                                    </CardTitle>
                                    <CardDescription>Información de tu consultorio, clínica o empresa del sector salud</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-5">
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-1.5 sm:col-span-2">
                                            <Label className="text-sm font-semibold text-slate-700">Nombre del Consultorio / Clínica / Empresa</Label>
                                            <Input value={companyName} onChange={e => setCompanyName(e.target.value)}
                                                placeholder="Ej: Clínica Dental Biosani" className="h-10" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-sm font-semibold text-slate-700">Especialidad</Label>
                                            <select value={specialty} onChange={e => setSpecialty(e.target.value)}
                                                className="w-full h-10 rounded-md border border-slate-200 px-3 text-sm bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary">
                                                <option value="">Seleccionar especialidad...</option>
                                                {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-sm font-semibold text-slate-700">Cédula Profesional</Label>
                                            <Input value={professionalLicense} onChange={e => setProfessionalLicense(e.target.value)}
                                                placeholder="Número de cédula (DGP)" className="h-10" />
                                        </div>
                                    </div>

                                    {/* Info box */}
                                    <div className="bg-blue-50/80 rounded-xl p-4 text-sm text-blue-700 border border-blue-100">
                                        <p className="font-semibold mb-1">¿Por qué pedimos estos datos?</p>
                                        <p className="text-xs text-blue-600">
                                            Como proveedor de insumos médicos y dentales, necesitamos verificar tu perfil profesional
                                            para ofrecerte precios preferenciales, productos especializados y cumplir con las regulaciones
                                            del sector salud.
                                        </p>
                                    </div>

                                    <Button onClick={handleSaveProfessional} disabled={savingPro}
                                        className="h-11 font-bold shadow-lg shadow-primary/20">
                                        {savingPro ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                        Guardar Datos Profesionales
                                    </Button>
                                </CardContent>
                            </Card>
                        )}

                        {/* ── TAB: DATOS FISCALES ── */}
                        {activeTab === "fiscal" && profile && (
                            <Card className="border-slate-100 shadow-lg rounded-3xl">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-xl flex items-center gap-2">
                                        <Receipt className="h-5 w-5 text-primary" /> Datos de Facturación
                                    </CardTitle>
                                    <CardDescription>Información fiscal para generar tus facturas (CFDI)</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-5">
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-1.5">
                                            <Label className="text-sm font-semibold text-slate-700">RFC</Label>
                                            <Input value={rfc} onChange={e => setRfc(e.target.value.toUpperCase())}
                                                placeholder="XAXX010101000" className="h-10 uppercase font-mono tracking-wide" maxLength={13} />
                                            <p className="text-[10px] text-slate-400">Persona Física (13 caracteres) o Moral (12 caracteres)</p>
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-sm font-semibold text-slate-700">Régimen Fiscal</Label>
                                            <select value={fiscalRegime} onChange={e => setFiscalRegime(e.target.value)}
                                                className="w-full h-10 rounded-md border border-slate-200 px-3 text-sm bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary">
                                                <option value="">Seleccionar régimen...</option>
                                                {FISCAL_REGIMES.map(r => (
                                                    <option key={r.code} value={r.code}>{r.code} – {r.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-1.5 sm:col-span-2">
                                            <Label className="text-sm font-semibold text-slate-700">Email de Facturación</Label>
                                            <Input type="email" value={billingEmail} onChange={e => setBillingEmail(e.target.value)}
                                                placeholder="facturacion@empresa.com" className="h-10" />
                                            <p className="text-[10px] text-slate-400">Si es diferente al email de tu cuenta, ingresa aquí el correo donde recibirás tus facturas</p>
                                        </div>
                                    </div>

                                    {/* Info box */}
                                    <div className="bg-amber-50/80 rounded-xl p-4 text-sm text-amber-700 border border-amber-100">
                                        <p className="font-semibold mb-1">📋 Información importante</p>
                                        <p className="text-xs text-amber-600">
                                            Tus datos fiscales se usarán para generar el CFDI de cada compra.
                                            Asegúrate de que el RFC y el régimen fiscal coincidan con tu Constancia de Situación Fiscal.
                                        </p>
                                    </div>

                                    <Button onClick={handleSaveFiscal} disabled={savingFiscal}
                                        className="h-11 font-bold shadow-lg shadow-primary/20">
                                        {savingFiscal ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                        Guardar Datos Fiscales
                                    </Button>
                                </CardContent>
                            </Card>
                        )}

                        {/* ── TAB: MIS PEDIDOS ── */}
                        {activeTab === "orders" && (
                            <div className="space-y-4">
                                {orders.length === 0 ? (
                                    <Card className="rounded-3xl shadow-lg border-slate-100">
                                        <CardContent className="py-16 text-center">
                                            <ShoppingBag className="h-16 w-16 text-slate-200 mx-auto mb-4" />
                                            <h3 className="text-xl font-bold text-slate-700">Aún no tienes pedidos</h3>
                                            <p className="text-slate-400 mt-2">Cuando hagas tu primera compra, aparecerá aquí</p>
                                            <Button className="mt-6" onClick={() => router.push("/shop")}>Ir a la Tienda</Button>
                                        </CardContent>
                                    </Card>
                                ) : (
                                    orders.map(order => (
                                        <Card key={order.id} className="rounded-2xl shadow-md border-slate-100 overflow-hidden transition-all hover:shadow-lg">
                                            <div onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)} className="w-full text-left cursor-pointer">
                                                <CardContent className="py-4 px-5">
                                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                                                                <Package className="h-5 w-5 text-primary" />
                                                            </div>
                                                            <div>
                                                                <span className="font-bold text-slate-900">Pedido #{order.id}</span>
                                                                <p className="text-xs text-slate-400">
                                                                    {new Date(order.created_at).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" })}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            {paymentBadge(order.payment_status)}
                                                            {shippingBadge(order.shipping_status)}
                                                            
                                                            {order.payment_status === 'pending' && order.sale_type === 'online' && (
                                                                <Button 
                                                                    size="sm" 
                                                                    className="h-8 text-xs font-bold bg-primary hover:bg-primary/90 text-white rounded-lg"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation(); // Evitar expandir la tarjeta
                                                                        handleRetryPayment(order.id);
                                                                    }}
                                                                >
                                                                    Pagar
                                                                </Button>
                                                            )}

                                                            <span className="font-bold text-slate-800 ml-2">
                                                                ${order.total_amount.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                                                            </span>
                                                            {expandedOrder === order.id ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </div>
                                            {expandedOrder === order.id && (
                                                <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-4">
                                                    <h4 className="text-sm font-bold text-slate-700 mb-3">Productos del pedido</h4>
                                                    <div className="space-y-2">
                                                        {order.sale_details?.map((item: any) => (
                                                            <div key={item.id} className="flex items-center gap-3 bg-white rounded-xl p-3 border border-slate-100">
                                                                <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                                                                    <SmartProductImage imageUrl={item.products?.image_url} alt={item.products?.name || ""} className="w-full h-full object-cover" />
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="font-semibold text-sm text-slate-800 truncate">{item.products?.name}</p>
                                                                    <p className="text-xs text-slate-400">Cant: {item.quantity} × ${item.unit_price.toLocaleString("es-MX")}</p>
                                                                </div>
                                                                <div className="flex flex-col items-end gap-2">
                                                                    <span className="font-bold text-sm text-slate-700">
                                                                        ${item.subtotal.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                                                                    </span>
                                                                    {order.shipping_status === 'delivered' && enableReviews && (
                                                                        <CreateReviewDialog 
                                                                            productId={item.product_id}
                                                                            saleId={order.id}
                                                                            productName={item.products?.name || "Producto"}
                                                                        />
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                    {(order.shipping_address || order.shipping_status === 'pickup') && (
                                                        <div className="mt-4 p-3 bg-white rounded-xl border border-slate-100">
                                                            <p className="text-xs font-bold text-slate-500 uppercase mb-1">Dirección de entrega</p>
                                                            <p className="text-sm text-slate-700">
                                                                {order.shipping_status === 'pickup' ? "Recoger en sucursal física." : order.shipping_address}
                                                            </p>
                                                            {order.tracking_company && order.tracking_number && (
                                                                <div className="mt-2 pt-2 border-t border-slate-100">
                                                                    <p className="text-xs text-slate-500">Paquetería y número de guía:</p>
                                                                    <div className="flex items-center gap-2 mt-1">
                                                                        <Truck className="h-4 w-4 text-primary" />
                                                                        <span className="font-semibold text-sm text-slate-700">{order.tracking_company}:</span>
                                                                        <span className="font-mono text-sm bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200">{order.tracking_number}</span>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                    <div className="mt-4 flex justify-end gap-6 text-sm">
                                                        {order.shipping_cost > 0 && (
                                                            <div className="text-slate-500">Envío: <span className="font-bold">${order.shipping_cost.toLocaleString("es-MX")}</span></div>
                                                        )}
                                                        <div className="text-slate-900 font-bold text-lg">
                                                            Total: ${order.total_amount.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </Card>
                                    ))
                                )}
                            </div>
                        )}

                        {/* ── TAB: DIRECCIONES ── */}
                        {activeTab === "addresses" && (
                            <div className="space-y-6">
                                {!showAddressForm && (
                                    <Button onClick={() => {
                                        resetAddressForm();
                                        setAddressForm(f => ({ ...f, full_name: profile?.full_name || "", phone: profile?.phone || "" }));
                                        setShowAddressForm(true);
                                    }} className="shadow-lg shadow-primary/20">
                                        <Plus className="mr-2 h-4 w-4" /> Agregar Dirección
                                    </Button>
                                )}

                                {showAddressForm && (
                                    <Card className="rounded-3xl shadow-lg border-primary/20 border-2 animate-in slide-in-from-top-4 duration-300">
                                        <CardHeader>
                                            <CardTitle className="text-lg">{editingAddress ? "Editar Dirección" : "Nueva Dirección"}</CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                                <div className="space-y-1.5">
                                                    <Label className="text-sm font-semibold text-slate-700">Etiqueta</Label>
                                                    <div className="flex gap-2">
                                                        {[{ val: "Casa", icon: Home }, { val: "Oficina", icon: Building2 }, { val: "Consultorio", icon: MapPin }].map(opt => (
                                                            <button key={opt.val} type="button"
                                                                onClick={() => setAddressForm(f => ({ ...f, name: opt.val }))}
                                                                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border transition-all ${addressForm.name === opt.val
                                                                    ? "border-primary bg-primary/10 text-primary"
                                                                    : "border-slate-200 text-slate-500 hover:border-primary/40"
                                                                    }`}>
                                                                <opt.icon className="h-3.5 w-3.5" /> {opt.val}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label className="text-sm font-semibold text-slate-700">Nombre del Receptor</Label>
                                                    <Input value={addressForm.full_name}
                                                        onChange={e => setAddressForm(f => ({ ...f, full_name: e.target.value }))}
                                                        placeholder="Quien recibe" className="h-10" />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label className="text-sm font-semibold text-slate-700">Teléfono</Label>
                                                    <Input value={addressForm.phone}
                                                        onChange={e => setAddressForm(f => ({ ...f, phone: e.target.value }))}
                                                        placeholder="+52 55 1234 5678" className="h-10" />
                                                </div>
                                                <div className="space-y-1.5 sm:col-span-2">
                                                    <Label className="text-sm font-semibold text-slate-700">Calle</Label>
                                                    <Input value={addressForm.address}
                                                        onChange={e => setAddressForm(f => ({ ...f, address: e.target.value }))}
                                                        placeholder="Av. Reforma" className="h-10" />
                                                </div>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="space-y-1.5">
                                                        <Label className="text-sm font-semibold text-slate-700">No. Ext</Label>
                                                        <Input value={addressForm.ext_number}
                                                            onChange={e => setAddressForm(f => ({ ...f, ext_number: e.target.value }))}
                                                            placeholder="123" className="h-10" />
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <Label className="text-sm font-semibold text-slate-700">No. Int</Label>
                                                        <Input value={addressForm.int_number}
                                                            onChange={e => setAddressForm(f => ({ ...f, int_number: e.target.value }))}
                                                            placeholder="4B" className="h-10" />
                                                    </div>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label className="text-sm font-semibold text-slate-700">Colonia</Label>
                                                    <Input value={addressForm.neighborhood}
                                                        onChange={e => setAddressForm(f => ({ ...f, neighborhood: e.target.value }))}
                                                        placeholder="Centro" className="h-10" />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label className="text-sm font-semibold text-slate-700">Ciudad / Municipio</Label>
                                                    <Input value={addressForm.city}
                                                        onChange={e => setAddressForm(f => ({ ...f, city: e.target.value }))}
                                                        placeholder="Guadalajara" className="h-10" />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label className="text-sm font-semibold text-slate-700">Estado</Label>
                                                    <select value={addressForm.state}
                                                        onChange={e => setAddressForm(f => ({ ...f, state: e.target.value }))}
                                                        className="w-full h-10 rounded-md border border-slate-200 px-3 text-sm bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary">
                                                        <option value="">Seleccionar...</option>
                                                        {STATES_MX.map(s => <option key={s} value={s}>{s}</option>)}
                                                    </select>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label className="text-sm font-semibold text-slate-700">Código Postal</Label>
                                                    <Input value={addressForm.zip}
                                                        onChange={e => setAddressForm(f => ({ ...f, zip: e.target.value }))}
                                                        placeholder="44100" className="h-10" maxLength={5} />
                                                </div>
                                                <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
                                                    <Label className="text-sm font-semibold text-slate-700">Referencias (opcional)</Label>
                                                    <Input value={addressForm.references}
                                                        onChange={e => setAddressForm(f => ({ ...f, references: e.target.value }))}
                                                        placeholder="Junto a la farmacia, portón negro..." className="h-10" />
                                                </div>
                                            </div>
                                            <label className="flex items-center gap-2 cursor-pointer select-none mt-2">
                                                <input type="checkbox" checked={addressForm.is_default}
                                                    onChange={e => setAddressForm(f => ({ ...f, is_default: e.target.checked }))}
                                                    className="rounded border-slate-300 text-primary focus:ring-primary/30" />
                                                <span className="text-sm text-slate-700 font-medium">Marcar como dirección principal</span>
                                            </label>
                                            <div className="flex gap-3 pt-2">
                                                <Button onClick={handleSaveAddress} disabled={saving}>
                                                    {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                                    {editingAddress ? "Actualizar" : "Guardar"}
                                                </Button>
                                                <Button variant="outline" onClick={resetAddressForm}>Cancelar</Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}

                                {addresses.length === 0 && !showAddressForm ? (
                                    <Card className="rounded-3xl shadow-lg border-slate-100">
                                        <CardContent className="py-16 text-center">
                                            <MapPin className="h-16 w-16 text-slate-200 mx-auto mb-4" />
                                            <h3 className="text-xl font-bold text-slate-700">Sin direcciones guardadas</h3>
                                            <p className="text-slate-400 mt-2">Agrega una dirección para recibir tus pedidos</p>
                                        </CardContent>
                                    </Card>
                                ) : (
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        {addresses.map(addr => (
                                            <Card key={addr.id} className={`rounded-2xl shadow-md transition-all hover:shadow-lg ${addr.is_default ? "border-primary/40 ring-2 ring-primary/10" : "border-slate-100"}`}>
                                                <CardContent className="pt-5 pb-4">
                                                    <div className="flex items-start justify-between mb-3">
                                                        <div className="flex items-center gap-2">
                                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${addr.name === "Oficina" ? "bg-blue-100 text-blue-600"
                                                                : addr.name === "Consultorio" ? "bg-purple-100 text-purple-600" : "bg-emerald-100 text-emerald-600"}`}>
                                                                {addr.name === "Oficina" ? <Building2 className="h-4 w-4" />
                                                                    : addr.name === "Consultorio" ? <MapPin className="h-4 w-4" /> : <Home className="h-4 w-4" />}
                                                            </div>
                                                            <div>
                                                                <span className="font-bold text-sm text-slate-800">{addr.name}</span>
                                                                {addr.is_default && (
                                                                    <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 bg-primary/10 text-primary text-[10px] font-bold rounded-full">
                                                                        <Star className="h-2.5 w-2.5" /> Principal
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="flex gap-1">
                                                            {!addr.is_default && (
                                                                <button onClick={() => handleSetDefault(addr.id)}
                                                                    className="p-1.5 text-slate-400 hover:text-amber-500 transition" title="Hacer principal">
                                                                    <Star className="h-4 w-4" />
                                                                </button>
                                                            )}
                                                            <button onClick={() => startEditAddress(addr)}
                                                                className="p-1.5 text-slate-400 hover:text-primary transition" title="Editar">
                                                                <Pencil className="h-4 w-4" />
                                                            </button>
                                                            <button onClick={() => handleDeleteAddress(addr.id)}
                                                                className="p-1.5 text-slate-400 hover:text-red-500 transition" title="Eliminar">
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <div className="text-sm text-slate-600 space-y-0.5">
                                                        <p className="font-medium text-slate-800">{addr.full_name}</p>
                                                        <p>{addr.address} {addr.ext_number}{addr.int_number ? `, Int. ${addr.int_number}` : ""}</p>
                                                        <p>Col. {addr.neighborhood}, C.P. {addr.zip}</p>
                                                        <p>{addr.city}, {addr.state}</p>
                                                        {addr.phone && <p className="text-slate-400 text-xs mt-1">📞 {addr.phone}</p>}
                                                        {addr.references && <p className="text-slate-400 text-xs italic">📍 {addr.references}</p>}
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ── TAB: NOTIFICACIONES ── */}
                        {activeTab === "notifications" && isSmtpActive && (
                            <div className="space-y-4">
                                {notifications.length === 0 ? (
                                    <Card className="rounded-3xl shadow-lg border-slate-100">
                                        <CardContent className="py-16 text-center">
                                            <Bell className="h-16 w-16 text-slate-200 mx-auto mb-4" />
                                            <h3 className="text-xl font-bold text-slate-700">Sin notificaciones</h3>
                                            <p className="text-slate-400 mt-2">No tienes notificaciones recientes.</p>
                                        </CardContent>
                                    </Card>
                                ) : (
                                    <div className="grid gap-4">
                                        {notifications.map(notif => (
                                            <Card key={notif.id} className={`rounded-2xl shadow-sm border-slate-100 overflow-hidden transition-all ${!notif.is_read ? 'bg-blue-50/30 border-blue-100' : 'bg-white'}`}>
                                                <CardContent className="p-4 sm:p-5 flex gap-4">
                                                    <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center ${notif.type === 'success' ? 'bg-emerald-100 text-emerald-600' :
                                                        notif.type === 'warning' ? 'bg-amber-100 text-amber-600' :
                                                            notif.type === 'error' ? 'bg-red-100 text-red-600' :
                                                                'bg-blue-100 text-blue-600'
                                                        }`}>
                                                        <Bell className="h-5 w-5" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex justify-between items-start gap-2 mb-1">
                                                            <h4 className={`text-base font-bold ${!notif.is_read ? 'text-slate-900' : 'text-slate-700'}`}>{notif.title}</h4>
                                                            <span className="text-xs font-semibold text-slate-400 flex-shrink-0">
                                                                {new Date(notif.created_at).toLocaleString("es-MX", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                                                            </span>
                                                        </div>
                                                        <p className="text-sm text-slate-600">{notif.message}</p>
                                                        {notif.link && (
                                                            <Button asChild variant="link" className="px-0 h-auto mt-2 text-primary">
                                                                <a href={notif.link}>Revisar ahora &rarr;</a>
                                                            </Button>
                                                        )}
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div >
    );
}

export default function ProfilePage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
            <ProfileContent />
        </Suspense>
    );
}
