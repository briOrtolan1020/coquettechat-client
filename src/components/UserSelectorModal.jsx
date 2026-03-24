import React from "react";
import { PRESET_USERS } from "../data/presetUsers";

export default function UserSelectorModal({ onSelect }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-[28px] border border-pink-100 bg-white/95 p-6 shadow-2xl">
        <div className="mb-6 text-center">
          <h2 className="text-3xl font-bold text-pink-500">CoquetteChat</h2>
          <p className="mt-2 text-sm text-neutral-500">
            Elegí tu perfil para entrar
          </p>
        </div>

        <div className="space-y-3">
          {PRESET_USERS.map((user) => (
            <button
              key={user.id}
              onClick={() => onSelect(user)}
              className="flex w-full items-center gap-4 rounded-2xl border border-pink-100 bg-gradient-to-r from-pink-50 to-rose-50 px-4 py-3 text-left shadow-sm transition hover:scale-[1.01] hover:border-pink-200 hover:shadow-md"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl shadow-sm">
                {user.avatar}
              </div>

              <div>
                <div className="text-base font-semibold text-neutral-800">
                  {user.nombre}
                </div>
                <div className="text-sm text-neutral-500">
                  Entrar como {user.nombre}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}