export default function ContactsModal({ open, users, onClose, onStartDirect }) {
  if (!open) return null;

  return (
    <div className="modal-shell">
      <div className="modal-card">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-xl font-semibold text-ink">Nuevo chat</h3>
          <button className="btn btn-ghost" onClick={onClose}>Cerrar</button>
        </div>

        <div className="space-y-3">
          {users.map((user) => (
            <button
              key={user.id}
              className="flex w-full items-center justify-between rounded-3xl bg-rosecream px-4 py-3 text-left hover:bg-white"
              onClick={() => onStartDirect(user.id)}
            >
              <div>
                <p className="font-semibold text-ink">{user.name}</p>
                <p className="text-sm text-ink/55">{user.email}</p>
              </div>
              <span className="text-candy">Abrir</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
