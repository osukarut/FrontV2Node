import { ShieldCheck, FileText, Cookie, HelpCircle, Truck, Award, Scale, Info, Shield } from 'lucide-react';

const iconMap: Record<string, React.ElementType> = {
    shield: Shield,
    shieldCheck: ShieldCheck,
    fileText: FileText,
    cookie: Cookie,
    help: HelpCircle,
    truck: Truck,
    award: Award,
    scale: Scale,
    info: Info
};

interface LegalContentProps {
    title: string;
    lastUpdated: string;
    children: React.ReactNode;
    layout?: string;
    iconName?: string;
}

export function LegalContent({ title, lastUpdated, children, layout, iconName }: LegalContentProps) {
    const Icon = iconName ? (iconMap[iconName] || FileText) : FileText;
    if (layout === 'athena') {
        return (
            <div className="bg-white min-h-screen py-24">
                <div className="container mx-auto px-6 max-w-3xl">
                    <div className="space-y-4 mb-20 text-center">
                        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-pink-600">Legal_Notice</span>
                        <h1 className="text-6xl font-serif italic text-slate-900 tracking-tighter">{title}.</h1>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Registry_Update: {lastUpdated}</p>
                    </div>

                    <div className="prose prose-pink max-w-none 
                        prose-headings:font-serif prose-headings:italic prose-headings:text-slate-900
                        prose-p:text-slate-600 prose-p:leading-relaxed prose-p:font-light
                        prose-strong:font-black prose-strong:text-slate-900
                        prose-li:text-slate-600">
                        {children}
                    </div>
                </div>
            </div>
        );
    }

    if (layout === 'vektor') {
        return (
            <div className="bg-[#050505] text-white min-h-screen font-mono py-24">
                <div className="container mx-auto px-10 max-w-4xl">
                    <div className="flex items-center gap-6 mb-20 border-l-4 border-blue-600 pl-8 py-4 bg-white/5">
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-[10px] text-blue-500 font-black uppercase tracking-widest">
                                <Icon className="h-4 w-4" /> [Policy_Type: {title.toUpperCase()}]
                            </div>
                            <h1 className="text-5xl font-black italic uppercase tracking-tighter text-blue-50">Content_Policy</h1>
                            <p className="text-[10px] text-slate-600 uppercase tracking-tighter italic">Version_Control: 1.0.2 | Last_Access: {lastUpdated}</p>
                        </div>
                    </div>

                    <div className="space-y-12 text-slate-400 text-sm leading-relaxed 
                        [&_h2]:text-blue-400 [&_h2]:font-black [&_h2]:uppercase [&_h2]:italic [&_h2]:tracking-tighter [&_h2]:text-xl [&_h2]:mb-4
                        [&_strong]:text-blue-100 [&_strong]:font-black
                        [&_ul]:list-square [&_ul]:pl-6 [&_li]:mb-2">
                        {children}
                    </div>
                </div>
            </div>
        );
    }

    // Default Layout
    return (
        <div className="min-h-screen bg-slate-50 py-16">
            <div className="container mx-auto px-4 max-w-4xl">
                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-10 md:p-16">
                        <div className="flex items-center gap-4 mb-10">
                            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
                                <Icon className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-black text-slate-900 tracking-tight">{title}</h1>
                                <p className="text-slate-400 text-xs mt-1 italic">Última actualización: {lastUpdated}</p>
                            </div>
                        </div>
                        <div className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-headings:font-bold prose-p:text-slate-600 prose-strong:text-slate-900">
                            {children}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
