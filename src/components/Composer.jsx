import { useRef, useState } from 'react';
import { ImagePlus, Paperclip, SendHorizonal } from 'lucide-react';

export default function Composer({ disabled, onSend }) {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const inputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() && !file) return;
    await onSend({ text, file });
    setText('');
    setFile(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <form onSubmit={handleSubmit} className="border-t border-white/60 bg-white/50 p-4 backdrop-blur-xl">
      {file && (
        <div className="mb-3 inline-flex items-center rounded-full bg-lavender px-4 py-2 text-sm text-plum">
          Adjuntado: {file.name}
        </div>
      )}
      <div className="flex items-center gap-3">
        <label className="btn btn-ghost cursor-pointer">
          <Paperclip size={18} />
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </label>

        <label className="btn btn-ghost cursor-pointer">
          <ImagePlus size={18} />
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </label>

        <input
          className="input flex-1"
          placeholder={disabled ? 'Elegí un chat...' : 'Escribí un mensaje lindo...'}
          value={text}
          disabled={disabled}
          onChange={(e) => setText(e.target.value)}
        />

        <button className="btn btn-primary" disabled={disabled}>
          <SendHorizonal size={18} /> Enviar
        </button>
      </div>
    </form>
  );
}
