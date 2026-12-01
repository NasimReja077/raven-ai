import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { io } from "socket.io-client";
import api from "../../../lib/axios.instance";

const socketOrigin = () => new URL(api.defaults.baseURL, window.location.origin).origin;

export const useAskRaven = () => {
  const socketRef = useRef(null);
  const [connectionStatus, setConnectionStatus] = useState("connecting");

  useEffect(() => {
    const socket = io(socketOrigin(), {
      autoConnect: false,
      withCredentials: true,
      auth: (callback) => {
        callback({ token: window.__accessToken || undefined });
      },
    });
    socketRef.current = socket;

    socket.on("connect", () => setConnectionStatus("connected"));
    socket.on("disconnect", () => setConnectionStatus("disconnected"));
    socket.on("connect_error", () => setConnectionStatus("error"));
    socket.connect();

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const askRaven = useMutation({
    mutationFn: (question) =>
      new Promise((resolve, reject) => {
        const socket = socketRef.current;
        if (!socket?.connected) {
          reject(new Error("Raven is reconnecting. Please try again in a moment."));
          return;
        }

        socket.timeout(90000).emit(
          "chat:ask",
          { question, token: window.__accessToken || undefined },
          (timeoutError, response) => {
            if (timeoutError) {
              reject(new Error("Raven took too long to respond. Please try again."));
            } else if (!response?.success) {
              reject(new Error(response?.message || "Raven couldn't answer that question."));
            } else {
              resolve(response.data);
            }
          },
        );
      }),
  });

  return { askRaven, connectionStatus };
};
