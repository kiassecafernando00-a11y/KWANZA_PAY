import { AlertTriangle, Info, Megaphone } from "lucide-react";

export function AnnouncementBar({ announcement }: { announcement: any }) {
    if (!announcement || !announcement.active) return null;

    const typeStyles = {
        INFO: "bg-blue-600 text-white",
        WARNING: "bg-amber-500 text-black",
        PROMO: "bg-purple-600 text-white animate-pulse"
    };

    const icons = {
        INFO: <Info className="w-4 h-4" />,
        WARNING: <AlertTriangle className="w-4 h-4" />,
        PROMO: <Megaphone className="w-4 h-4" />
    };

    const style = typeStyles[announcement.type as keyof typeof typeStyles] || typeStyles.INFO;
    const Icon = icons[announcement.type as keyof typeof icons] || icons.INFO;

    return (
        <div className={`w-full py-2 px-4 flex items-center justify-center gap-2 text-sm font-bold text-center ${style}`}>
            {Icon}
            <span>{announcement.text}</span>
        </div>
    );
}
