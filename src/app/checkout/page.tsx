"use client";

import { useCart } from "@/context/cart-context";
import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShoppingBag, CreditCard, Truck, Loader2, ShieldCheck, Building2 } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { TiendaModal } from "@/components/checkout/tienda-modal";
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
    const { items, cartTotal: total, cartSubtotal, cartDiscounts, clearCart } = useCart();
    const { token, user, isSmtpActive } = useAuthStore();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [isClient, setIsClient] = useState(false);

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
        if (isClient && items.length === 0 && !loading) {
            router.push("/");
            // Usamos un pequeño delay para que el toast no se pierda en la navegación si es muy rápida
            setTimeout(() => {
                toast.info("Agrega artículos a tu carrito para finalizar la compra");
            }, 100);
        }
    }, [items, router, loading, isClient]);

    const [addresses, setAddresses] = useState<any[]>([]);
    const [selectedAddressId, setSelectedAddressId] = useState<string>("new");
    const [notes, setNotes] = useState("");
    const [isTiendaModalOpen, setIsTiendaModalOpen] = useState(false);
    const [shippingCost, setShippingCost] = useState(0);
    const [shippingReason, setShippingReason] = useState("");
    const [saveNewAddress, setSaveNewAddress] = useState(true);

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

    const handleCheckout = async (paymentMethod: "MercadoPago" | "Tienda" = "MercadoPago", pickupInStore: boolean = false) => {
        if (!token) {
            toast.error("Debes iniciar sesión para comprar");
            router.push("/login?redirect=/checkout");
            return;
        }

        if (user && !user.is_verified && isSmtpActive) {
            toast.error("Debes verificar tu correo antes de realizar una compra", {
                description: "Revisa tu bandeja de entrada o verifica desde tu perfil."
            });
            router.push(`/verify-email?email=${encodeURIComponent(user.email)}`);
            return;
        }

        if (items.length === 0) {
            toast.error("Tu carrito está vacío");
            return;
        }

        let finalShippingDetails: string | null = "";

        if (!pickupInStore) {
            if (selectedAddressId === "new") {
                if (!shippingData.full_name || !shippingData.street || !shippingData.ext_number || !shippingData.neighborhood || !shippingData.city || !shippingData.zip_code || !shippingData.phone) {
                    toast.error("Por favor completa todos los campos obligatorios (*) para el envío");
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
                    setLoading(true);
                }
            } else {
                const addr = addresses.find(a => a.id.toString() === selectedAddressId);
                if (!addr) {
                    toast.error("Dirección seleccionada inválida");
                    return;
                }
                const formatAddr = (a: any) => `${a.full_name} - ${a.address} #${a.ext_number}${a.int_number ? ' Int.' + a.int_number : ''}, Col. ${a.neighborhood}, ${a.city}, ${a.state} CP: ${a.zip}. Tel: ${a.phone}`;
                finalShippingDetails = formatAddr(addr);
                setLoading(true);
            }
        } else {
            finalShippingDetails = null;
            setLoading(true);
        }

        try {
            const selectedAddr = selectedAddressId === "new" ? shippingData : addresses.find(a => a.id.toString() === selectedAddressId);
            
            const sale_data = {
                items: items.map(item => {
                    const basePrice = item.is_offer && item.offer_price ? item.offer_price : item.price;
                    const finalPrice = item.has_iva ? basePrice * 1.16 : basePrice;
                    return {
                        product_id: item.id,
                        quantity: item.quantity,
                        unit_price: finalPrice
                    }
                }),
                shipping_address: finalShippingDetails,
                shipping_state: selectedAddr?.state || "",
                shipping_neighborhood: selectedAddr?.neighborhood || "",
                shipping_zip_code: selectedAddr?.zip || selectedAddr?.zip_code || "",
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

            // Redirigir a Mercado Pago usando el MODAL
            if (data.preference_id && data.public_key) {
                // Verificar que el SDK esté cargado
                if (typeof (window as any).MercadoPago === 'undefined') {
                    toast.error("El sistema de pagos está cargando. Por favor, intenta de nuevo en unos segundos.");
                    setLoading(false);
                    return;
                }

                toast.success("Abriendo pasarela de pago...");

                // Inicializar Mercado Pago
                const mp = new (window as any).MercadoPago(data.public_key, {
                    locale: 'es-MX'
                });

                mp.checkout({
                    preference: {
                        id: data.preference_id
                    },
                    autoOpen: true,
                    theme: {
                        elementsColor: '#00B1EA',
                        headerColor: '#00B1EA'
                    }
                });
                
                // --- MECANISMO DE REDIRECCIÓN DE EMERGENCIA (Polling) ---
                const saleId = data.sale_id || data.id;
                const pollingInterval = setInterval(async () => {
                    try {
                        const checkRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/sales/online/${saleId}/status`, {
                            headers: { "Authorization": `Bearer ${token}` }
                        });
                        if (checkRes.ok) {
                            const statusData = await checkRes.json();
                            if (statusData && statusData.status === 'approved') {
                                clearInterval(pollingInterval);
                                toast.success("¡Pago validado correctamente!");
                                // Limpiar el carrito antes de redirigir
                                clearCart();
                                window.location.href = `/checkout/success?payment_id=sandbox_simulated&status=approved&external_reference=${saleId}`;
                            }
                        }
                    } catch (e) {
                        console.error("Error en polling:", e);
                    }
                }, 2500);

                // Limpiar intervalo si el usuario cambia de página manualmente o tras 10 min
                setTimeout(() => clearInterval(pollingInterval), 600000);
                
                // Tip para Checkout Pro (Sandbox)
                toast.info("Importante: Al terminar el pago, por favor da clic en 'Volver al sitio del vendedor' para validar tu compra.", { duration: 8000 });

            } else if (data.init_point) {
                // Fallback a redirección si algo falla con el modal
                window.location.href = data.init_point;
            } else {
                toast.success("Pedido creado correctamente");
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
            <div className="container mx-auto px-4 py-12 max-w-6xl">
                <h1 className="text-4xl font-extrabold text-slate-900 mb-8 tracking-tight flex items-center gap-3">
                    <ShoppingBag className="h-10 w-10 text-primary" />
                    Finalizar Compra
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-2 space-y-8">
                        {/* Sección de Envío */}
                        <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-3xl overflow-hidden">
                            <CardHeader className="bg-slate-50 border-b border-slate-100">
                                <CardTitle className="flex items-center gap-2 text-xl">
                                    <Truck className="h-6 w-6 text-primary" />
                                    Dirección de Envío
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-8 space-y-6">
                                {addresses.length > 0 && (
                                    <div className="space-y-4">
                                        <Label className="text-base font-bold text-slate-800">Selecciona una dirección guardada:</Label>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {addresses.map(addr => (
                                                <div
                                                    key={addr.id}
                                                    onClick={() => setSelectedAddressId(addr.id.toString())}
                                                    className={`p-4 border rounded-xl cursor-pointer transition-all ${selectedAddressId === addr.id.toString() ? 'border-primary bg-primary/5 ring-2 ring-primary/20' : 'hover:border-slate-300'}`}
                                                >
                                                    <div className="flex justify-between items-center mb-1">
                                                        <h4 className="font-bold text-slate-800">{addr.full_name} <span className="text-xs font-normal text-slate-400">({addr.name || addr.label})</span></h4>
                                                        {addr.is_default && <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-bold">Predetermada</span>}
                                                    </div>
                                                    <p className="text-sm text-slate-500 line-clamp-1">{addr.address || addr.street} #{addr.ext_number}</p>
                                                    <p className="text-xs text-slate-400 capitalize">{addr.neighborhood}, {addr.city}, {addr.state} CP: {addr.zip || addr.zip_code}</p>
                                                </div>
                                            ))}
                                            <div
                                                onClick={() => setSelectedAddressId("new")}
                                                className={`p-4 border rounded-xl cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${selectedAddressId === "new" ? 'border-primary bg-primary/5 ring-2 ring-primary/20' : 'hover:border-slate-300 border-dashed text-slate-500'}`}
                                            >
                                                <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center">
                                                    <span className="text-lg font-bold">+</span>
                                                </div>
                                                <span className="text-sm font-medium">Agregar nueva dirección</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {(selectedAddressId === "new" || addresses.length === 0) && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-slate-100">
                                        <div className="space-y-2">
                                            <Label>Etiqueta (Ej. Casa, Trabajo)</Label>
                                            <Input
                                                placeholder="Casa"
                                                value={shippingData.label}
                                                onChange={e => setShippingData({ ...shippingData, label: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Nombre Completo de quien recibe *</Label>
                                            <Input
                                                placeholder="Juan Pérez"
                                                value={shippingData.full_name}
                                                onChange={e => setShippingData({ ...shippingData, full_name: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2 md:col-span-2">
                                            <Label>Calle *</Label>
                                            <Input
                                                placeholder="Av. Juárez"
                                                value={shippingData.street}
                                                onChange={e => setShippingData({ ...shippingData, street: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Núm. Exterior *</Label>
                                            <Input
                                                placeholder="123"
                                                value={shippingData.ext_number}
                                                onChange={e => setShippingData({ ...shippingData, ext_number: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Núm. Interior (Opcional)</Label>
                                            <Input
                                                placeholder="4B"
                                                value={shippingData.int_number}
                                                onChange={e => setShippingData({ ...shippingData, int_number: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Colonia / Barrio *</Label>
                                            <Input
                                                placeholder="Centro"
                                                value={shippingData.neighborhood}
                                                onChange={e => setShippingData({ ...shippingData, neighborhood: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Ciudad / Municipio *</Label>
                                            <Input
                                                placeholder="Ciudad o Municipio"
                                                value={shippingData.city}
                                                onChange={e => setShippingData({ ...shippingData, city: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Estado *</Label>
                                            <select
                                                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                value={shippingData.state}
                                                onChange={e => setShippingData({ ...shippingData, state: e.target.value })}
                                            >
                                                {STATES.map(s => (
                                                    <option key={s.value} value={s.value} disabled={s.value === ""}>{s.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Código Postal *</Label>
                                            <Input
                                                placeholder="12345"
                                                value={shippingData.zip_code}
                                                onChange={e => setShippingData({ ...shippingData, zip_code: e.target.value })}
                                            />
                                                 <div className="space-y-2 md:col-span-2 flex items-center gap-3 pt-2">
                                            <input
                                                type="checkbox"
                                                id="save_addr"
                                                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                                checked={saveNewAddress}
                                                onChange={e => setSaveNewAddress(e.target.checked)}
                                            />
                                            <label htmlFor="save_addr" className="text-sm font-medium text-slate-700 cursor-pointer">
                                                Guardar esta dirección en mi cuenta para futuras compras
                                            </label>
                                        </div>
                                        </div>
                                        <div className="space-y-2 md:col-span-2">
                                            <Label>Teléfono de contacto *</Label>
                                            <Input
                                                placeholder="55 1234 5678"
                                                value={shippingData.phone}
                                                onChange={e => setShippingData({ ...shippingData, phone: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-2 pt-6 border-t border-slate-100">
                                    <Label>Notas Adicionales de Entrega (Opcional)</Label>
                                    <textarea
                                        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        placeholder="Entregar en recepción, dejar con el guardia..."
                                        value={notes}
                                        onChange={e => setNotes(e.target.value)}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Resumen de Items */}
                        <Card className="border-none shadow-xl shadow-slate-100/50 rounded-3xl overflow-hidden">
                            <CardHeader className="bg-slate-50 border-b border-slate-100">
                                <CardTitle className="text-xl">Tu Carrito ({items.length})</CardTitle>
                            </CardHeader>
                            <CardContent className="p-0">
                                {items.map((item) => (
                                    <div key={item.id} className="flex items-center justify-between p-6 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="h-16 w-16 bg-slate-100 rounded-xl overflow-hidden flex items-center justify-center">
                                                {item.image_url ? (
                                                    <img
                                                        src={item.image_url.startsWith('http') ? item.image_url : `${process.env.NEXT_PUBLIC_API_URL}${item.image_url}`}
                                                        className="object-cover h-full w-full"
                                                        alt={item.name}
                                                    />
                                                ) : (
                                                    <ShoppingBag className="h-8 w-8 text-slate-300" />
                                                )}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-slate-800">{item.name}</h3>
                                                <p className="text-sm text-slate-500">Cantidad: {item.quantity}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold text-slate-900">
                                                ${((item.has_iva ? (item.is_offer && item.offer_price ? item.offer_price : item.price) * 1.16 : (item.is_offer && item.offer_price ? item.offer_price : item.price)) * item.quantity).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                            </p>
                                            {item.is_offer && item.offer_price ? (
                                                <p className="text-[10px] text-green-600 font-mono flex flex-col items-end">
                                                    <span>${(item.has_iva ? item.offer_price * 1.16 : item.offer_price).toLocaleString('en-US', { minimumFractionDigits: 2 })} c/u</span>
                                                    <span className="line-through text-slate-400">${(item.has_iva ? item.price * 1.16 : item.price).toLocaleString('en-US', { minimumFractionDigits: 2 })} c/u</span>
                                                </p>
                                            ) : (
                                                <p className="text-[10px] text-slate-400 font-mono italic">
                                                    ${(item.has_iva ? item.price * 1.16 : item.price).toLocaleString('en-US', { minimumFractionDigits: 2 })} c/u
                                                    {item.has_iva && <span className="block not-italic">(Inc. IVA)</span>}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-8">
                        <Card className="border-none shadow-2xl shadow-primary/10 rounded-3xl overflow-hidden bg-slate-900 text-white">
                            <CardHeader>
                                <CardTitle className="text-2xl">Total a Pagar</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex justify-between text-slate-400">
                                    <span>Subtotal</span>
                                    <span>${cartSubtotal.toLocaleString()}</span>
                                </div>
                                {cartDiscounts > 0 && (
                                    <div className="flex justify-between text-green-400">
                                        <span>Descuentos</span>
                                        <span className="font-bold">-${cartDiscounts.toLocaleString()}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-slate-400">
                                    <div className="flex flex-col">
                                        <span>Envío</span>
                                        {shippingReason && <span className="text-[10px] text-slate-500">{shippingReason}</span>}
                                    </div>
                                    <span className={shippingCost === 0 ? "text-green-400 font-bold" : "text-white font-bold"}>
                                        {shippingCost === 0 ? "GRATIS" : `$${shippingCost.toLocaleString()}`}
                                    </span>
                                </div>
                                <div className="pt-4 border-t border-white/10 flex justify-between items-end">
                                    <span className="text-lg font-medium text-slate-300">Total</span>
                                    <span className="text-4xl font-black text-white">${(total + shippingCost).toLocaleString()}</span>
                                </div>
                            </CardContent>
                            <CardFooter className="p-6 flex flex-col gap-3">
                                <Button
                                    className="w-full h-14 bg-[#009EE3] text-white hover:bg-[#008DD0] font-bold text-lg rounded-2xl transition-all active:scale-95"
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
                                <span className="text-center text-xs text-slate-400 font-medium">O si lo prefieres:</span>
                                <Button
                                    className="w-full h-14 bg-slate-800 text-white hover:bg-slate-700 font-bold text-lg rounded-2xl transition-all active:scale-95 border-2 border-slate-700"
                                    onClick={() => setIsTiendaModalOpen(true)}
                                    disabled={loading}
                                >
                                    {loading && <Loader2 className="animate-spin h-6 w-6 mr-2" />}
                                    {!loading && <Building2 className="mr-2 h-5 w-5" />}
                                    Pagar en Tienda / Transferir
                                </Button>
                            </CardFooter>
                        </Card>

                        <div className="p-6 bg-slate-100 rounded-3xl border border-slate-200">
                            <div className="flex items-start gap-3">
                                <ShieldCheck className="h-6 w-6 text-green-600 flex-shrink-0" />
                                <div>
                                    <h4 className="font-bold text-slate-800 text-sm">Pago Seguro Estilo Sandbox</h4>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Si eliges Mercado Pago, tus datos están protegidos. Esta transacción se procesa a través de los servidores seguros de Mercado Pago. Si decides "Pagar en Tienda", generaremos una referencia de pago.
                                    </p>
                                </div>
                            </div>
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
