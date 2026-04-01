import { Metadata } from 'next';
import { LegalDynamic } from '@/components/info/legal-dynamic';

export const metadata: Metadata = {
    title: 'Preguntas Frecuentes | Biosäni',
    description: 'Respuestas a las dudas más comunes sobre compras, envíos y productos en Biosäni.',
};

export default function FAQPage() {
    return (
        <LegalDynamic
            title="Preguntas Frecuentes"
            lastUpdated="20 de febrero de 2026"
            iconName="help"
        >
            <h2>¿Cómo realizo una compra?</h2>
            <p>
                Simplemente agrega los productos al carrito, ve a la caja, ingresa tus datos de envío y selecciona tu
                método de pago preferido.
            </p>

            <h2>¿Cuáles son los métodos de pago?</h2>
            <p>
                Aceptamos tarjetas de crédito, débito y transferencias a través de nuestra pasarela de pagos segura.
            </p>

            <h2>¿Realizan envíos a todo México?</h2>
            <p>
                Sí, contamos con cobertura nacional a través de las principales empresas de paquetería del país.
            </p>

            <h2>¿Puedo facturar mi compra?</h2>
            <p>
                Sí, después de tu compra dispones de 30 días para solicitar tu factura electrónica enviando tus datos fiscales.
            </p>
        </LegalDynamic>
    );
}
