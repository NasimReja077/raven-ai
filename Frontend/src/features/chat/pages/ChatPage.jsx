import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RiBookOpenLine, RiChat3Line, RiSendPlaneFill, RiSparkling2Line } from "react-icons/ri";
import { Button } from "@/components/ui/button";
import { useAskRaven } from "../hooks/useChat";

const SUGGESTIONS = [
  "What have I saved about machine learning?",
  "Summarize my notes on productivity",
  "What do my saves say about DBSCAN?",
];

const newMessageId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function SourceCard({ source, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(source.saveId)}
      className="w-full rounded-xl border border-border bg-background/80 p-3 text-left transition-colors hover:border-primary/50 hover:bg-accent/40"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{source.title}</p>
          <p className="mt-1 text-[11px] capitalize text-muted-foreground">
            {source.type} · Match {Math.round(source.score * 100)}%
          </p>
        </div>
        <RiBookOpenLine className="mt-0.5 shrink-0 text-primary" size={16} />
      </div>
      {source.snippet && (
        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
          {source.snippet}
        </p>
      )}
    </button>
  );
}

function Message({ message, onOpenSource }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <RiSparkling2Line size={17} />
        </div>
      )}
      <div
        className={`max-w-[min(90%,720px)] rounded-2xl px-4 py-3 ${
          isUser
            ? "bg-primary text-primary-foreground"
            : "border border-border bg-card text-card-foreground"
        }`}
      >
        {message.pending ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            Searching your vault…
          </div>
        ) : (
          <p
            role={message.isError ? "alert" : undefined}
            className={`whitespace-pre-wrap text-sm leading-7 ${
              isUser ? "text-primary-foreground" : "text-foreground"
            }`}
          >
            {message.content}
          </p>
        )}
        {!isUser && message.provider && (
          <p className="mt-2 text-[10px] capitalize text-muted-foreground">
            Answered with {message.provider}
          </p>
        )}
        {!isUser && message.sources?.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Sources
            </p>
            {message.sources.map((source, index) => (
              <div key={`${source.saveId}-${index}`} className="space-y-1">
                <p className="text-[11px] font-medium text-muted-foreground">
                  [Source {index + 1}]
                </p>
                <SourceCard source={source} onOpen={onOpenSource} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChatPage() {
  const navigate = useNavigate();
  const { askRaven, connectionStatus } = useAskRaven();
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendQuestion = async (value) => {
    const trimmed = value.trim();
    if (
      trimmed.length < 3 ||
      trimmed.length > 500 ||
      askRaven.isPending
    ) return;

    const userMessageId = newMessageId();
    const answerMessageId = newMessageId();
    setQuestion("");
    setMessages((current) => [
      ...current,
      { id: userMessageId, role: "user", content: trimmed },
      { id: answerMessageId, role: "assistant", pending: true },
    ]);

    try {
      if (connectionStatus !== "connected") {
        throw new Error("Chat is offline. Check your connection and try again.");
      }
      const result = await askRaven.mutateAsync(trimmed);
      setMessages((current) =>
        current.map((message) =>
          message.id === answerMessageId
            ? {
                ...message,
                pending: false,
                content: result.answer,
                sources: result.sources || [],
                provider: result.provider,
                emptyVault: result.emptyVault,
              }
            : message,
        ),
      );
    } catch (error) {
      const errorMessage =
        error.message || "Raven couldn't search your vault. Please try again.";
      setMessages((current) =>
        current.map((message) =>
          message.id === answerMessageId
            ? { ...message, pending: false, content: errorMessage, isError: true }
            : message,
        ),
      );
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendQuestion(question);
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-5xl flex-col">
      <header className="mb-5">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <RiChat3Line size={19} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">Ask Raven</h1>
            <p className="text-xs text-muted-foreground">
              Answers grounded in your saved knowledge, with sources.
            </p>
          </div>
        </div>
        {connectionStatus !== "connected" && (
          <p className="mt-2 text-xs text-muted-foreground" role="status">
            {connectionStatus === "connecting" || connectionStatus === "disconnected"
              ? "Connecting to Raven…"
              : "Chat connection unavailable. Check that the backend is running and try again."}
          </p>
        )}
      </header>

      <section
        aria-live="polite"
        className="flex-1 space-y-5 overflow-y-auto rounded-2xl border border-border/70 bg-muted/20 p-4 md:p-6"
      >
        {messages.length === 0 ? (
          <div className="flex min-h-full flex-col items-center justify-center py-10 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <RiSparkling2Line size={28} />
            </div>
            <h2 className="text-base font-semibold text-foreground">Your knowledge, connected.</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Ask Raven a question about links, notes, PDFs, or videos you’ve saved. Answers are
              based only on your vault and include clickable sources.
            </p>
            <div className="mt-6 flex max-w-2xl flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => sendQuestion(suggestion)}
                  disabled={askRaven.isPending || connectionStatus !== "connected"}
                  className="rounded-full border border-border bg-card px-3 py-2 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <Message
                key={message.id}
                message={message}
                onOpenSource={(saveId) => navigate(`/saves/${saveId}`)}
              />
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </section>

      <div className="mt-4 rounded-2xl border border-border bg-card p-3">
        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                handleSubmit(event);
              }
            }}
            maxLength={500}
            rows={2}
            placeholder="Ask a question about something you saved…"
            aria-label="Ask Raven a question"
            className="max-h-36 min-h-12 flex-1 resize-y rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
          />
          <Button
            type="submit"
            disabled={
              askRaven.isPending ||
              question.trim().length < 3
            }
            aria-label="Send question"
            className="h-11 w-11 shrink-0 rounded-xl p-0"
          >
            <RiSendPlaneFill size={17} />
          </Button>
        </form>
        <p className="mt-2 text-[10px] text-muted-foreground">
          Raven searches only your saved items. Press Enter to send, Shift+Enter for a new line.
        </p>
      </div>
    </div>
  );
}
