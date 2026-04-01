import { Metadata } from 'next';
import { LegalDynamic } from '@/components/info/legal-dynamic';

export const metadata: Metadata = {
    title: 'Política de Cookies | Biosäni',
    description: 'Conoce cómo utilizamos las cookies en Biosäni para mejorar tu experiencia de navegación.',
};

export default function CookiesPage() {
    return (
        <LegalDynamic
            title="Política de Cookies"
            lastUpdated="16 de enero de 2026"
            iconName="cookie"
        >
            <h2>¿Qué son las cookies?</h2>
            <p>
                Las cookies son pequeños archivos de texto que se almacenan en su navegador cuando visita nuestro sitio.
                Nos ayudan a recordar sus preferencias y mejorar su experiencia.
            </p>

            <h2>Tipos de cookies que usamos</h2>
            <ul>
                <li><strong>Esenciales:</strong> Necesarias para el funcionamiento del carrito y el inicio de sesión.</li>
                <li><strong>Analíticas:</strong> Nos ayudan a entender cómo usan los visitantes el sitio.</li>
                <li><strong>Preferencia:</strong> Recuerdan configuraciones como su idioma o ubicación.</li>
            </ul>

            <h2>Cómo gestionar las cookies</h2>
            <p>
                Puede configurar su navegador para bloquear o eliminar las cookies. Tenga en cuenta que esto puede
                afectar la funcionalidad de algunas partes del sitio.
            </p>
        </LegalDynamic>
    );
}
