'use client';

import { useState, useEffect } from 'react';
import {
  CardTitle,
  CardDescription,
  CardHeader,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import { AddressModal } from '../checkout/address-modal';
import { useAuthStore } from '@/store/auth-store';
import { toast } from 'sonner';

export function MyAddresses() {
  const { token } = useAuthStore();
  const [addresses, setAddresses] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<any>(null);

  const fetchAddresses = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/profile/addresses`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        setAddresses(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, [token]);

  const handleDelete = async (id: number) => {
    if (!confirm("¿Seguro que deseas eliminar esta dirección?")) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/profile/addresses/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success("Dirección eliminada exitosamente");
        fetchAddresses();
      } else {
        toast.error("Error al eliminar la dirección");
      }
    } catch {
      toast.error("Error de red");
    }
  };

  const handleEditAddress = (address: any) => {
    setEditingAddress(address);
    setIsModalOpen(true);
  };

  const handleAddNewAddress = () => {
    setEditingAddress(null);
    setIsModalOpen(true);
  }

  return (
    <>
      <AddressModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          fetchAddresses();
        }}
        address={editingAddress}
      />
      <div>
        <div className="flex justify-between items-start mb-6">
          <CardHeader className="p-0">
            <CardTitle className="font-headline text-2xl">Mis Direcciones</CardTitle>
            <CardDescription>
              Administra tus direcciones de envío guardadas.
            </CardDescription>
          </CardHeader>
          <Button onClick={handleAddNewAddress}>
            <PlusCircle className="h-4 w-4 mr-2" />
            Agregar Dirección
          </Button>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {addresses.length === 0 ? (
            <div className="col-span-full py-10 text-center text-slate-500 bg-slate-50 rounded-lg border border-dashed">
              Aún no tienes direcciones agregadas
            </div>
          ) : (
            addresses.map((address) => (
              <div key={address.id} className="p-4 border rounded-lg flex justify-between items-start bg-white">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-slate-800">{address.name}</p>
                    {address.is_default && <span className="bg-primary/20 text-primary text-[10px] px-2 py-0.5 rounded-full font-bold">Predeterminada</span>}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    <p>{address.address}</p>
                    <p className="capitalize">
                      {address.city}, {address.state}, {address.zip}
                    </p>
                    <p>{address.country || 'México'}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-slate-100/50" onClick={() => handleEditAddress(address)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-red-500 hover:bg-red-50/50" onClick={() => handleDelete(address.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
