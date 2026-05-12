"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus, Image as ImageIcon, ExternalLink, AlertTriangle, Info, Megaphone } from "lucide-react";
import { createBanner, deleteBanner, toggleBanner, updateAnnouncement } from "@/app/actions/admin-marketing";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface MarketingDashboardProps {
    banners: any[];
    announcement: any;
}

export function MarketingDashboard({ banners, announcement }: MarketingDashboardProps) {
    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Marketing & Conteúdo</h1>
                <p className="text-slate-500">Gerencie o que aparece na Homepage do KwanzaPay.</p>
            </div>

            <Tabs defaultValue="banners" className="w-full">
                <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
                    <TabsTrigger value="banners">Banners Principais</TabsTrigger>
                    <TabsTrigger value="announcements">Barra de Anúncios</TabsTrigger>
                </TabsList>

                <TabsContent value="banners" className="space-y-4 mt-4">
                    <NewBannerForm />
                    <BannerList banners={banners} />
                </TabsContent>

                <TabsContent value="announcements" className="mt-4">
                    <AnnouncementForm initialData={announcement} />
                </TabsContent>
            </Tabs>
        </div>
    );
}

function NewBannerForm() {
    const [url, setUrl] = useState("");
    const [title, setTitle] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        await createBanner(url, title, ""); // Basic creation
        setUrl("");
        setTitle("");
        setLoading(false);
    };

    return (
        <Card className="border-slate-200">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    Adicionar Novo Banner
                </CardTitle>
                <CardDescription>Cole o link de uma imagem hospedada (Ex: Unsplash, Imgur).</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="flex gap-4 items-end">
                    <div className="flex-1 space-y-2">
                        <Label>URL da Imagem</Label>
                        <Input
                            placeholder="https://..."
                            value={url}
                            onChange={e => setUrl(e.target.value)}
                            required
                        />
                    </div>
                    <div className="flex-1 space-y-2">
                        <Label>Título (Opcional)</Label>
                        <Input
                            placeholder="Ex: Promoção de Verão"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                        />
                    </div>
                    <Button type="submit" disabled={loading} className="bg-indigo-600 hover:bg-indigo-700">
                        {loading ? "Salvando..." : "Adicionar"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}

function BannerList({ banners }: { banners: any[] }) {
    if (banners.length === 0) return (
        <div className="text-center p-8 border-2 border-dashed border-slate-200 rounded-xl text-slate-400">
            Nenhum banner ativo.
        </div>
    );

    return (
        <div className="grid md:grid-cols-2 gap-4">
            {banners.map((banner) => (
                <Card key={banner.id} className="overflow-hidden group">
                    <div className="relative h-48 bg-slate-100">
                        <img
                            src={banner.imageUrl}
                            alt={banner.title || "Banner"}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2 right-2 flex gap-2">
                            <Button
                                size="sm"
                                variant="secondary"
                                className="h-8 bg-white/90 hover:bg-white text-slate-900"
                                onClick={() => toggleBanner(banner.id, banner.active)}
                            >
                                {banner.active ? "Ativo" : "Pausado"}
                            </Button>
                        </div>
                    </div>
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <h4 className="font-bold text-slate-900 truncate max-w-[200px]">{banner.title || "Sem Título"}</h4>
                            <a href={banner.imageUrl} target="_blank" className="text-xs text-indigo-500 hover:underline flex items-center gap-1">
                                Ver imagem <ExternalLink className="w-3 h-3" />
                            </a>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-400 hover:text-red-500 hover:bg-red-50"
                            onClick={() => deleteBanner(banner.id)}
                        >
                            <Trash2 className="w-5 h-5" />
                        </Button>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}

function AnnouncementForm({ initialData }: { initialData: any }) {
    const [text, setText] = useState(initialData?.text || "");
    const [type, setType] = useState(initialData?.type || "INFO");
    const [active, setActive] = useState(initialData?.active ?? false);
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        setLoading(true);
        await updateAnnouncement(text, type, active);
        setLoading(false);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Megaphone className="w-5 h-5" />
                    Barra de Anúncios
                </CardTitle>
                <CardDescription>Aparece no topo de todas as páginas públicas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="space-y-0.5">
                        <Label className="text-base">Ativar Anúncio</Label>
                        <p className="text-sm text-slate-500">Exibir a barra no topo do site.</p>
                    </div>
                    <Switch checked={active} onCheckedChange={setActive} />
                </div>

                <div className="space-y-2">
                    <Label>Tipo de Mensagem</Label>
                    <Select value={type} onValueChange={setType}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="INFO">
                                <div className="flex items-center gap-2">
                                    <Info className="w-4 h-4 text-blue-500" /> Informação (Azul)
                                </div>
                            </SelectItem>
                            <SelectItem value="WARNING">
                                <div className="flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4 text-amber-500" /> Alerta (Laranja)
                                </div>
                            </SelectItem>
                            <SelectItem value="PROMO">
                                <div className="flex items-center gap-2">
                                    <ImageIcon className="w-4 h-4 text-purple-500" /> Promoção (Roxo)
                                </div>
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label>Texto do Anúncio</Label>
                    <Textarea
                        placeholder="Ex: Estamos em manutenção programada das 02h às 04h."
                        value={text}
                        onChange={e => setText(e.target.value)}
                        className="min-h-[100px]"
                    />
                </div>

                <Button onClick={handleSave} disabled={loading} className="w-full">
                    {loading ? "Salvando..." : "Salvar Alterações"}
                </Button>
            </CardContent>
        </Card>
    );
}
