import React, { useEffect, useMemo, useRef, useState } from "react";
import { io } from "socket.io-client";
import UserSelectorModal from "./components/UserSelectorModal";
import { PRESET_USERS } from "./data/presetUsers";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  "https://coquettechat-server.onrender.com";

const GROUP_CHAT_ID = "group:oficina";

const QUICK_EMOJIS = [
  "😊",
  "😂",
  "😍",
  "🥰",
  "😘",
  "💕",
  "💖",
  "❤️",
  "🔥",
  "✨",
  "🙌",
  "👍",
  "👌",
  "🥺",
  "😎",
  "🤍",
  "🎉",
  "💅",
  "😅",
  "😭",
  "😡",
  "😴",
  "🤭",
  "🤔",
  "👏",
  "💘",
  "🌸",
  "🫶",
];

function buildPrivateChatId(userA, userB) {
  return ["private", userA, userB].sort().join(":");
}

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeChat, setActiveChat] = useState({ type: "group", id: GROUP_CHAT_ID });
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const [unreadByChat, setUnreadByChat] = useState({});
  const [uploading, setUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [viewerImage, setViewerImage] = useState(null);

  const socketRef = useRef(null);
  const bottomRef = useRef(null);
  const imageInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const emojiPickerRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem("coquettechat_user");
    if (saved) {
      setCurrentUser(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setViewerImage(null);
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (!currentUser) return;

    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }

    const socket = io(SERVER_URL, {
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("register_user", currentUser.id);
    });

    socket.on("connect_error", (err) => {
      console.error("Error conectando socket:", err);
      setErrorMessage("No se pudo conectar con el servidor.");
    });

    socket.on("initial_state", (state) => {
      setMessages(state.messages || []);
      setUnreadByChat(state.unread || {});
    });

    socket.on("presence_update", ({ onlineUserIds = [] }) => {
      setOnlineUserIds(onlineUserIds);
    });

    socket.on("new_message", (incomingMessage) => {
      setMessages((prev) => [...prev, incomingMessage]);

      const isMine = incomingMessage.from === currentUser.id;
      const isCurrentChat = incomingMessage.chatId === activeChat.id;

      if (!isMine && !isCurrentChat) {
        setUnreadByChat((prev) => ({
          ...prev,
          [incomingMessage.chatId]: (prev[incomingMessage.chatId] || 0) + 1,
        }));

        if ("Notification" in window && Notification.permission === "granted") {
          const author = PRESET_USERS.find((u) => u.id === incomingMessage.from);
          const text = incomingMessage.text
            ? incomingMessage.text
            : incomingMessage.attachment?.type === "image"
            ? "te envió una imagen"
            : "te envió un archivo";

          new Notification("CoquetteChat", {
            body: `${author?.nombre || "Alguien"} ${text}`,
          });
        }
      }
    });

    socket.on("read_updated", ({ chatId, userId }) => {
      if (userId === currentUser.id) {
        setUnreadByChat((prev) => ({
          ...prev,
          [chatId]: 0,
        }));
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [currentUser, activeChat.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeChat]);

  useEffect(() => {
    if (!currentUser || !socketRef.current) return;

    socketRef.current.emit("mark_read", {
      userId: currentUser.id,
      chatId: activeChat.id,
    });

    setUnreadByChat((prev) => ({
      ...prev,
      [activeChat.id]: 0,
    }));
  }, [activeChat, currentUser]);

  const getUserById = (id) => PRESET_USERS.find((u) => u.id === id);

  const handleSelectUser = (user) => {
    localStorage.setItem("coquettechat_user", JSON.stringify(user));
    setCurrentUser(user);
    setActiveChat({ type: "group", id: GROUP_CHAT_ID });
    setShowEmojiPicker(false);
  };

  const handleChangeUser = () => {
    localStorage.removeItem("coquettechat_user");
    setCurrentUser(null);
    setMessages([]);
    setUnreadByChat({});
    setOnlineUserIds([]);
    setShowEmojiPicker(false);
    setViewerImage(null);
  };

  const privateChats = useMemo(() => {
    if (!currentUser) return [];
    return PRESET_USERS.filter((u) => u.id !== currentUser.id).map((u) => ({
      id: buildPrivateChatId(currentUser.id, u.id),
      type: "private",
      user: u,
    }));
  }, [currentUser]);

  const visibleMessages = useMemo(() => {
    return messages.filter((msg) => msg.chatId === activeChat.id);
  }, [messages, activeChat]);

  const activeChatTitle = useMemo(() => {
    if (!currentUser) return "";
    if (activeChat.type === "group") return "Grupo Oficina 💕";

    const otherUser = privateChats.find((c) => c.id === activeChat.id)?.user;
    return otherUser ? `Chat con ${otherUser.nombre}` : "Chat privado";
  }, [activeChat, privateChats, currentUser]);

  const activePrivateUser = useMemo(() => {
    if (activeChat.type !== "private") return null;
    return privateChats.find((c) => c.id === activeChat.id)?.user || null;
  }, [activeChat, privateChats]);

  const handleEmojiClick = (emoji) => {
    setMessage((prev) => prev + emoji);
  };

  const openImageViewer = (attachment) => {
    if (!attachment?.url) return;
    setViewerImage({
      url: attachment.url,
      fileName: attachment.fileName || "imagen",
    });
  };

  const closeImageViewer = () => {
    setViewerImage(null);
  };

  const sendMessage = async ({ text = "", attachment = null }) => {
    if (!currentUser || !socketRef.current) return;

    const trimmed = text.trim();
    if (!trimmed && !attachment) return;

    const payload =
      activeChat.type === "group"
        ? {
            from: currentUser.id,
            chatType: "group",
            text: trimmed,
            attachment,
          }
        : {
            from: currentUser.id,
            to: activePrivateUser.id,
            chatType: "private",
            text: trimmed,
            attachment,
          };

    socketRef.current.emit("send_message", payload);
    setMessage("");
    setErrorMessage("");
    setShowEmojiPicker(false);
  };

  const handleSendClick = async () => {
    await sendMessage({ text: message });
  };

  const handleKeyDown = async (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      await handleSendClick();
    }
  };

  const handleUploadFile = async (file) => {
    if (!file) return;

    try {
      setUploading(true);
      setErrorMessage("");

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${SERVER_URL}/upload`, {
        method: "POST",
        body: formData,
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        throw new Error("El servidor no devolvió un JSON válido.");
      }

      if (!response.ok) {
        throw new Error(data?.error || `Error HTTP ${response.status}`);
      }

      if (!data?.ok || !data?.attachment) {
        throw new Error("La subida no devolvió un adjunto válido.");
      }

      await sendMessage({
        attachment: data.attachment,
      });
    } catch (error) {
      console.error("Error subiendo archivo:", error);
      setErrorMessage(error.message || "Error subiendo archivo.");
      alert(`No se pudo adjuntar: ${error.message || "error desconocido"}`);
    } finally {
      setUploading(false);
    }
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      await handleUploadFile(file);
    }
    e.target.value = "";
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      await handleUploadFile(file);
    }
    e.target.value = "";
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files || []);
    if (!files.length) return;

    await handleUploadFile(files[0]);
  };

  const renderMessageContent = (msg, isMine) => {
    if (msg.text) {
      return <div className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</div>;
    }

    if (msg.attachment?.type === "image") {
      return (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => openImageViewer(msg.attachment)}
            className="block w-full overflow-hidden rounded-2xl"
            title="Abrir imagen"
          >
            <img
              src={msg.attachment.url}
              alt={msg.attachment.fileName}
              className="max-h-80 w-full rounded-2xl object-cover transition hover:scale-[1.01] hover:opacity-95"
            />
          </button>

          <div className="flex items-center justify-between gap-3">
            <div className={`truncate text-xs ${isMine ? "text-pink-100" : "text-neutral-500"}`}>
              {msg.attachment.fileName}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openImageViewer(msg.attachment)}
                className={`rounded-xl px-3 py-1 text-xs font-medium transition ${
                  isMine
                    ? "bg-pink-300 text-white hover:bg-pink-200"
                    : "bg-pink-100 text-pink-600 hover:bg-pink-200"
                }`}
              >
                Ver
              </button>

              <a
                href={msg.attachment.url}
                download={msg.attachment.fileName}
                target="_blank"
                rel="noreferrer"
                className={`rounded-xl px-3 py-1 text-xs font-medium no-underline transition ${
                  isMine
                    ? "bg-pink-300 text-white hover:bg-pink-200"
                    : "bg-pink-100 text-pink-600 hover:bg-pink-200"
                }`}
              >
                ⬇ Descargar
              </a>
            </div>
          </div>
        </div>
      );
    }

    if (msg.attachment?.type === "file") {
      return (
        <a
          href={msg.attachment.url}
          download={msg.attachment.fileName}
          target="_blank"
          rel="noreferrer"
          className={`block rounded-2xl border px-3 py-3 no-underline transition ${
            isMine
              ? "border-pink-300 bg-pink-400 text-white hover:bg-pink-300"
              : "border-pink-100 bg-pink-50 text-neutral-700 hover:bg-pink-100"
          }`}
        >
          <div className="font-semibold">📎 {msg.attachment.fileName}</div>
          <div className={`mt-1 text-xs ${isMine ? "text-pink-100" : "text-neutral-500"}`}>
            {formatFileSize(msg.attachment.size)} · click para descargar
          </div>
        </a>
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-rose-50 to-fuchsia-100 text-neutral-800">
      {!currentUser && <UserSelectorModal onSelect={handleSelectUser} />}

      {currentUser && (
        <div className="flex min-h-screen">
          <aside className="w-[340px] border-r border-pink-200 bg-white/70 p-4 backdrop-blur-xl">
            <div className="rounded-[28px] border border-pink-100 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-pink-100 text-3xl shadow-sm">
                  {currentUser.avatar}
                </div>

                <div>
                  <h1 className="text-xl font-bold text-pink-600">{currentUser.nombre}</h1>
                  <p className="text-sm text-neutral-500">Conectada</p>
                </div>
              </div>

              <button
                onClick={handleChangeUser}
                className="mt-4 w-full rounded-2xl bg-pink-500 px-4 py-2.5 font-medium text-white transition hover:bg-pink-600"
              >
                Cambiar perfil
              </button>
            </div>

            <div className="mt-4 rounded-[28px] border border-pink-100 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-neutral-700">Chats</h2>
                <span className="rounded-full bg-pink-100 px-3 py-1 text-xs font-medium text-pink-600">
                  Interno
                </span>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => {
                    setActiveChat({ type: "group", id: GROUP_CHAT_ID });
                    setShowEmojiPicker(false);
                  }}
                  className={`w-full rounded-2xl border p-3 text-left transition ${
                    activeChat.id === GROUP_CHAT_ID
                      ? "border-pink-300 bg-gradient-to-r from-pink-50 to-rose-50"
                      : "border-pink-100 bg-white hover:bg-pink-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-pink-600">Grupo Oficina 💬</div>
                      <div className="text-sm text-neutral-500">Chat general de todas</div>
                    </div>

                    {!!unreadByChat[GROUP_CHAT_ID] && (
                      <span className="rounded-full bg-pink-500 px-2 py-1 text-xs font-semibold text-white">
                        {unreadByChat[GROUP_CHAT_ID]}
                      </span>
                    )}
                  </div>
                </button>

                {privateChats.map((chat) => {
                  const isOnline = onlineUserIds.includes(chat.user.id);
                  const unread = unreadByChat[chat.id] || 0;

                  return (
                    <button
                      key={chat.id}
                      onClick={() => {
                        setActiveChat({ type: "private", id: chat.id });
                        setShowEmojiPicker(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-2xl px-3 py-3 text-left transition ${
                        activeChat.id === chat.id ? "bg-pink-100" : "bg-pink-50 hover:bg-pink-100"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl shadow-sm">
                          {chat.user.avatar}
                          <span
                            className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white ${
                              isOnline ? "bg-green-500" : "bg-gray-300"
                            }`}
                          />
                        </div>

                        <div>
                          <div className="font-medium text-neutral-700">{chat.user.nombre}</div>
                          <div className="text-sm text-neutral-500">
                            {isOnline ? "En línea" : "Desconectada"}
                          </div>
                        </div>
                      </div>

                      {!!unread && (
                        <span className="rounded-full bg-pink-500 px-2 py-1 text-xs font-semibold text-white">
                          {unread}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          <main className="flex flex-1 flex-col p-5">
            <div className="flex h-full flex-col rounded-[32px] border border-pink-100 bg-white/85 shadow-sm backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-pink-100 px-6 py-4">
                <div>
                  <h2 className="text-2xl font-bold text-pink-500">{activeChatTitle}</h2>
                  <p className="text-sm text-neutral-500">
                    {activeChat.type === "group"
                      ? "Todas conectadas al espacio general"
                      : activePrivateUser
                      ? `Conversación privada con ${activePrivateUser.nombre}`
                      : ""}
                  </p>
                </div>

                <div className="rounded-full bg-pink-100 px-4 py-2 text-sm font-medium text-pink-600">
                  {activeChat.type === "group" ? "Grupo" : "Privado"}
                </div>
              </div>

              {errorMessage && (
                <div className="mx-6 mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {errorMessage}
                </div>
              )}

              <div
                className={`flex-1 overflow-y-auto bg-gradient-to-b from-rose-50/60 to-pink-50/40 px-6 py-6 ${
                  isDragging ? "ring-4 ring-pink-300 ring-inset" : ""
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                }}
                onDrop={handleDrop}
              >
                <div className="space-y-4">
                  {visibleMessages.map((msg) => {
                    const author = getUserById(msg.from);
                    const isMine = msg.from === currentUser.id;

                    return (
                      <div key={msg.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                        <div
                          className={`max-w-[70%] rounded-[24px] px-4 py-3 shadow-sm ${
                            isMine
                              ? "bg-pink-500 text-white"
                              : "border border-pink-100 bg-white text-neutral-800"
                          }`}
                        >
                          {!isMine && (
                            <div className="mb-1 text-sm font-semibold text-pink-500">
                              {author?.avatar} {author?.nombre}
                            </div>
                          )}

                          {renderMessageContent(msg, isMine)}

                          <div
                            className={`mt-2 text-right text-xs ${
                              isMine ? "text-pink-100" : "text-neutral-400"
                            }`}
                          >
                            {msg.time}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  <div ref={bottomRef} />
                </div>
              </div>

              <div className="border-t border-pink-100 bg-white px-5 py-4">
                <div className="relative" ref={emojiPickerRef}>
                  {showEmojiPicker && (
                    <div className="absolute bottom-[72px] left-0 z-50 w-[320px] rounded-3xl border border-pink-200 bg-white p-3 shadow-xl">
                      <div className="mb-2 text-sm font-semibold text-pink-500">Emojis</div>
                      <div className="flex max-h-48 flex-wrap gap-2 overflow-y-auto">
                        {QUICK_EMOJIS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => handleEmojiClick(emoji)}
                            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-pink-50 text-xl transition hover:bg-pink-100"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageSelect}
                    />

                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      onChange={handleFileSelect}
                    />

                    <button
                      type="button"
                      onClick={() => setShowEmojiPicker((prev) => !prev)}
                      className="rounded-2xl bg-pink-100 px-4 py-3 text-pink-600 transition hover:bg-pink-200 disabled:opacity-50"
                      title="Emojis"
                      disabled={uploading}
                    >
                      😊
                    </button>

                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="rounded-2xl bg-pink-100 px-4 py-3 text-pink-600 transition hover:bg-pink-200 disabled:opacity-50"
                      title="Adjuntar imagen"
                      disabled={uploading}
                    >
                      🖼️
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-2xl bg-pink-100 px-4 py-3 text-pink-600 transition hover:bg-pink-200 disabled:opacity-50"
                      title="Adjuntar archivo"
                      disabled={uploading}
                    >
                      📎
                    </button>

                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={uploading ? "Subiendo archivo..." : "Escribí un mensaje..."}
                      rows={1}
                      className="max-h-32 min-h-[52px] flex-1 resize-none rounded-2xl border border-pink-200 bg-pink-50 px-4 py-3 outline-none transition focus:border-pink-400 focus:bg-white"
                      disabled={uploading}
                    />

                    <button
                      type="button"
                      onClick={handleSendClick}
                      className="rounded-2xl bg-pink-500 px-5 py-3 font-medium text-white transition hover:bg-pink-600 disabled:opacity-60"
                      disabled={uploading}
                    >
                      Enviar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      )}

      {viewerImage && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 p-4"
          onClick={closeImageViewer}
        >
          <button
            type="button"
            onClick={closeImageViewer}
            className="absolute right-4 top-4 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-white/20"
          >
            ✕ Cerrar
          </button>

          <a
            href={viewerImage.url}
            download={viewerImage.fileName}
            target="_blank"
            rel="noreferrer"
            className="absolute left-4 top-4 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white no-underline backdrop-blur transition hover:bg-white/20"
            onClick={(e) => e.stopPropagation()}
          >
            ⬇ Descargar
          </a>

          <div
            className="flex max-h-full max-w-6xl flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={viewerImage.url}
              alt={viewerImage.fileName}
              className="max-h-[80vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />

            <div className="rounded-full bg-white/10 px-4 py-2 text-sm text-white backdrop-blur">
              {viewerImage.fileName}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}