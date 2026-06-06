'use client';

import { io, Socket } from 'socket.io-client';
import type { ServerToClientEvents, ClientToServerEvents } from '@spurmart/shared';

type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socket: AppSocket | null = null;

export function getSocket(sessionId?: string): AppSocket {
  if (!socket || !socket.connected) {
    const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL ?? 'http://localhost:4000';
    socket = io(SOCKET_URL, {
      auth: sessionId ? { sessionId } : {},
      transports: ['websocket', 'polling'],
      autoConnect: true,
    }) as AppSocket;
  }
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
