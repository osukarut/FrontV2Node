'use client';

import Link from 'next/link';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { PanelLeft } from 'lucide-react';
import { AdminNav } from './nav';
import { Logo } from '../logo';

export function AdminMobileNav() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button size="icon" variant="outline" className="sm:hidden">
          <PanelLeft className="h-5 w-5" />
          <span className="sr-only">Toggle Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="sm:max-w-xs">
        <nav className="grid gap-6 text-lg font-medium">
        <Link href="/" className="flex items-center gap-2 mb-4">
            <Logo className="h-10 w-auto" />
          </Link>
          <AdminNav isMobile />
        </nav>
      </SheetContent>
    </Sheet>
  );
}
