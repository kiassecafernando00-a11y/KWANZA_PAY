import { getSystemConfig } from "@/app/actions/admin-settings";
import { SettingsForm } from "./settings-form";
import { Settings } from "lucide-react";

export default async function AdminSettingsPage() {
    const config = await getSystemConfig();

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center">
                        <Settings className="mr-3 h-8 w-8 text-slate-600" />
                        Definições do Sistema
                    </h1>
                    <p className="text-slate-500 mt-2">
                        Gerencie taxas, limites e configurações globais da plataforma KwanzaPay.
                    </p>
                </div>
            </div>

            <SettingsForm initialConfig={config} />
        </div>
    );
}
