'use client';
import Link from 'next/link';
import {
  Home,
  ShoppingCart,
  Package,
  Users,
  LineChart,
  Settings,
  Image as ImageIcon,
  Palette,
  Mail,
  Monitor,
  LayoutDashboard,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';

const ALL_LINKS = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: Home, roles: ['admin', 'webmaster', 'empleado'] }, // Agregado icon: Home
  { href: '/admin/ventas', label: 'Pedidos', icon: ShoppingCart, roles: ['admin', 'webmaster', 'empleado'] },
  { href: '/admin/inventario', label: 'Productos', icon: Package, roles: ['admin', 'webmaster', 'empleado'] },
  { href: '/admin/usuarios', label: 'Usuarios', icon: Users, roles: ['admin', 'webmaster'] },
  { href: '/admin/carrusel', label: 'Banners / Carrusel', icon: ImageIcon, roles: ['admin', 'webmaster'], permission: 'config:banners' },
  { href: '/admin/theme', label: 'SEO & Identidad', icon: Palette, roles: ['admin', 'webmaster'], permission: 'config:theme' },
  { href: '/admin/diseno-home', label: 'Diseño Home', icon: Monitor, roles: ['admin', 'webmaster'], permission: 'config:home' },
  { href: '/admin/credenciales', label: 'Config SMTP', icon: Mail, roles: ['admin', 'webmaster'], permission: 'config:smtp' },
  { href: '/admin/footer', label: 'Footer / Redes', icon: LayoutDashboard, roles: ['admin', 'webmaster'], permission: 'social:manage' },
  { href: '/admin/metodos-pago', label: 'Métodos de Pago', icon: Settings, roles: ['admin', 'webmaster'], permission: 'config:payments' },
  { href: '/admin/permissions', label: 'Gestión Permisos', icon: Settings, roles: ['admin', 'webmaster'], permission: 'permissions:manage' },
];

export function AdminNav({ isMobile = false }: { isMobile?: boolean }) {
  const pathname = usePathname();
  const { user } = useAuthStore();

  const hasPermission = (link: any) => {
    if (!user) return false;
    if (user.role === 'webmaster') return true;
    if (link.permission && user.permissions?.includes(link.permission)) return true;
    if (link.roles?.includes(user.role)) return true;
    return false;
  };

  const navLinks = ALL_LINKS.filter(hasPermission);

  return (
    <SidebarMenu>
      {navLinks.map((link) => (
        <SidebarMenuItem key={link.href}>
          <Link href={link.href} passHref>
            <SidebarMenuButton
              isActive={pathname === link.href}
              tooltip={link.label}
              className={cn(isMobile && 'w-full')}
            >
              <link.icon />
              <span className="group-data-[collapsible=icon]:hidden">
                {link.label}
              </span>
            </SidebarMenuButton>
          </Link>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
