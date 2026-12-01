import { answerFromVault } from "../services/chat.service.js";
import { checkChatRateLimit } from "../middlewares/rateLimitMiddleware.js";
import { authenticateAccessToken } from "../middlewares/auth.middleware.js";

const getCookieToken = (cookieHeader) => {
  const cookies = Object.fromEntries(
    (cookieHeader || "")
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const separator = part.indexOf("=");
        return separator === -1
          ? [part, ""]
          : [part.slice(0, separator), part.slice(separator + 1)];
      }),
  );
  return cookies.accessToken || cookies.token;
};

const getSocketToken = (socket, payload) =>
  payload?.token ||
  socket.handshake.auth?.token ||
  getCookieToken(socket.handshake.headers.cookie);

export const configureChatSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const { user } = await authenticateAccessToken(getSocketToken(socket));
      socket.data.user = user;
      next();
    } catch (error) {
      next(new Error(error.statusCode === 401 ? error.message : "Socket authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("chat:ask", async (payload, acknowledge) => {
      if (typeof acknowledge !== "function") return;

      try {
        const { user } = await authenticateAccessToken(getSocketToken(socket, payload));
        const limit = await checkChatRateLimit(user._id.toString());
        if (!limit.allowed) {
          const error = new Error("Too many chat requests. Please try again later.");
          error.statusCode = 429;
          error.retryAfter = limit.retryAfter;
          throw error;
        }

        const data = await answerFromVault({
          user,
          question: payload?.question,
        });
        acknowledge({ success: true, data });
      } catch (error) {
        if (!error.statusCode || error.statusCode >= 500) {
          console.error("Chat socket request failed:", error.message);
        }
        const pineconeError = error.message?.startsWith("Pinecone document ");
        acknowledge({
          success: false,
          message:
            error.statusCode && error.statusCode < 500
              ? error.message
              : pineconeError
                ? `Vault search index error: ${error.message}`
                : "Raven couldn't search your vault. Please try again.",
          ...(error.retryAfter ? { retryAfter: error.retryAfter } : {}),
        });
      }
    });
  });
};
