"use client";

import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Loader2, Mail, Edit3, Eye, Check, X, Layout, Type } from "lucide-react";

interface EmailTemplate {
    id: number;
    slug: string;
    name: string;
    subject: string;
    body_html: string;
    is_active: boolean;
    updated_at: string;
}

export default function EmailTemplatesPage() {
    const { token } = useAuthStore();
    const [templates, setTemplates] = useState<EmailTemplate[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
    const [editing, setEditing] = useState(false);
    const [previewMode, setPreviewMode] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        subject: "",
        body_html: "",
        is_active: true
    });

    useEffect(() => {
        fetchTemplates();
    }, []);

    const fetchTemplates = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/email-templates/`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (!res.ok) throw new Error("Error fetching templates");
            const data = await res.json();
            setTemplates(data);
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (template: EmailTemplate) => {
        setSelectedTemplate(template);
        setFormData({
            name: template.name,
            subject: template.subject,
            body_html: template.body_html,
            is_active: template.is_active
        });
        setEditing(true);
        setPreviewMode(false);
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTemplate) return;

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/email-templates/${selectedTemplate.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(formData),
            });
            if (!res.ok) throw new Error("Error updating template");
            toast.success("Plantilla actualizada con éxito");
            setEditing(false);
            fetchTemplates();
        } catch (err: any) {
            toast.error(err.message);
        }
    };

    const toggleStatus = async (template: EmailTemplate) => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/email-templates/${template.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ is_active: !template.is_active }),
            });
            if (!res.ok) throw new Error("Error updating status");
            fetchTemplates();
        } catch (err: any) {
            toast.error(err.message);
        }
    };

    if (loading) return <div className="flex justify-center p-10"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Plantillas de Correo</h2>
                    <p className="text-slate-500 mt-1">Personaliza el diseño y contenido de los correos automáticos del sistema.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                {/* Lista de Templates */}
                <Card className={`xl:col-span-4 border-slate-200 shadow-sm ${editing ? 'hidden xl:block' : 'col-span-full'}`}>
                    <CardHeader className="bg-slate-50/50">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Mail className="h-5 w-5 text-primary" />
                            Correos del Sistema
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="divide-y divide-slate-100">
                            {templates.map((t) => (
                                <div 
                                    key={t.id} 
                                    onClick={() => handleEdit(t)}
                                    className={`p-4 cursor-pointer transition-colors hover:bg-slate-50 flex items-center justify-between ${selectedTemplate?.id === t.id ? 'bg-primary/5 border-l-4 border-primary' : 'border-l-4 border-transparent'}`}
                                >
                                    <div>
                                        <p className="font-semibold text-slate-800">{t.name}</p>
                                        <p className="text-xs text-slate-400 font-mono">{t.slug}</p>
                                    </div>
                                    <Badge variant={t.is_active ? "default" : "outline"} className={t.is_active ? "bg-green-100 text-green-700 hover:bg-green-100 border-green-200" : "text-slate-400"}>
                                        {t.is_active ? "Activado" : "Desactivado"}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Editor / Preview */}
                <Card className={`xl:col-span-8 border-slate-200 shadow-lg ${!editing ? 'hidden xl:flex items-center justify-center bg-slate-50' : 'col-span-full'}`}>
                    {!editing ? (
                        <div className="text-center p-20 space-y-4">
                            <div className="bg-white p-4 rounded-full w-16 h-16 mx-auto shadow-sm flex items-center justify-center">
                                <Edit3 className="h-8 w-8 text-slate-300" />
                            </div>
                            <p className="text-slate-400">Selecciona una plantilla para comenzar a editar</p>
                        </div>
                    ) : (
                        <>
                            <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
                                <div>
                                    <CardTitle className="text-xl">Editando: {selectedTemplate?.name}</CardTitle>
                                    <CardDescription>Código: {selectedTemplate?.slug}</CardDescription>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="sm" onClick={() => setPreviewMode(!previewMode)}>
                                        {previewMode ? <Edit3 className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                                        {previewMode ? "Editor" : "Vista Previa"}
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => setEditing(false)}>
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="pt-6">
                                {previewMode ? (
                                    <div className="space-y-4">
                                        <div className="border rounded-lg p-4 bg-slate-50 border-slate-200">
                                            <p className="text-sm font-semibold text-slate-500 mb-1">Asunto del Correo:</p>
                                            <p className="text-slate-900 font-medium">{formData.subject}</p>
                                        </div>
                                        <div className="border rounded-lg overflow-hidden shadow-inner bg-white min-h-[400px]">
                                            <div dangerouslySetInnerHTML={{ __html: formData.body_html }} />
                                        </div>
                                    </div>
                                ) : (
                                    <form onSubmit={handleUpdate} className="space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label>Nombre Descriptivo</Label>
                                                <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Asunto (Subject)</Label>
                                                <Input value={formData.subject} onChange={e => setFormData({ ...formData, subject: e.target.value })} />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <Label className="flex items-center gap-2">
                                                    <Layout className="h-4 w-4" />
                                                    Cuerpo del Correo (HTML Soportado)
                                                </Label>
                                                <span className="text-[10px] bg-amber-50 text-amber-600 px-2 py-1 rounded">Usa {`{{variable}}`} para datos dinámicos</span>
                                            </div>
                                            <Textarea 
                                                className="font-mono text-sm min-h-[400px] bg-slate-900 text-blue-100 selection:bg-blue-500/30" 
                                                value={formData.body_html} 
                                                onChange={e => setFormData({ ...formData, body_html: e.target.value })} 
                                            />
                                        </div>

                                        <div className="flex items-center justify-between pt-4 border-t">
                                            <div className="flex items-center gap-2">
                                                <Switch checked={formData.is_active} onCheckedChange={(val) => setFormData({ ...formData, is_active: val })} />
                                                <Label>Plantilla Activa</Label>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button type="button" variant="outline" onClick={() => setEditing(false)}>Cancelar</Button>
                                                <Button type="submit" className="bg-primary hover:bg-primary/90">
                                                    <Check className="h-4 w-4 mr-2" />
                                                    Guardar Cambios
                                                </Button>
                                            </div>
                                        </div>
                                    </form>
                                )}
                            </CardContent>
                        </>
                    )}
                </Card>
            </div>
        </div>
    );
}
