import { ChatInbox } from "./chat-inbox";
import { getAdminChats } from "@/app/actions/chat";
import { ensureAdmin } from "@/app/actions/admin";

export default async function AdminChatPage() {
    await ensureAdmin();
    const chats = await getAdminChats();

    return (
        <div className="h-full">
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-6">Suporte ao Cliente</h1>
            <ChatInbox initialChats={chats} />
        </div>
    );
}
