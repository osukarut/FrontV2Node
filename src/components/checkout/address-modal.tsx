'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuthStore } from '@/store/auth-store';
import { toast } from 'sonner';

const STATES = [
  { value: "aguascalientes", label: "Aguascalientes" },
  { value: "baja_california", label: "Baja California" },
  { value: "baja_california_sur", label: "Baja California Sur" },
  { value: "campeche", label: "Campeche" },
  { value: "chiapas", label: "Chiapas" },
  { value: "chihuahua", label: "Chihuahua" },
  { value: "coahuila", label: "Coahuila" },
  { value: "colima", label: "Colima" },
  { value: "ciudad_de_mexico", label: "Ciudad de México" },
  { value: "durango", label: "Durango" },
  { value: "estado_de_mexico", label: "Estado de México" },
  { value: "guanajuato", label: "Guanajuato" },
  { value: "guerrero", label: "Guerrero" },
  { value: "hidalgo", label: "Hidalgo" },
  { value: "jalisco", label: "Jalisco" },
  { value: "michoacan", label: "Michoacán" },
  { value: "morelos", label: "Morelos" },
  { value: "nayarit", label: "Nayarit" },
  { value: "nuevo_leon", label: "Nuevo León" },
  { value: "oaxaca", label: "Oaxaca" },
  { value: "puebla", label: "Puebla" },
  { value: "queretaro", label: "Querétaro" },
  { value: "quintana_roo", label: "Quintana Roo" },
  { value: "san_luis_potosi", label: "San Luis Potosí" },
  { value: "sinaloa", label: "Sinaloa" },
  { value: "sonora", label: "Sonora" },
  { value: "tabasco", label: "Tabasco" },
  { value: "tamaulipas", label: "Tamaulipas" },
  { value: "tlaxcala", label: "Tlaxcala" },
  { value: "veracruz", label: "Veracruz" },
  { value: "yucatan", label: "Yucatán" },
  { value: "zacatecas", label: "Zacatecas" }
];

interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  address?: {
    id: number;
    name: string;
    address: string;
    city: string;
    state: string;
    zip: string;
  } | null;
}

export function AddressModal({ isOpen, onClose, address }: AddressModalProps) {
  const isEditing = !!address;
  const { token } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    city: "",
    state: "",
    zip: ""
  });

  useEffect(() => {
    if (isOpen) {
      if (address) {
        setFormData({
          name: address.name || "",
          address: address.address || "",
          city: address.city || "",
          state: address.state || "",
          zip: address.zip || ""
        });
      } else {
        setFormData({
          name: "",
          address: "",
          city: "",
          state: "",
          zip: ""
        });
      }
    }
  }, [isOpen, address]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    if (!formData.name || !formData.address || !formData.city || !formData.zip) {
      toast.error("Por favor completa todos los campos requeridos.");
      return;
    }

    setLoading(true);

    try {
      const url = isEditing
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/v1/profile/addresses/${address.id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/v1/profile/addresses`;

      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ ...formData, country: "México" })
      });

      if (res.ok) {
        toast.success(isEditing ? "Dirección actualizada." : "Dirección guardada.");
        onClose();
      } else {
        const err = await res.json();
        toast.error(err.detail || "Error al guardar la dirección.");
      }
    } catch (err) {
      toast.error("Error de conexión al servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Editar Dirección' : 'Agregar Nueva Dirección'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Nombre</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="col-span-3"
                placeholder="Ej. Casa, Oficina"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="address-line" className="text-right">Dirección</Label>
              <Input
                id="address-line"
                value={formData.address}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
                className="col-span-3"
                placeholder="Calle Generica, Núm."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="city" className="text-right">Ciudad</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={e => setFormData({ ...formData, city: e.target.value })}
                className="col-span-3"
                placeholder="Municipio o Ciudad"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="state" className="text-right">Estado</Label>
              <div className="col-span-3">
                <Select value={formData.state} onValueChange={val => setFormData({ ...formData, state: val })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar Estado" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[250px]">
                    {STATES.map(s => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="zip" className="text-right">C.P.</Label>
              <Input
                id="zip"
                value={formData.zip}
                onChange={e => setFormData({ ...formData, zip: e.target.value })}
                className="col-span-3"
                placeholder="12345"
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary" disabled={loading}>
                Cancelar
              </Button>
            </DialogClose>
            <Button type="submit" disabled={loading}>
              {loading ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
