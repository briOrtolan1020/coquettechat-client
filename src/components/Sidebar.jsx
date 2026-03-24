import { MessageCircle, Plus, Users, LogOut } from 'lucide-react';

export default function Sidebar({
  currentUser,
  chats,
  selectedChatId,
  onSelectChat,
  onOpenContacts,
  onOpenGroup,
  onLogout
}) {
  return (
    <aside className="flex h-full w-[340px] flex-col border-r border-white/60 bg-white/60 backdrop-blur-xl">
      <div className="border-b border-white/70 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-candy text-lg font-bold text-white shadow-soft">
            {currentUser.name.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-ink">{currentUser.name}</p>
            <p className="truncate text-sm text-ink/60">{currentUser.email}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button className="btn btn-secondary" onClick={onOpenContacts}>
            <Plus size={16} /> Nuevo chat
          </button>
          <button className="btn btn-secondary" onClick={onOpenGroup}>
            <Users size={16} /> Grupo
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-[0.3em] text-ink/45">Chats</p>

        <div className="space-y-2">
          {chats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => onSelectChat(chat)}
              className={`w-full rounded-3xl p-3 text-left transition ${selectedChatId === chat.id ? 'bg-white shadow-soft' : 'hover:bg-white/60'}`}
            >
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-lavender text-plum">
                  {chat.type === 'group' ? <Users size={18} /> : <MessageCircle size={18} />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-semibold text-ink">{chat.name}</p>
                    {chat.lastMessage?.createdAt && (
                      <span className="text-xs text-ink/45">
                        {new Date(chat.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-sm text-ink/55">
                    {chat.lastMessage?.content || chat.lastMessage?.fileName || 'Todavía no hay mensajes'}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-white/70 p-4">
        <button className="btn btn-ghost w-full justify-center" onClick={onLogout}>
          <LogOut size={16} /> Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
