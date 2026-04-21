import { Metadata } from 'next';
import { UbicacionesDynamic } from './ubicaciones-dynamic';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Nuestras Ubicaciones | Biosäni',
    description: 'Encuentra las sucursales y puntos de atención de Biosäni en la Ciudad de México.',
};

export default function UbicacionesPage() {
    return <UbicacionesDynamic />;
}
