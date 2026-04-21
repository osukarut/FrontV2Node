import { Metadata } from 'next';
import { LegalDynamic } from '@/components/info/legal-dynamic';
import { FileText, CheckCircle, ShoppingCart, User, CreditCard, Truck, RefreshCw, Scale, AlertTriangle, ShieldAlert } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Términos y Condiciones | Biosäni',
    description: 'Términos y condiciones de uso del sitio web de Depósito Médico y Dental Biosäni.',
};

export default function TermsPage() {
    return (
        <LegalDynamic
            title="Términos y Condiciones"
            lastUpdated="16 de enero de 2026"
            iconName="fileText"
        >
            <section className="space-y-10">
                {/* 1 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                            <CheckCircle className="h-4 w-4 text-primary" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">1. Aceptación de los Términos</h2>
                    </div>
                    <p>
                        Al acceder o utilizar el sitio web de <strong className="text-slate-900 italic">Biosäni</strong>,
                        usted acepta estar sujeto a estos Términos y Condiciones y a todas las leyes y regulaciones aplicables.
                        Si no está de acuerdo con alguno de estos términos, tiene prohibido utilizar o acceder a este sitio.
                    </p>
                </div>

                {/* 2 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <ShoppingCart className="h-4 w-4 text-blue-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">2. Uso de la Tienda Online</h2>
                    </div>
                    <p>
                        Nuestra tienda online permite la compra de equipo médico y dental. Biosäni se reserva el derecho
                        de rechazar cualquier pedido. Los precios están sujetos a cambios sin previo aviso y todos los
                        pedidos están sujetos a disponibilidad de stock.
                    </p>
                </div>

                {/* 3 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <User className="h-4 w-4 text-emerald-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">3. Cuentas de Usuario</h2>
                    </div>
                    <p>
                        Para realizar compras, es posible que deba crear una cuenta. Usted es responsable de mantener la
                        confidencialidad de su cuenta y contraseña y de restringir el acceso a su computadora.
                    </p>
                </div>

                {/* 4 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <CreditCard className="h-4 w-4 text-purple-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">4. Pagos y Precios</h2>
                    </div>
                    <p>
                        Los pagos se procesan a través de plataformas seguras de terceros. Biosäni no almacena información
                        directa de tarjetas de crédito o débito. Los productos se enviarán únicamente después de que se
                        haya confirmado el pago total.
                    </p>
                </div>

                {/* 5 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Truck className="h-4 w-4 text-amber-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">5. Envíos y Entregas</h2>
                    </div>
                    <p>
                        Los tiempos de entrega son estimados y pueden variar según la ubicación y la logística de la paquetería.
                        Biosäni es responsable de entregar el paquete a la empresa de transporte en tiempo y forma.
                    </p>
                </div>

                {/* 6 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <RefreshCw className="h-4 w-4 text-orange-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">6. Devoluciones y Garantías</h2>
                    </div>
                    <p>
                        Contamos con políticas de garantía contra defectos de fabricación. Para devoluciones por insatisfacción,
                        los productos deben devolverse en su empaque original y sin uso en un plazo no mayor a 7 días.
                    </p>
                </div>

                {/* 7 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-rose-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <AlertTriangle className="h-4 w-4 text-rose-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">7. Limitación de Responsabilidad</h2>
                    </div>
                    <p>
                        Biosäni no será responsable de daños indirectos, incidentales o consecuentes derivados del uso
                        de los productos adquiridos o de la imposibilidad de usar el sitio web.
                    </p>
                </div>

                {/* 8 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-cyan-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Scale className="h-4 w-4 text-cyan-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">8. Ley Aplicable</h2>
                    </div>
                    <p>
                        Estos términos se interpretarán de acuerdo con las leyes de la Ciudad de México y los Estados
                        Unidos Mexicanos, renunciando usted a cualquier otra jurisdicción por razón de su domicilio.
                    </p>
                </div>

                {/* 9 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <ShieldAlert className="h-4 w-4 text-indigo-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">9. Propiedad Intelectual</h2>
                    </div>
                    <p>
                        Todo el contenido del sitio, incluyendo logotipos, textos e imágenes, son propiedad de Biosäni
                        o sus licenciantes y están protegidos por derechos de autor.
                    </p>
                </div>
            </section>
        </LegalDynamic>
    );
}
