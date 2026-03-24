import { useState } from 'react';

export default function GroupModal({ open, users, onClose, onCreate }) {
  const [name, setName] = useState('');
  const [selected, setSelected] = useState([]);

  if (!open) return null;

  const toggle = (userId) => {
    setSelected((prev) => prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]);
  };

  const submit = async (e) => {
    e.preventDefault();
    await onCreate({ name, memberIds: selected });
    setName('');
    setSelected([]);
  };

  return (
    <div className="modal-shell">
      <form className="modal-card" onSubmit={submit}>
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-xl font-semibold text-ink">Crear grupo</h3>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cerrar</button>
        </div>

        <input
          className="input mb-4"
          placeholder="Nombre del grupo"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
          {users.map((user) => (
            <label key={user.id} className="flex cursor-pointer items-center justify-between rounded-3xl bg-rosecream px-4 py-3">
              <div>
                <p className="font-semibold text-ink">{user.name}</p>
                <p className="text-sm text-ink/55">{user.email}</p>
              </div>
              <input
                type="checkbox"
                checked={selected.includes(user.id)}
                onChange={() => toggle(user.id)}
                className="h-5 w-5 accent-pink-500"
              />
            </label>
          ))}
        </div>

        <button className="btn btn-primary mt-5 w-full">Crear grupo</button>
      </form>
    </div>
  );
}
