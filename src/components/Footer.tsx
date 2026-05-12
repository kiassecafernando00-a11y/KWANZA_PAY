import { Facebook, Instagram, Linkedin, Mail, Phone, MapPin } from "lucide-react";
import Link from "next/link";

export function Footer({ config }: { config: any }) {
    if (!config) return null;

    return (
        <footer className="border-t border-white/10 bg-slate-900/50 pt-16 pb-8 text-slate-400 mt-20">
            <div className="container mx-auto px-6 grid md:grid-cols-4 gap-10 mb-12">
                {/* Brand */}
                <div className="space-y-4">
                    <h3 className="text-2xl font-bold text-white">
                        {config.platformName || "KwanzaPay"}
                    </h3>
                    <p className="text-sm leading-relaxed">
                        A plataforma financeira mais moderna de Angola. Conectando você ao mundo com segurança e rapidez.
                    </p>
                </div>

                {/* Contacts */}
                <div className="space-y-4">
                    <h4 className="font-bold text-white uppercase tracking-wider text-sm">Contatos</h4>
                    <ul className="space-y-3 text-sm">
                        <li className="flex items-center gap-2">
                            <Mail className="w-4 h-4" />
                            <a href={`mailto:${config.supportEmail}`} className="hover:text-white">{config.supportEmail}</a>
                        </li>
                        <li className="flex items-center gap-2">
                            <Phone className="w-4 h-4" />
                            <span>{config.footerPhone}</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <MapPin className="w-4 h-4 mt-1" />
                            <span>{config.footerAddress}</span>
                        </li>
                    </ul>
                </div>

                {/* Links */}
                <div className="space-y-4">
                    <h4 className="font-bold text-white uppercase tracking-wider text-sm">Legal</h4>
                    <ul className="space-y-3 text-sm">
                        <li><Link href="/terms" className="hover:text-white">Termos de Uso</Link></li>
                        <li><Link href="/privacy" className="hover:text-white">Privacidade</Link></li>
                        <li><Link href="/fees" className="hover:text-white">Taxas e Limites</Link></li>
                    </ul>
                </div>

                {/* Socials */}
                <div className="space-y-4">
                    <h4 className="font-bold text-white uppercase tracking-wider text-sm">Redes Sociais</h4>
                    <div className="flex gap-4">
                        {config.facebookUrl && (
                            <a href={config.facebookUrl} target="_blank" className="p-2 bg-white/5 rounded-full hover:bg-white/20 hover:text-white transition-colors">
                                <Facebook className="w-5 h-5" />
                            </a>
                        )}
                        {config.instagramUrl && (
                            <a href={config.instagramUrl} target="_blank" className="p-2 bg-white/5 rounded-full hover:bg-white/20 hover:text-white transition-colors">
                                <Instagram className="w-5 h-5" />
                            </a>
                        )}
                        {config.linkedinUrl && (
                            <a href={config.linkedinUrl} target="_blank" className="p-2 bg-white/5 rounded-full hover:bg-white/20 hover:text-white transition-colors">
                                <Linkedin className="w-5 h-5" />
                            </a>
                        )}
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 pt-8 border-t border-white/5 text-center text-xs text-slate-600">
                &copy; {new Date().getFullYear()} {config.platformName}. Todos os direitos reservados. Feito com ❤️ em Angola.
            </div>
        </footer>
    );
}
