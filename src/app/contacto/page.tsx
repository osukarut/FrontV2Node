import { Metadata } from 'next';
import { ContactoDynamic } from './contacto-dynamic';

export const metadata: Metadata = {
    title: 'Contacto | Biosäni',
    description: 'Contáctanos para soporte y atención especializada. Depósito Médico y Dental Biosäni.',
};

export default function ContactPage() {
    return <ContactoDynamic />;
}
