import { Metadata } from 'next';
import { LegalDynamic } from '@/components/info/legal-dynamic';

export const metadata: Metadata = {
    title: 'Políticas de Envío | Biosäni',
    description: 'Información sobre tiempos de entrega, costos y cobertura de envíos en Biosäni.',
};

export default function EnviosPage() {
    return (
        <LegalDynamic
            title="Políticas de Envío"
            lastUpdated="16 de enero de 2026"
            iconName="truck"
        >
            <h2>Tiempos de Entrega</h2>
            <p>
                Los pedidos se procesan en un plazo de 24 a 48 horas hábiles. El tiempo estimado de entrega es de
                3 a 7 días hábiles dependiendo de la ubicación.
            </p>

            <h2>Costos de Envío</h2>
            <p>
                El costo de envío se calcula al momento del checkout basándose en el peso del paquete y el código postal de destino.
            </p>

            <h2>Rastreo de Pedido</h2>
            <p>
                Una vez que tu paquete sea recolectado por la paquetería, recibirás un correo electrónico con tu
                número de guía para el seguimiento en línea.
            </p>

            <h2>Zonas Extendidas</h2>
            <p>
                Para entregas en zonas consideradas como extendidas por las paqueterías, el tiempo de entrega y el
                costo podrían variar ligeramente.
            </p>
        </LegalDynamic>
    );
}
