import { Metadata } from 'next';
import { LegalDynamic } from '@/components/info/legal-dynamic';

export const metadata: Metadata = {
    title: 'Garantía y Devoluciones | Biosäni',
    description: 'Políticas de garantía, cambios y devoluciones para tus productos adquiridos en Biosäni.',
};

export default function GarantiaPage() {
    return (
        <LegalDynamic
            title="Garantía y Devoluciones"
            lastUpdated="16 de enero de 2026"
            iconName="award"
        >
            <h2>Garantía de Fábrica</h2>
            <p>
                Todos nuestros productos cuentan con garantía contra defectos de fabricación directamente con el
                fabricante o a través de nosotros, según el tipo de producto.
            </p>

            <h2>Plazos para Devolución</h2>
            <p>
                Cuentas con 7 días naturales después de recibir tu producto para solicitar una devolución, siempre
                que el producto esté en su empaque original y sin señales de uso.
            </p>

            <h2>Proceso de Reclamación</h2>
            <p>
                Para iniciar un proceso de garantía, por favor contáctanos al correo
                <a href="mailto:depositodentalbiosani@gmail.com">depositodentalbiosani@gmail.com</a> con tu número
                de pedido y fotos de la incidencia.
            </p>

            <h2>Exclusiones</h2>
            <p>
                La garantía no cubre daños causados por mal uso, negligencia o accidentes externos después de la entrega.
            </p>
        </LegalDynamic>
    );
}
