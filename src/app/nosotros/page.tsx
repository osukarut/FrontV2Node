import { Metadata } from 'next';
import { NosotrosDynamic } from './nosotros-dynamic';

export const metadata: Metadata = {
    title: 'Nosotros | Biosäni',
    description: 'Conoce más sobre Biosäni, líderes en distribución de material médico y dental.',
};

export default function NosotrosPage() {
    return <NosotrosDynamic />;
}

