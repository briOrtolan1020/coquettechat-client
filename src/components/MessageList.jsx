export default function MessageList({ messages, currentUserId }) {
  if (!messages.length) {
    return (
      <div className="flex flex-1 items-center justify-center text-center text-ink/50">
        <div>
          <p className="text-xl font-semibold">Todavía no hay mensajes</p>
          <p className="mt-2 text-sm">Mandá el primero y estrená el chat 💌</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-5">
      <div className="space-y-4">
        {messages.map((message) => {
          const mine = message.userId === currentUserId;
          const image = message.fileType?.startsWith('image/');

          return (
            <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[68%] rounded-[28px] px-4 py-3 shadow-soft ${mine ? 'bg-candy text-white' : 'bg-white text-ink'}`}>
                {!mine && <p className="mb-1 text-xs font-semibold opacity-75">{message.userName}</p>}
                {message.content && <p className="whitespace-pre-wrap text-sm leading-6">{message.content}</p>}

                {message.fileUrl && (
                  <div className={`${message.content ? 'mt-3' : ''}`}>
                    {image ? (
                      <a href={message.fileUrl} target="_blank" rel="noreferrer">
                        <img
                          src={message.fileUrl}
                          alt={message.fileName || 'Imagen'}
                          className="max-h-64 rounded-2xl object-cover"
                        />
                      </a>
                    ) : (
                      <a
                        href={message.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={`inline-flex rounded-2xl px-3 py-2 text-sm font-medium ${mine ? 'bg-white/20 text-white' : 'bg-lavender text-plum'}`}
                      >
                        📎 {message.fileName}
                      </a>
                    )}
                  </div>
                )}

                <div className={`mt-2 text-[11px] ${mine ? 'text-white/75' : 'text-ink/45'}`}>
                  {new Date(message.createdAt).toLocaleString([], {
                    hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit'
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
