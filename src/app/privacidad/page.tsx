import { Metadata } from 'next';
import { LegalDynamic } from '@/components/info/legal-dynamic';
import { Shield, Building2, Database, Target, Share2, UserCheck, Cookie, Lock, RefreshCw, Mail } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Aviso de Privacidad | Biosäni',
    description: 'Aviso de privacidad de Depósito Médico y Dental Biosäni. Conoce cómo protegemos tus datos personales.',
};

export default function PrivacyPolicyPage() {
    return (
        <LegalDynamic
            title="Aviso de Privacidad"
            lastUpdated="16 de enero de 2026"
            iconName="shield"
        >
            <section className="space-y-10">
                {/* 0. Quienes Somos */}
                <div className="bg-primary/5 p-6 rounded-3xl border border-primary/10">
                    <h2 className="text-xl font-bold text-primary mb-4 flex items-center gap-2">
                        <UserCheck className="h-5 w-5" />
                        ¿Quiénes somos?
                    </h2>
                    <p className="text-slate-700 leading-relaxed mb-4">
                        Enero 2022 nace <strong>Depósito Dental Bioäni</strong> como una empresa especializada en la distribución de equipo médico y odontológico, comprometida con proveer soluciones integrales que cumplen con los más altos estándares de calidad, seguridad y desempeño.
                    </p>
                    <div className="flex flex-col gap-2">
                        <span className="text-sm font-bold text-slate-900">Misión:</span>
                        <p className="text-sm text-slate-600 italic">"Impulsar el desarrollo del sector salud mediante el suministro oportuno de equipo innovador, contribuyendo a mejorar la atención al paciente y el desempeño profesional."</p>
                    </div>
                </div>

                {/* 1 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Building2 className="h-4 w-4 text-primary" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">1. Identidad y Domicilio del Responsable</h2>
                    </div>
                    <p>
                        Depósito Médico y Dental Biosäni (<strong>&quot;Biosäni&quot;</strong>), con domicilio en Avenida 414 N. 302,
                        Colonia San Juan de Aragón sección 6, Ciudad de México, CP 07918, es el responsable del
                        tratamiento de sus datos personales.
                    </p>
                </div>

                {/* 2 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Database className="h-4 w-4 text-blue-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">2. Datos Personales que Recabamos</h2>
                    </div>
                    <p>Recabamos los siguientes datos personales:</p>
                    <ul className="space-y-3 list-none p-0">
                        {[
                            { title: "Datos de identificación", desc: "Nombre completo, nombre de usuario." },
                            { title: "Datos de contacto", desc: "Correo electrónico, número de teléfono, dirección de envío." },
                            { title: "Datos de transacciones", desc: "Información sobre las compras que realizas, aunque no almacenamos datos de tarjetas de crédito o débito. Estos son procesados por nuestros proveedores de pago externos (ej. Mercado Pago)." },
                            { title: "Datos de navegación", desc: "Información sobre tu comportamiento en nuestro sitio web, como páginas visitadas, productos vistos, dirección IP, tipo de navegador y sistema operativo, a través de cookies y tecnologías similares." },
                        ].map((item, i) => (
                            <li key={i} className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                                <span className="font-semibold text-slate-800">{item.title}:</span>{" "}
                                <span className="text-slate-600">{item.desc}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* 3 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Target className="h-4 w-4 text-emerald-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">3. Finalidades del Tratamiento de Datos</h2>
                    </div>
                    <p>Sus datos personales serán utilizados para las siguientes <strong>finalidades primarias y necesarias</strong>:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4 mb-4">
                        <li>Crear y gestionar su cuenta de usuario.</li>
                        <li>Procesar, completar, y dar seguimiento a sus pedidos.</li>
                        <li>Realizar la entrega de productos en el domicilio especificado.</li>
                        <li>Comunicarnos con usted sobre el estado de sus pedidos y atender sus dudas o solicitudes.</li>
                        <li>Prevenir y detectar fraudes y otras actividades ilícitas.</li>
                    </ul>
                    <p>De manera adicional, utilizaremos su información personal para finalidades secundarias que nos permiten brindarle una mejor atención como realizar encuestas de satisfacción y analizar sus preferencias de compra para mejorar la calidad de nuestros servicios.</p>
                </div>

                {/* 4 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Share2 className="h-4 w-4 text-purple-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">4. Transferencia de Datos Personales</h2>
                    </div>
                    <p>
                        Sus datos personales podrán ser transferidos a terceros, como empresas de paquetería para la entrega
                        de sus productos y proveedores de servicios de pago como Mercado Pago para procesar sus transacciones.
                        Estas transferencias son necesarias para cumplir con las finalidades descritas en este aviso.
                        No transferiremos su información personal a terceros sin su consentimiento, salvo las excepciones
                        previstas en la ley.
                    </p>
                </div>

                {/* 5 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <UserCheck className="h-4 w-4 text-amber-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">5. Derechos ARCO</h2>
                    </div>
                    <p>
                        Usted tiene derecho a <strong>A</strong>cceder a sus datos personales, <strong>R</strong>ectificarlos
                        en caso de ser inexactos, <strong>C</strong>ancelarlos cuando considere que no se requieren para alguna
                        de las finalidades señaladas, y <strong>O</strong>ponerse al tratamiento de los mismos para fines
                        específicos (Derechos ARCO). Para el ejercicio de cualquiera de los derechos ARCO, debe enviar una
                        solicitud por correo electrónico a{" "}
                        <a href="mailto:depositodentalbiosani@gmail.com" className="text-primary font-semibold hover:underline">depositodentalbiosani@gmail.com</a>.
                    </p>
                </div>

                {/* 6 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Cookie className="h-4 w-4 text-orange-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">6. Uso de Cookies</h2>
                    </div>
                    <p>
                        Utilizamos cookies y otras tecnologías de seguimiento para mejorar su experiencia de navegación
                        en nuestro sitio web, mostrarle contenido personalizado, analizar el tráfico y comprender de dónde
                        provienen nuestros visitantes. Puede configurar su navegador para rechazar todas las cookies o para
                        indicar cuándo se envía una cookie.
                    </p>
                </div>

                {/* 7 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-cyan-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Lock className="h-4 w-4 text-cyan-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">7. Seguridad de sus Datos</h2>
                    </div>
                    <p>
                        Hemos implementado medidas de seguridad administrativas, técnicas y físicas para proteger sus datos
                        personales contra daño, pérdida, alteración, destrucción o el uso, acceso o tratamiento no autorizado.
                    </p>
                </div>

                {/* 8 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-rose-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <RefreshCw className="h-4 w-4 text-rose-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">8. Cambios al Aviso de Privacidad</h2>
                    </div>
                    <p>
                        Nos reservamos el derecho de efectuar en cualquier momento modificaciones o actualizaciones al presente
                        anuncio de privacidad. Cualquier cambio será publicado en esta página.
                    </p>
                </div>

                {/* 9 */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Mail className="h-4 w-4 text-indigo-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 m-0">9. Contacto</h2>
                    </div>
                    <p>
                        Si tiene alguna pregunta sobre este Aviso de Privacidad, puede contactarnos a través de nuestro correo electrónico:{" "}
                        <a href="mailto:depositodentalbiosani@gmail.com" className="text-primary font-semibold hover:underline">
                            depositodentalbiosani@gmail.com
                        </a>
                    </p>
                </div>
            </section>
        </LegalDynamic>
    );
}
