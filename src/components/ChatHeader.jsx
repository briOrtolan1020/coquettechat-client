import { Users, Image as ImageIcon, Paperclip } from 'lucide-react';

export default function ChatHeader({ chat }) {
  if (!chat) {
    return (
      <div className="flex h-20 items-center justify-center border-b border-white/60 bg-white/50 text-ink/60">
        Seleccioná un chat para empezar ✨
      </div>
    );
  }

  return (
    <div className="flex h-20 items-center justify-between border-b border-white/60 bg-white/50 px-6 backdrop-blur-xl">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-lavender text-plum shadow-soft">
          {chat.type === 'group' ? <Users size={20} /> : chat.name.slice(0, 1).toUpperCase()}
        </div>
        <div>
          <h2 className="text-lg font-semibold text-ink">{chat.name}</h2>
          <p className="text-sm text-ink/55">
            {chat.type === 'group'
              ? `${chat.members.length} integrantes`
              : 'Chat privado'}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 text-ink/45">
        <ImageIcon size={18} />
        <Paperclip size={18} />
      </div>
    </div>
  );
}
