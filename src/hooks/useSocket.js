import { useEffect, useMemo } from 'react';
import { io } from 'socket.io-client';
import { API_URL } from '../lib/config';

export function useSocket(token, onMessage) {
  const socket = useMemo(() => {
    if (!token) return null;
    return io(API_URL, {
      autoConnect: true,
      auth: { token }
    });
  }, [token]);

  useEffect(() => {
    if (!socket) return;

    socket.on('message:new', onMessage);
    return () => {
      socket.off('message:new', onMessage);
      socket.disconnect();
    };
  }, [socket, onMessage]);

  return socket;
}
