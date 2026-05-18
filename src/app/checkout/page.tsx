"use client";

import { useCart } from "@/context/cart-context";
import { useAuthStore } from "@/store/auth-store";
import { useConfigStore } from "@/store/config-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShoppingBag, CreditCard, Truck, Loader2, ShieldCheck, Building2, Tag, X } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { TiendaModal } from "@/components/checkout/tienda-modal";
import { SmartProductImage } from "@/components/ui/image-uploader";
import Script from "next/script";

const STATES = [
    { value: "", label: "Selecciona un estado" },
    { value: "aguascalientes", label: "Aguascalientes" },
    { value: "baja_california", label: "Baja California" },
    { value: "baja_california_sur", label: "Baja California Sur" },
    { value: "campeche", label: "Campeche" },
    { value: "chiapas", label: "Chiapas" },
    { value: "chihuahua", label: "Chihuahua" },
    { value: "coahuila", label: "Coahuila" },
    { value: "colima", label: "Colima" },
    { value: "ciudad_de_mexico", label: "Ciudad de México" },
    { value: "durango", label: "Durango" },
    { value: "estado_de_mexico", label: "Estado de México" },
    { value: "guanajuato", label: "Guanajuato" },
    { value: "guerrero", label: "Guerrero" },
    { value: "hidalgo", label: "Hidalgo" },
    { value: "jalisco", label: "Jalisco" },
    { value: "michoacan", label: "Michoacán" },
    { value: "morelos", label: "Morelos" },
    { value: "nayarit", label: "Nayarit" },
    { value: "nuevo_leon", label: "Nuevo León" },
    { value: "oaxaca", label: "Oaxaca" },
    { value: "puebla", label: "Puebla" },
    { value: "queretaro", label: "Querétaro" },
    { value: "quintana_roo", label: "Quintana Roo" },
    { value: "san_luis_potosi", label: "San Luis Potosí" },
    { value: "sinaloa", label: "Sinaloa" },
    { value: "sonora", label: "Sonora" },
    { value: "tabasco", label: "Tabasco" },
    { value: "tamaulipas", label: "Tamaulipas" },
    { value: "tlaxcala", label: "Tlaxcala" },
    { value: "veracruz", label: "Veracruz" },
    { value: "yucatan", label: "Yucatán" },
    { value: "zacatecas", label: "Zacatecas" }
];

