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
  { href: '/admin/dashboard', label: 'Dashboard', icon: Home, permission: 'stats:view' },
  { href: '/admin/ventas', label: 'Pedidos', icon: ShoppingCart, permission: 'orders:view' },
  { href: '/admin/inventario', label: 'Productos', icon: Package, permission: 'products:view' },
  { href: '/admin/usuarios', label: 'Usuarios', icon: Users, permission: 'users:view' },
  { href: '/admin/carrusel', label: 'Banners / Carrusel', icon: ImageIcon, permission: 'config:banners' },
  { href: '/admin/theme', label: 'SEO & Identidad', icon: Palette, permission: 'config:theme' },
  { href: '/admin/diseno-home', label: 'Diseño Home', icon: Monitor, permission: 'config:home' },
  { href: '/admin/credenciales', label: 'Config SMTP', icon: Mail, permission: 'config:smtp' },
  { href: '/admin/footer', label: 'Footer / Redes', icon: LayoutDashboard, permission: 'config:site' },
  { href: '/admin/metodos-pago', label: 'Métodos de Pago', icon: Settings, permission: 'config:payments' },
  { href: '/admin/permissions', label: 'Gestión Permisos', icon: Settings, permission: 'permissions:manage' },
];

export function AdminNav({ isMobile = false }: { isMobile?: boolean }) {
  const pathname = usePathname();
  const { user } = useAuthStore();

  const hasPermission = (link: any) => {
    if (!user) return false;
    if (link.permission && user.permissions?.includes(link.permission)) return true;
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
