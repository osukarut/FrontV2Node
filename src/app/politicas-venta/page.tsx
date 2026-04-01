import { Metadata } from "next";
import { ShoppingCart, Truck, RotateCcw, PackageSearch, BadgeCheck, Settings } from "lucide-react";

export const metadata: Metadata = {
    title: "Políticas de Venta | Biosäni",
    description: "Políticas de venta, envíos, devoluciones y garantías de Depósito Médico y Dental Biosäni.",
};

export default function SalesPolicyPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
            <div className="container mx-auto px-4 py-12 max-w-4xl">
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-3xl mb-6">
                        <ShoppingCart className="h-8 w-8 text-primary" />
                    </div>
                    <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Políticas de Venta</h1>
                    <p className="text-slate-500 mt-3 text-lg">Última actualización: 16 de enero de 2026</p>
                </div>

                <div className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden">
                    <div className="p-8 md:p-12 space-y-10">

                        {/* 1 */}
                        <section>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-8 h-8 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                                    <ShoppingCart className="h-4 w-4 text-primary" />
                                </div>
                                <h2 className="text-xl font-bold text-slate-900">1. Precios y Pagos</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed mb-4">
                                Todos los precios en nuestro sitio web se muestran en <strong>Pesos Mexicanos (MXN)</strong> e incluyen
                                el Impuesto al Valor Agregado (IVA) cuando corresponda. Nos reservamos el derecho de cambiar los precios
                                en cualquier momento sin previo aviso. Sin embargo, el precio que se muestra en el momento de la compra
                                será el precio final que pagará.
                            </p>
                            <p className="text-slate-600 leading-relaxed mb-4">
                                Aceptamos pagos a través de <strong>Mercado Pago</strong> y <strong>Transferencia bancaria</strong>:
                            </p>
                            <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mb-4">
                                <p className="font-semibold text-slate-800 mb-2">Datos bancarios:</p>
                                <div className="text-sm text-slate-600 space-y-1">
                                    <p><span className="font-medium text-slate-700">Nombre:</span> Víctor Manuel Hernández Caballero</p>
                                    <p><span className="font-medium text-slate-700">Banco:</span> BBVA</p>
                                    <p><span className="font-medium text-slate-700">Número de cuenta:</span> 0482669978</p>
                                    <p><span className="font-medium text-slate-700">Cuenta CLABE:</span> 012 180004826699787</p>
                                </div>
                            </div>
                            <div className="bg-amber-50 rounded-xl p-6 border border-amber-100">
                                <h3 className="text-lg font-extrabold text-amber-900 mb-2">
                                    El procesamiento del pedido comenzará una vez que se haya confirmado el pago.
                                </h3>
                                <p className="text-amber-700 text-sm">
                                    Por favor, asegúrate de enviar tu comprobante si realizas transferencia para agilizar el proceso.
                                </p>
                            </div>
                        </section>

                        {/* 2 */}
                        <section>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                                    <Truck className="h-4 w-4 text-blue-600" />
                                </div>
                                <h2 className="text-xl font-bold text-slate-900">2. Envíos y Entregas</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed mb-3">
                                Puede pasar a recoger su pedido al depósito <strong>dos horas después</strong> de haber generado su pago.
                            </p>
                            <p className="text-slate-600 leading-relaxed mb-3">
                                Realizamos envíos a toda la República Mexicana. El costo de envío se calculará durante el proceso
                                de pago y dependerá del destino y el peso del paquete.
                            </p>
                            <p className="text-slate-600 leading-relaxed mb-3">
                                El tiempo de entrega estimado se proporcionará al momento de la compra. Tenga en cuenta que estos
                                son estimados y pueden variar debido a factores fuera de nuestro control. Le proporcionaremos un
                                número de seguimiento una vez que su pedido haya sido enviado.
                            </p>
                            <p className="text-slate-600 leading-relaxed mb-4">
                                Es responsabilidad del cliente proporcionar una dirección de envío correcta y completa.
                                No nos hacemos responsables por entregas fallidas debido a información incorrecta.
                            </p>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                                    <p className="font-bold text-emerald-800 text-sm">🚚 Envío gratis CDMX</p>
                                    <p className="text-emerald-700 text-xs mt-1">Aplica en compras mayores a $2,500.00 (sin contar el envío).</p>
                                </div>
                                <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                                    <p className="font-bold text-emerald-800 text-sm">🚚 Envío gratis Edo. Méx.</p>
                                    <p className="text-emerald-700 text-xs mt-1">
                                        Compras mayores a $4,000.00. Aplica solo: Nezahualcóyotl, Tlalnepantla, Valle de Aragón
                                        1ra y 2da sección, Plazas de Aragón, Ciudad Azteca, Las Américas.
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* 3 */}
                        <section>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-8 h-8 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                                    <RotateCcw className="h-4 w-4 text-orange-600" />
                                </div>
                                <h2 className="text-xl font-bold text-slate-900">3. Política de Cambios, Devoluciones y Reembolsos</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed mb-3">
                                Aceptamos cambios y devoluciones dentro de los <strong>15 días posteriores</strong> a la entrega o recepción,
                                siempre que el producto no haya sido abierto, utilizado y se encuentre en su empaque original sellado.
                                Además de contar con el ticket de venta. Para cualquier cambio y/o devolución es necesario acudir al depósito.
                            </p>
                            <p className="text-slate-600 leading-relaxed mb-3">
                                Los costos de envío de cualquier cambio corren por cuenta del cliente, a menos que el motivo del cambio
                                sea un error nuestro (producto incorrecto o defectuoso).
                            </p>
                            <p className="text-slate-600 leading-relaxed mb-3">
                                Para iniciar una devolución, contacte a nuestro equipo de atención al cliente al{" "}
                                <a href="tel:+525519289623" className="text-primary font-semibold hover:underline">55 1928 9623</a> o
                                vía correo a{" "}
                                <a href="mailto:depositodentalbiosani@gmail.com" className="text-primary font-semibold hover:underline">
                                    depositodentalbiosani@gmail.com
                                </a>.
                            </p>
                            <p className="text-slate-600 leading-relaxed mb-4">
                                Una vez que recibamos e inspeccionemos el producto devuelto, procesaremos el reembolso al método de pago
                                original. Los reembolsos pueden tardar de <strong>5 a 10 días hábiles</strong> en reflejarse en su cuenta.
                            </p>
                            <div className="bg-red-50 rounded-xl p-4 border border-red-100">
                                <p className="font-bold text-red-800 text-sm">🚫 Excepciones</p>
                                <p className="text-red-700 text-xs mt-1">
                                    No se realizan cambios ni devoluciones en <strong>bandas, coronas y dientes de acrílico</strong> por razones de higiene y seguridad.
                                </p>
                            </div>
                        </section>

                        {/* 4 */}
                        <section>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-8 h-8 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                                    <PackageSearch className="h-4 w-4 text-purple-600" />
                                </div>
                                <h2 className="text-xl font-bold text-slate-900">4. Productos y Disponibilidad</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed">
                                Hacemos nuestro mejor esfuerzo para mantener nuestro inventario actualizado. Sin embargo, en caso de que
                                un producto se agote después de haber realizado su pedido, nos pondremos en contacto con usted para
                                ofrecerle una alternativa o un reembolso completo. Las imágenes de los productos son solo para fines
                                ilustrativos y pueden diferir ligeramente del producto real.
                            </p>
                        </section>

                        {/* 5 */}
                        <section>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-8 h-8 bg-cyan-100 rounded-xl flex items-center justify-center flex-shrink-0">
                                    <BadgeCheck className="h-4 w-4 text-cyan-600" />
                                </div>
                                <h2 className="text-xl font-bold text-slate-900">5. Uso Profesional</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed mb-3">
                                Muchos de nuestros productos están destinados para ser utilizados por profesionales de la salud capacitados.
                                Al comprar estos productos, usted confirma que posee la formación y licencias necesarias para su uso
                                adecuado y seguro. Depósito Dental Biosäni no se hace responsable por el mal uso de los productos vendidos.
                            </p>
                            <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                                <p className="text-blue-700 text-sm">
                                    De acuerdo con la <strong>ley reglamentaria del artículo 5to constitucional</strong>, se exige cédula
                                    profesional para venta y comercialización de productos regulados.
                                </p>
                            </div>
                        </section>

                        {/* 6 */}
                        <section>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-8 h-8 bg-rose-100 rounded-xl flex items-center justify-center flex-shrink-0">
                                    <Settings className="h-4 w-4 text-rose-600" />
                                </div>
                                <h2 className="text-xl font-bold text-slate-900">6. Modificaciones a las Políticas</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed">
                                Nos reservamos el derecho de modificar estas políticas de venta en cualquier momento. Cualquier cambio
                                entrará en vigor inmediatamente después de su publicación en nuestro sitio web.
                            </p>
                        </section>

                    </div>
                </div>
            </div>
        </div>
    );
}