export default function CheckoutPage() {
    const { items, cartTotal: total, cartSubtotal, cartDiscounts, clearCart, applyCoupon, removeCoupon, coupon } = useCart();
    const { token, user, isSmtpActive } = useAuthStore();
    const { enableCoupons, taxRate } = useConfigStore();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [isClient, setIsClient] = useState(false);

    // Coupons
    const [couponCode, setCouponCode] = useState('');
    const [validatingCoupon, setValidatingCoupon] = useState(false);

    useEffect(() => {
        setIsClient(true);
        // Safety: Si MP nos devuelve aquí con payment_id, redirigir a success
        const queryParams = new URLSearchParams(window.location.search);
        const pid = queryParams.get("payment_id") || queryParams.get("collection_id");
        if (pid) {
            window.location.href = `/checkout/success?${queryParams.toString()}`;
        }
    }, []);

    // Nueva Regla: No se puede entrar al checkout sin items
    useEffect(() => {
        if (!isClient) return;

        // Esperamos un momento corto (500ms) para dar tiempo al Context de cargar del localStorage
        const timer = setTimeout(() => {
            if (items.length === 0 && !loading) {
                router.push("/");
                toast.info("Agrega artículos a tu carrito para finalizar la compra");
            }
        }, 800);

        return () => clearTimeout(timer);
    }, [items, router, loading, isClient]);

    const [addresses, setAddresses] = useState<any[]>([]);
    const [selectedAddressId, setSelectedAddressId] = useState<string>("new");
    const [notes, setNotes] = useState("");
    const [isTiendaModalOpen, setIsTiendaModalOpen] = useState(false);
    const [shippingCost, setShippingCost] = useState(0);
    const [shippingReason, setShippingReason] = useState("");
    const [saveNewAddress, setSaveNewAddress] = useState(false);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    const [paymentConfig, setPaymentConfig] = useState<{
        mercadopago: { is_active: boolean; public_key: string | null; is_sandbox: boolean };
        tienda: { is_active: boolean };
    } | null>(null);

    const [shippingData, setShippingData] = useState({
        label: "Casa",
        full_name: "",
        street: "",
        ext_number: "",
        int_number: "",
        neighborhood: "",
        city: "",
        state: "",
        zip_code: "",
        phone: "",
    });

    // Cargar configuración de pagos
    useEffect(() => {
        const fetchConfig = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/sales/config`);
                if (res.ok) {
                    const data = await res.json();
                    setPaymentConfig(data);
                }
            } catch (err) {
                console.error("Error cargando métodos de pago:", err);
            }
        };
        fetchConfig();
    }, []);

    useEffect(() => {
        if (token) {
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/profile/addresses`, {
                headers: { "Authorization": `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => {
                    setAddresses(data);
                    if (data.length > 0) {
                        const defaultAddr = data.find((a: any) => a.is_default) || data[0];
                        setSelectedAddressId(defaultAddr.id.toString());
                    }
                })
                .catch(() => console.error("Error cargando direcciones"));
        }
    }, [token]);

    // Calcular envío cada que cambie la dirección o el total
    useEffect(() => {
        const fetchQuote = async () => {
            let zipCode = "";

            if (selectedAddressId === "new") {
                zipCode = shippingData.zip_code;
            } else {
                const addr = addresses.find(a => a.id.toString() === selectedAddressId);
                if (addr) {
                    zipCode = addr.zip;
                }
            }

            if (zipCode && zipCode.length >= 5 && cartSubtotal > 0) {
                try {
                    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/shipping/quote`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            subtotal: cartSubtotal,
                            zip: zipCode,
                            zip_code: zipCode
                        })
                    });
                    const data = await res.json();
                    setShippingCost(data.shipping_cost);
                    setShippingReason(data.reason);
                } catch (error) {
                    console.error("Error cotizando envío:", error);
                }
            }
        };

        fetchQuote();
    }, [selectedAddressId, shippingData.zip_code, cartSubtotal, addresses]);

    const validateCoupon = async () => {
        if (!couponCode) return;
        setValidatingCoupon(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/coupons/validate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: couponCode, cart_total: cartSubtotal })
            });
            if (res.ok) {
                const data = await res.json();
                applyCoupon(data);
                toast.success(`Cupón aplicado: ${data.code}`);
                setCouponCode('');
            } else {
                const error = await res.json();
                toast.error(error.detail || "Error al validar cupón");
            }
        } catch (e) {
            toast.error("Error de conexión al validar cupón");
        } finally {
            setValidatingCoupon(false);
        }
    };

    const handleCheckout = async (paymentMethod: "MercadoPago" | "Tienda" = "MercadoPago", pickupInStore: boolean = false) => {
        if (loading) return; // Protección extra
        setLoading(true);

        if (!token) {
            toast.error("Debes iniciar sesión para comprar");
            router.push("/login?redirect=/checkout");
            setLoading(false);
            return;
        }

        if (user && !user.is_verified && isSmtpActive) {
            toast.error("Debes verificar tu correo antes de realizar una compra", {
                description: "Revisa tu bandeja de entrada o verifica desde tu perfil."
            });
            router.push(`/verify-email?email=${encodeURIComponent(user.email)}`);
            setLoading(false);
            return;
        }

        if (items.length === 0) {
            toast.error("Tu carrito está vacío");
            setLoading(false);
            return;
        }

        let finalShippingDetails: string | null = "";

        if (!pickupInStore) {
            if (selectedAddressId === "new") {
                const errors: Record<string, string> = {};
                if (!shippingData.full_name?.trim()) errors.full_name = "El nombre de quien recibe es obligatorio";
                if (!shippingData.street?.trim()) errors.street = "La calle es obligatoria";
                if (!shippingData.ext_number?.trim()) errors.ext_number = "El número exterior es obligatorio";
                if (!shippingData.neighborhood?.trim()) errors.neighborhood = "La colonia es obligatoria";
                if (!shippingData.city?.trim()) errors.city = "La ciudad/municipio es obligatoria";
                if (!shippingData.state?.trim()) errors.state = "El estado es obligatorio";

                const zipTrim = shippingData.zip_code?.trim() || "";
                if (!zipTrim) {
                    errors.zip_code = "El código postal es obligatorio";
                } else if (!/^\d{5}$/.test(zipTrim)) {
                    errors.zip_code = "El código postal debe tener 5 dígitos numéricos";
                }

                const phoneTrim = shippingData.phone?.trim() || "";
                if (!phoneTrim) {
                    errors.phone = "El teléfono es obligatorio";
                } else if (!/^\d{10}$/.test(phoneTrim.replace(/\s+/g, ""))) {
                    errors.phone = "El teléfono debe tener 10 dígitos numéricos";
                }

                setFormErrors(errors);

                if (Object.keys(errors).length > 0) {
                    toast.error("Por favor completa los campos obligatorios indicados en el formulario");
                    setLoading(false);
                    
                    const firstErrorField = Object.keys(errors)[0];
                    const inputElement = document.getElementById(firstErrorField) || document.getElementsByName(firstErrorField)[0];
                    if (inputElement) {
                        inputElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        setTimeout(() => {
                            (inputElement as HTMLElement).focus();
                        }, 300);
                    }
                    return;
                }
                if (saveNewAddress) {
                    setLoading(true);
                    try {
                        // Guardar como nueva dirección real al backend
                        const addrData = {
                            label: shippingData.label || "Casa",
                            full_name: shippingData.full_name,
                            street: shippingData.street,
                            ext_number: shippingData.ext_number,
                            int_number: shippingData.int_number || null,
                            neighborhood: shippingData.neighborhood,
                            city: shippingData.city,
                            state: shippingData.state,
                            zip_code: shippingData.zip_code,
                            phone: shippingData.phone,
                            country: "México"
                        };
                        const newAddrRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/profile/addresses`, {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            },
                            body: JSON.stringify(addrData)
                        });
                        if (!newAddrRes.ok) throw new Error("No se pudo guardar la dirección");
                        const newAddr = await newAddrRes.json();

                        const formatAddr = (a: any) => `${a.full_name} - ${a.address} #${a.ext_number}${a.int_number ? ' Int.' + a.int_number : ''}, Col. ${a.neighborhood}, ${a.city}, ${a.state} CP: ${a.zip}. Tel: ${a.phone}`;
                        finalShippingDetails = formatAddr(newAddr);
                    } catch (error) {
                        toast.error("Error al registrar la dirección");
                        setLoading(false);
                        return;
                    }
                } else {
                    const formatAddr = (a: any) => `${a.full_name} - ${a.street} #${a.ext_number}${a.int_number ? ' Int.' + a.int_number : ''}, Col. ${a.neighborhood}, ${a.city}, ${a.state} CP: ${a.zip_code}. Tel: ${a.phone}`;
                    finalShippingDetails = formatAddr(shippingData);
                }
            } else {
                const addr = addresses.find(a => a.id.toString() === selectedAddressId);
                if (!addr) {
                    toast.error("Dirección seleccionada inválida");
                    setLoading(false);
                    return;
                }
                const formatAddr = (a: any) => `${a.full_name} - ${a.address} #${a.ext_number}${a.int_number ? ' Int.' + a.int_number : ''}, Col. ${a.neighborhood}, ${a.city}, ${a.state} CP: ${a.zip}. Tel: ${a.phone}`;
                finalShippingDetails = formatAddr(addr);
            }
        } else {
            finalShippingDetails = null;
        }

        try {
            const selectedAddr = selectedAddressId === "new" ? shippingData : addresses.find(a => a.id.toString() === selectedAddressId);
            
            const sale_data = {
                items: items.map(item => {
                    const basePrice = item.is_offer && item.offer_price ? item.offer_price : item.price;
                    const taxMultiplier = 1 + (taxRate / 100);
                    const finalPrice = item.has_iva ? basePrice * taxMultiplier : basePrice;
                    return {
                        product_id: item.id,
                        quantity: item.quantity,
                        unit_price: finalPrice
                    }
                }),
                shipping_address: finalShippingDetails,
                shipping_city: selectedAddr?.city || "",
                shipping_state: selectedAddr?.state || "",
                shipping_neighborhood: selectedAddr?.neighborhood || "",
                shipping_zip: selectedAddr?.zip || selectedAddr?.zip_code || "",
                notes: notes,
                payment_method: paymentMethod,
                shipping_status: pickupInStore ? "pickup" : "pending"
            };

            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/sales/online/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(sale_data)
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || "Error en el servidor");
            }

            const data = await res.json();

            // Redirigir a Mercado Pago usando el modo de REDIRECCIÓN DIRECTA (Checkout Pro)
            if (data.init_point) {
                toast.success("Redirigiendo a pasarela de pago segura de Mercado Pago...");
                
                // Ya no vaciamos el carrito aquí para permitir que si el pago falla o se cancela,
                // el usuario aún tenga sus productos en el carrito.
                // Se vaciará en la página de éxito si el estado es aprobado, pendiente o en proceso.
                
                // Opción A: Abrir en la misma pestaña (Recomendado para evitar bloqueadores de popups)
                window.location.href = data.init_point;
            } else {
                toast.success("Pedido creado correctamente");
                localStorage.setItem('biosani_cart', '[]');
                clearCart();
                // Redirigir a la página de éxito también para pagos en tienda
                router.push(`/checkout/success?sale_id=${data.sale_id || data.id}&status=pending&payment_method=tienda&external_reference=${data.sale_id || data.id}`);
            }
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Script
                src="https://sdk.mercadopago.com/js/v2"
                strategy="afterInteractive"
            />
            {/* Split layout: left form, right summary sticky */}
            <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
                
                {/* Left Column - Forms */}
                <div className="flex-1 bg-white pt-8 pb-24 px-4 sm:px-6 lg:px-16 xl:px-24">
                    <div className="max-w-2xl ml-auto">
                        <div className="mb-10 flex items-center justify-between border-b border-slate-100 pb-6">
                            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
                                <ShoppingBag className="h-8 w-8 text-primary" />
                                Finalizar Compra
                            </h1>
                        </div>

                        {/* Customer Info (Account) - Premium subtle display */}
                        <div className="mb-10">
                            <h2 className="text-lg font-bold text-slate-900 mb-4">Información de Contacto</h2>
                            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-800">{user?.full_name || "Cliente"}</p>
                                    <p className="text-sm text-slate-500">{user?.email || "Correo"}</p>
                                </div>
                            </div>
                        </div>

                        {/* Shipping Form - Redesigned */}
                        <div className="space-y-6">
                            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                <Truck className="h-5 w-5 text-primary" />
                                Dirección de Envío
                            </h2>
                            {addresses.length > 0 && (
                                <div className="space-y-3">
                                    <Label className="text-sm font-medium text-slate-600">Mis direcciones guardadas</Label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {addresses.map(addr => (
                                            <div
                                                key={addr.id}
                                                onClick={() => setSelectedAddressId(addr.id.toString())}
                                                className={`p-4 border rounded-2xl cursor-pointer transition-all ${selectedAddressId === addr.id.toString() ? 'border-primary bg-primary/5 ring-2 ring-primary/20' : 'hover:border-slate-300'}`}
                                            >
                                                <div className="flex justify-between items-center mb-1">
                                                    <h4 className="font-bold text-slate-800 text-sm">{addr.full_name}</h4>
                                                    {addr.is_default && <span className="text-[9px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Predetermada</span>}
                                                </div>
                                                <p className="text-xs text-slate-500 line-clamp-1">{addr.address || addr.street} #{addr.ext_number}</p>
                                                <p className="text-xs text-slate-400 capitalize">{addr.neighborhood}, {addr.city}</p>
                                            </div>
                                        ))}
                                        <div
                                            onClick={() => setSelectedAddressId("new")}
                                            className={`p-4 border rounded-2xl cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${selectedAddressId === "new" ? 'border-primary bg-primary/5 ring-2 ring-primary/20' : 'hover:border-slate-300 border-dashed text-slate-500 bg-slate-50/50'}`}
                                        >
                                            <div className="h-8 w-8 rounded-full bg-white shadow-sm flex items-center justify-center border border-slate-200">
                                                <span className="text-lg font-medium text-slate-400">+</span>
                                            </div>
                                            <span className="text-xs font-medium">Nueva dirección</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {(selectedAddressId === "new" || addresses.length === 0) && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-5 pt-4">
                                    <div className="space-y-1.5 sm:col-span-2">
                                        <Label className={`text-xs uppercase tracking-wider font-semibold transition-colors ${formErrors.full_name ? 'text-red-500' : 'text-slate-500'}`}>Nombre Completo de quien recibe *</Label>
                                        <Input
                                            id="full_name"
                                            className={`h-12 bg-slate-50 rounded-xl transition-all focus-visible:ring-primary/20 ${formErrors.full_name ? 'border-red-500 ring-2 ring-red-100 bg-red-50/10' : 'border-slate-200'}`}
                                            placeholder="Juan Pérez"
                                            value={shippingData.full_name}
                                            onChange={e => {
                                                setShippingData({ ...shippingData, full_name: e.target.value });
                                                if (formErrors.full_name) setFormErrors({ ...formErrors, full_name: "" });
                                            }}
                                        />
                                        {formErrors.full_name && <span className="text-[11px] text-red-500 font-medium block animate-fade-in">{formErrors.full_name}</span>}
                                    </div>
                                    <div className="space-y-1.5 sm:col-span-2">
                                        <Label className={`text-xs uppercase tracking-wider font-semibold transition-colors ${formErrors.street ? 'text-red-500' : 'text-slate-500'}`}>Calle *</Label>
                                        <Input
                                            id="street"
                                            className={`h-12 bg-slate-50 rounded-xl transition-all focus-visible:ring-primary/20 ${formErrors.street ? 'border-red-500 ring-2 ring-red-100 bg-red-50/10' : 'border-slate-200'}`}
                                            placeholder="Av. Juárez"
                                            value={shippingData.street}
                                            onChange={e => {
                                                setShippingData({ ...shippingData, street: e.target.value });
                                                if (formErrors.street) setFormErrors({ ...formErrors, street: "" });
                                            }}
                                        />
                                        {formErrors.street && <span className="text-[11px] text-red-500 font-medium block animate-fade-in">{formErrors.street}</span>}
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className={`text-xs uppercase tracking-wider font-semibold transition-colors ${formErrors.ext_number ? 'text-red-500' : 'text-slate-500'}`}>Núm. Ext *</Label>
                                        <Input
                                            id="ext_number"
                                            className={`h-12 bg-slate-50 rounded-xl transition-all focus-visible:ring-primary/20 ${formErrors.ext_number ? 'border-red-500 ring-2 ring-red-100 bg-red-50/10' : 'border-slate-200'}`}
                                            placeholder="123"
                                            value={shippingData.ext_number}
                                            onChange={e => {
                                                setShippingData({ ...shippingData, ext_number: e.target.value });
                                                if (formErrors.ext_number) setFormErrors({ ...formErrors, ext_number: "" });
                                            }}
                                        />
                                        {formErrors.ext_number && <span className="text-[11px] text-red-500 font-medium block animate-fade-in">{formErrors.ext_number}</span>}
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Núm. Int (Opcional)</Label>
                                        <Input
                                            id="int_number"
                                            className="h-12 bg-slate-50 border-slate-200 rounded-xl focus-visible:ring-primary/20"
                                            placeholder="4B"
                                            value={shippingData.int_number}
                                            onChange={e => setShippingData({ ...shippingData, int_number: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1.5 sm:col-span-2">
                                        <Label className={`text-xs uppercase tracking-wider font-semibold transition-colors ${formErrors.neighborhood ? 'text-red-500' : 'text-slate-500'}`}>Colonia / Barrio *</Label>
                                        <Input
                                            id="neighborhood"
                                            className={`h-12 bg-slate-50 rounded-xl transition-all focus-visible:ring-primary/20 ${formErrors.neighborhood ? 'border-red-500 ring-2 ring-red-100 bg-red-50/10' : 'border-slate-200'}`}
                                            placeholder="Centro"
                                            value={shippingData.neighborhood}
                                            onChange={e => {
                                                setShippingData({ ...shippingData, neighborhood: e.target.value });
                                                if (formErrors.neighborhood) setFormErrors({ ...formErrors, neighborhood: "" });
                                            }}
                                        />
                                        {formErrors.neighborhood && <span className="text-[11px] text-red-500 font-medium block animate-fade-in">{formErrors.neighborhood}</span>}
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className={`text-xs uppercase tracking-wider font-semibold transition-colors ${formErrors.zip_code ? 'text-red-500' : 'text-slate-500'}`}>Código Postal *</Label>
                                        <Input
                                            id="zip_code"
                                            className={`h-12 bg-slate-50 rounded-xl transition-all focus-visible:ring-primary/20 font-mono text-sm ${formErrors.zip_code ? 'border-red-500 ring-2 ring-red-100 bg-red-50/10' : 'border-slate-200'}`}
                                            placeholder="12345"
                                            value={shippingData.zip_code}
                                            onChange={e => {
                                                setShippingData({ ...shippingData, zip_code: e.target.value });
                                                if (formErrors.zip_code) setFormErrors({ ...formErrors, zip_code: "" });
                                            }}
                                        />
                                        {formErrors.zip_code && <span className="text-[11px] text-red-500 font-medium block animate-fade-in">{formErrors.zip_code}</span>}
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className={`text-xs uppercase tracking-wider font-semibold transition-colors ${formErrors.city ? 'text-red-500' : 'text-slate-500'}`}>Ciudad / Municipio *</Label>
                                        <Input
                                            id="city"
                                            className={`h-12 bg-slate-50 rounded-xl transition-all focus-visible:ring-primary/20 ${formErrors.city ? 'border-red-500 ring-2 ring-red-100 bg-red-50/10' : 'border-slate-200'}`}
                                            placeholder="Ciudad"
                                            value={shippingData.city}
                                            onChange={e => {
                                                setShippingData({ ...shippingData, city: e.target.value });
                                                if (formErrors.city) setFormErrors({ ...formErrors, city: "" });
                                            }}
                                        />
                                        {formErrors.city && <span className="text-[11px] text-red-500 font-medium block animate-fade-in">{formErrors.city}</span>}
                                    </div>
                                    <div className="space-y-1.5 sm:col-span-2">
                                        <Label className={`text-xs uppercase tracking-wider font-semibold transition-colors ${formErrors.state ? 'text-red-500' : 'text-slate-500'}`}>Estado *</Label>
                                        <select
                                            id="state"
                                            className={`w-full h-12 rounded-xl border bg-slate-50 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 ${formErrors.state ? 'border-red-500 ring-2 ring-red-100 bg-red-50/10' : 'border-slate-200'}`}
                                            value={shippingData.state}
                                            onChange={e => {
                                                setShippingData({ ...shippingData, state: e.target.value });
                                                if (formErrors.state) setFormErrors({ ...formErrors, state: "" });
                                            }}
                                        >
                                            {STATES.map(s => (
                                                <option key={s.value} value={s.value} disabled={s.value === ""}>{s.label}</option>
                                            ))}
                                        </select>
                                        {formErrors.state && <span className="text-[11px] text-red-500 font-medium block animate-fade-in">{formErrors.state}</span>}
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className={`text-xs uppercase tracking-wider font-semibold transition-colors ${formErrors.phone ? 'text-red-500' : 'text-slate-500'}`}>Teléfono *</Label>
                                        <Input
                                            id="phone"
                                            className={`h-12 bg-slate-50 rounded-xl transition-all focus-visible:ring-primary/20 ${formErrors.phone ? 'border-red-500 ring-2 ring-red-100 bg-red-50/10' : 'border-slate-200'}`}
                                            placeholder="55 1234 5678"
                                            value={shippingData.phone}
                                            onChange={e => {
                                                setShippingData({ ...shippingData, phone: e.target.value });
                                                if (formErrors.phone) setFormErrors({ ...formErrors, phone: "" });
                                            }}
                                            required
                                        />
                                        {formErrors.phone && <span className="text-[11px] text-red-500 font-medium block animate-fade-in">{formErrors.phone}</span>}
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Etiqueta (Ej. Casa)</Label>
                                        <Input
                                            className="h-12 bg-slate-50 border-slate-200 rounded-xl focus-visible:ring-primary/20"
                                            placeholder="Casa"
                                            value={shippingData.label}
                                            onChange={e => setShippingData({ ...shippingData, label: e.target.value })}
                                        />
                                    </div>

                                    <div className="sm:col-span-2 flex items-center gap-3 pt-2 pb-2 bg-blue-50/50 p-4 rounded-xl border border-blue-100 mt-2">
                                        <input
                                            type="checkbox"
                                            id="save_addr"
                                            className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                            checked={saveNewAddress}
                                            onChange={e => setSaveNewAddress(e.target.checked)}
                                        />
                                        <label htmlFor="save_addr" className="text-sm font-medium text-slate-700 cursor-pointer select-none">
                                            Guardar esta dirección de forma segura para compras futuras
                                        </label>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-1.5 pt-4">
                                <Label className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Notas Adicionales de Entrega</Label>
                                <textarea
                                    className="flex min-h-[100px] w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 resize-none transition-all"
                                    placeholder="Ej. Entregar en recepción, dejar con el guardia..."
                                    value={notes}
                                    onChange={e => setNotes(e.target.value)}
                                />
                            </div>
                        </div>

                    </div>
                </div>

                {/* Right Column - Summary & Payment */}
                <div className="w-full lg:w-[45%] xl:w-[40%] bg-slate-50/80 border-l border-slate-200 pt-8 pb-24 px-4 sm:px-6 lg:px-12 xl:px-16 shadow-inner">
                    <div className="max-w-md mr-auto space-y-8 sticky top-8">
                        
                        {/* Cart Items (Miniaturized) */}
                        <div className="space-y-4">
                            {items.map((item) => (
                                <div key={item.id} className="flex gap-4 items-center">
                                    <div className="relative h-16 w-16 bg-white border border-slate-200 rounded-xl overflow-hidden flex-shrink-0 shadow-sm">
                                        <SmartProductImage
                                            imageUrl={item.image_url}
                                            alt={item.name}
                                            className="object-cover h-full w-full"
                                        />
                                        <span className="absolute -top-2 -right-2 bg-slate-500 text-white text-[10px] font-bold h-5 w-5 flex items-center justify-center rounded-full border-2 border-white shadow-sm z-10">
                                            {item.quantity}
                                        </span>
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-slate-800 text-sm leading-tight">{item.name}</h3>
                                        <p className="text-[11px] text-slate-500 mt-0.5 capitalize">
                                            {item.is_offer ? "Oferta Especial" : "Regular"}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-slate-900 text-sm">
                                            ${((item.has_iva ? (item.is_offer && item.offer_price ? item.offer_price : item.price) * (1 + (taxRate / 100)) : (item.is_offer && item.offer_price ? item.offer_price : item.price)) * item.quantity).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Coupon Engine */}
                        {enableCoupons && (
                            <div className="pt-4 border-t border-slate-200">
                                {coupon ? (
                                    <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                                        <div className="flex items-center gap-2">
                                            <div className="bg-emerald-100 p-1.5 rounded-md text-emerald-600"><Tag className="h-4 w-4"/></div>
                                            <div>
                                                <p className="text-xs font-bold text-emerald-800 uppercase tracking-widest">{coupon.code}</p>
                                                <p className="text-[10px] text-emerald-600">Cupón aplicado correctamente</p>
                                            </div>
                                        </div>
                                        <button onClick={removeCoupon} className="p-1 hover:bg-emerald-200 rounded-full text-emerald-700 transition-colors">
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex gap-2">
                                        <Input 
                                            placeholder="¿Tienes un código de descuento?"
                                            className="uppercase font-mono tracking-widest"
                                            value={couponCode}
                                            onChange={e => setCouponCode(e.target.value.toUpperCase())}
                                        />
                                        <Button variant="secondary" onClick={validateCoupon} disabled={!couponCode || validatingCoupon}>
                                            {validatingCoupon ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Aplicar'}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Order Calculation */}
                        <div className="space-y-3 pt-6 border-t border-slate-200 text-sm">
                            <div className="flex justify-between text-slate-600">
                                <span>Subtotal</span>
                                <span className="font-medium text-slate-800">${cartSubtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                            </div>
                            {cartDiscounts > 0 && (
                                <div className="flex justify-between text-emerald-600 font-medium">
                                    <span>Descuentos</span>
                                    <span>-${cartDiscounts.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-slate-600 items-center">
                                <div className="flex flex-col">
                                    <span>Envío</span>
                                    {shippingReason && <span className="text-[10px] text-slate-400 leading-tight">{shippingReason}</span>}
                                </div>
                                <span className={shippingCost === 0 ? "text-emerald-600 font-bold" : "font-medium text-slate-800"}>
                                    {shippingCost === 0 ? "Calculado en el checkout" : `$${shippingCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                                </span>
                            </div>
                            <div className="flex justify-between items-end pt-4 border-t border-slate-200">
                                <span className="text-base font-bold text-slate-800">Total</span>
                                <div className="text-right">
                                    <span className="text-xs text-slate-500 mr-1">MXN</span>
                                    <span className="text-3xl font-black text-slate-900">${(total + shippingCost).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                                </div>
                            </div>
                        </div>

                        {/* Payment Actions */}
                        <div className="space-y-4 pt-6">
                            {paymentConfig?.mercadopago?.is_active && (
                                <Button
                                    className="w-full h-14 bg-[#009EE3] text-white hover:bg-[#008DD0] shadow-lg shadow-[#009EE3]/20 font-bold text-lg rounded-xl transition-all active:scale-[0.98]"
                                    onClick={() => handleCheckout("MercadoPago")}
                                    disabled={loading}
                                >
                                    {loading ? <Loader2 className="animate-spin h-6 w-6" /> : (
                                        <>
                                            <CreditCard className="mr-2 h-5 w-5" />
                                            Pagar con Mercado Pago
                                        </>
                                    )}
                                </Button>
                            )}
                            
                            {paymentConfig?.mercadopago?.is_active && paymentConfig?.tienda?.is_active && (
                                <div className="relative py-2 flex items-center justify-center">
                                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
                                    <div className="relative bg-slate-50 px-4 text-xs text-slate-400 font-medium uppercase tracking-widest">Opcional</div>
                                </div>
                            )}

                            {paymentConfig?.tienda?.is_active && (
                                <Button
                                    className="w-full h-14 bg-white text-slate-800 hover:bg-slate-100 font-bold text-base rounded-xl transition-all active:scale-[0.98] border border-slate-300 shadow-sm"
                                    onClick={() => setIsTiendaModalOpen(true)}
                                    disabled={loading}
                                >
                                    {loading && <Loader2 className="animate-spin h-5 w-5 mr-2" />}
                                    {!loading && <Building2 className="mr-2 h-5 w-5 text-slate-500" />}
                                    Pagar en Tienda / Transferir
                                </Button>
                            )}
                        </div>

                        {/* Security Badge */}
                        <div className="flex items-start gap-3 mt-8">
                            <ShieldCheck className="h-5 w-5 text-slate-400 flex-shrink-0" />
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Todas las transacciones son seguras y encriptadas. Biosäni nunca almacena los datos de tu tarjeta de crédito o débito.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <TiendaModal
                isOpen={isTiendaModalOpen}
                onClose={() => setIsTiendaModalOpen(false)}
                onConfirm={(pickup: boolean) => {
                    setIsTiendaModalOpen(false);
                    handleCheckout("Tienda", pickup);
                }}
                loading={loading}
            />
        </>
    );
}
