'use client';

import {
  CardTitle,
  CardDescription,
  CardHeader,
} from '@/components/ui/card';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const orders = [
  {
    id: 'ORD-001',
    date: '15 de Mayo, 2026',
    total: 3450.75,
    status: 'Entregado',
  },
  {
    id: 'ORD-002',
    date: '28 de Marzo, 2026',
    total: 189.99,
    status: 'Entregado',
  },
  {
    id: 'ORD-003',
    date: '10 de Marzo, 2026',
    total: 22620.0,
    status: 'Entregado',
  },
];

export function OrderHistory() {
  return (
    <div>
      <CardHeader className="p-0 mb-6">
        <CardTitle className="font-headline text-2xl">Mis Pedidos</CardTitle>
        <CardDescription>
          Consulta el historial de tus compras anteriores.
        </CardDescription>
      </CardHeader>
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Pedido</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">{order.id}</TableCell>
                <TableCell>{order.date}</TableCell>
                <TableCell>
                  <Badge variant={order.status === 'Entregado' ? 'secondary' : 'default'} className="bg-green-100 text-green-800">
                    {order.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  ${order.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell className="text-right">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/profile/orders/${order.id}`}>Ver Detalles</Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
