import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Send, X } from "lucide-react";
import { useGameStore } from "../../hooks/useGameStore";
import { useI18n } from "../../i18n";
import type { ChatMessage } from "../../types/game";

const QUICK_REACTIONS = ["🔥", "😂", "😱", "💸", "🤝", "👏"];

const AVATAR_COLORS = [
  "#e8c46a",
  "#6cc2e3",
  "#d84d95",
  "#4ade80",
  "#eb8126",
  "#b8a8ff",
];

function colorForSender(playerId: string): string {
  let hash = 0;
  for (let i = 0; i < playerId.length; i++) {
    hash = (hash * 31 + playerId.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

function formatTime(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

interface GameChatProps {
  playerId: string;
  onSendMessage?: (text: string) => void;
  compact?: boolean;
  readOnly?: boolean;
  /** Offset from top in pixels (keeps clear of TopBar or WaitingRoom controls). */
  topOffset?: number;
}

/**
 * Real-time Quartz & Gold frosted-glass chat drawer for Waiting Room & Game Table.
 * Includes unread counter badge, floating incoming-message preview pill when closed,
 * quick emoji reactions, and keyboard support.
 */
export function GameChat({
  playerId,
  onSendMessage,
  compact = false,
  readOnly = false,
  topOffset,
}: GameChatProps) {
  const { locale } = useI18n();
  const isEs = locale === "es";

  const chatMessages = useGameStore((s) => s.chatMessages);
  const unreadChatCount = useGameStore((s) => s.unreadChatCount);
  const clearUnreadChat = useGameStore((s) => s.clearUnreadChat);

  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [previewMsg, setPreviewMsg] = useState<ChatMessage | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastSeenIdRef = useRef<string | null>(null);

  // Clear unread when opening or while open
  useEffect(() => {
    if (open) {
      clearUnreadChat();
      setPreviewMsg(null);
      setTimeout(() => {
        listRef.current?.scrollTo({
          top: listRef.current.scrollHeight,
          behavior: "smooth",
        });
        inputRef.current?.focus();
      }, 60);
    }
  }, [open, clearUnreadChat]);

  // Auto-scroll when open, or show transient preview bubble when closed
  useEffect(() => {
    const latest = chatMessages[chatMessages.length - 1];
    if (!latest) return;
    if (latest.id === lastSeenIdRef.current) return;
    lastSeenIdRef.current = latest.id;

    if (open) {
      clearUnreadChat();
      listRef.current?.scrollTo({
        top: listRef.current.scrollHeight,
        behavior: "smooth",
      });
    } else if (latest.playerId !== playerId) {
      setPreviewMsg(latest);
    }
  }, [chatMessages, open, playerId, clearUnreadChat]);

  useEffect(() => {
    if (!previewMsg) return;
    const t = setTimeout(() => setPreviewMsg(null), 3500);
    return () => clearTimeout(t);
  }, [previewMsg]);

  // ESC closes the chat drawer
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const handleSend = (textToSend?: string) => {
    if (readOnly || !onSendMessage) return;
    const cleaned = (textToSend ?? draft).trim();
    if (!cleaned) return;
    onSendMessage(cleaned);
    if (!textToSend) setDraft("");
  };

  const resolvedTop = topOffset ?? (compact ? 52 : 66);

  return (
    <>
      {/* Incoming message floating preview pill when drawer is closed */}
      <AnimatePresence>
        {!open && previewMsg && (
          <motion.button
            type="button"
            initial={{ opacity: 0, x: 14, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 10, scale: 0.94 }}
            onClick={() => setOpen(true)}
            style={{
              position: "fixed",
              top: resolvedTop + 38,
              right: compact ? 10 : 18,
              zIndex: 48,
              maxWidth: 250,
              padding: "8px 12px",
              borderRadius: 12,
              background:
                "linear-gradient(160deg, rgba(34,27,23,0.94) 0%, rgba(16,12,10,0.96) 100%)",
              border: "1px solid rgba(232,196,106,0.3)",
              boxShadow: "0 12px 26px -6px rgba(0,0,0,0.65)",
              backdropFilter: "blur(12px)",
              textAlign: "left",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 10.5,
                fontWeight: 800,
                color: colorForSender(previewMsg.playerId),
              }}
            >
              {previewMsg.playerName}
            </span>
            <span
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 12,
                color: "#f7eed8",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {previewMsg.text}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Floating Quartz & Gold Chat Toggle Pill */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title={isEs ? "Chat de la partida" : "Game chat"}
        style={{
          position: "fixed",
          top: resolvedTop,
          right: compact ? 10 : 18,
          zIndex: 45,
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: compact ? "5px 9px" : "6px 12px",
          borderRadius: 999,
          background: open
            ? "linear-gradient(135deg, rgba(232,196,106,0.28) 0%, rgba(168,128,46,0.22) 100%)"
            : "rgba(18,14,12,0.72)",
          border: open
            ? "1px solid rgba(232,196,106,0.6)"
            : "1px solid rgba(232,196,106,0.24)",
          color: open ? "#fae08c" : "#f5ead0",
          fontFamily: "var(--font-mono)",
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: "0.08em",
          cursor: "pointer",
          backdropFilter: "blur(10px)",
          boxShadow: "0 6px 16px -4px rgba(0,0,0,0.5)",
        }}
      >
        <MessageCircle className="w-3.5 h-3.5" />
        {!compact && <span>CHAT</span>}
        {unreadChatCount > 0 && !open && (
          <span
            style={{
              minWidth: 16,
              height: 16,
              padding: "0 4px",
              borderRadius: 99,
              background: "linear-gradient(135deg, #f5d883 0%, #d49b2a 100%)",
              color: "#1c1408",
              fontSize: 9.5,
              fontWeight: 800,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 8px rgba(232,196,106,0.65)",
            }}
          >
            {unreadChatCount > 9 ? "9+" : unreadChatCount}
          </span>
        )}
      </button>

      {/* Expandable Frosted Quartz & Gold Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, x: 18, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 18, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 0.9, 0.32, 1] }}
            style={{
              position: "fixed",
              top: resolvedTop + 38,
              right: compact ? 10 : 18,
              width: compact ? "min(310px, calc(100vw - 20px))" : 320,
              height: compact ? "min(380px, 56vh)" : "min(430px, 58vh)",
              zIndex: 75,
              background:
                "linear-gradient(165deg, rgba(32,25,21,0.94) 0%, rgba(14,11,9,0.97) 100%)",
              border: "1px solid rgba(232,196,106,0.28)",
              borderRadius: 16,
              boxShadow:
                "0 24px 60px -12px rgba(0,0,0,0.78), inset 0 1px 0 rgba(255,240,196,0.16)",
              backdropFilter: "blur(18px)",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 14px",
                borderBottom: "1px solid rgba(232,196,106,0.14)",
                background:
                  "linear-gradient(180deg, rgba(232,196,106,0.08) 0%, transparent 100%)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 99,
                    background: "var(--accent, #e8c46a)",
                    boxShadow: "0 0 8px var(--accent, #e8c46a)",
                  }}
                />
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 13.5,
                    fontWeight: 800,
                    color: "#f7eed8",
                    letterSpacing: "0.01em",
                  }}
                >
                  {isEs ? "Chat de la Mesa" : "Table Chat"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 7,
                  color: "rgba(245,234,208,0.75)",
                  width: 26,
                  height: 26,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Messages list */}
            <div
              ref={listRef}
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "12px",
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              {chatMessages.length === 0 ? (
                <div
                  style={{
                    margin: "auto",
                    textAlign: "center",
                    padding: "20px 14px",
                    color: "rgba(245,234,208,0.45)",
                    fontSize: 12,
                    lineHeight: 1.45,
                  }}
                >
                  <div style={{ fontSize: 22, marginBottom: 6 }}>💬</div>
                  {isEs
                    ? "Escribe un mensaje o envía una reacción a los demás jugadores."
                    : "Send a message or reaction to players at the table."}
                </div>
              ) : (
                chatMessages.map((msg) => {
                  const isMine = msg.playerId === playerId;
                  const accent = colorForSender(msg.playerId);
                  return (
                    <div
                      key={msg.id}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: isMine ? "flex-end" : "flex-start",
                        gap: 2,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 5,
                          padding: "0 4px",
                        }}
                      >
                        {!isMine && (
                          <span
                            style={{
                              fontFamily: "var(--font-display)",
                              fontSize: 10.5,
                              fontWeight: 700,
                              color: accent,
                            }}
                          >
                            {msg.playerName}
                          </span>
                        )}
                        <span
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 9,
                            color: "rgba(245,234,208,0.38)",
                          }}
                        >
                          {formatTime(msg.timestamp)}
                        </span>
                      </div>
                      <div
                        style={{
                          maxWidth: "86%",
                          padding: "7px 11px",
                          borderRadius: isMine
                            ? "12px 12px 3px 12px"
                            : "12px 12px 12px 3px",
                          background: isMine
                            ? "linear-gradient(135deg, rgba(232,196,106,0.26) 0%, rgba(182,138,48,0.22) 100%)"
                            : "rgba(255,255,255,0.06)",
                          border: isMine
                            ? "1px solid rgba(232,196,106,0.4)"
                            : "1px solid rgba(255,255,255,0.08)",
                          color: "#fdf6e7",
                          fontSize: 12.5,
                          lineHeight: 1.35,
                          wordBreak: "break-word",
                        }}
                      >
                        {msg.text}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Quick reactions + Input */}
            {!readOnly && onSendMessage ? (
              <div
                style={{
                  borderTop: "1px solid rgba(232,196,106,0.14)",
                  padding: "8px 10px 10px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  background: "rgba(0,0,0,0.24)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 4,
                  }}
                >
                  {QUICK_REACTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => handleSend(emoji)}
                      style={{
                        flex: 1,
                        padding: "4px 0",
                        borderRadius: 8,
                        background: "rgba(255,255,255,0.05)",
                        border: "1px solid rgba(232,196,106,0.12)",
                        fontSize: 15,
                        cursor: "pointer",
                        transition: "transform 120ms ease, background 120ms ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "rgba(232,196,106,0.16)";
                        e.currentTarget.style.transform = "scale(1.08)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                        e.currentTarget.style.transform = "scale(1)";
                      }}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                  }}
                  style={{ display: "flex", gap: 6 }}
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={
                      isEs ? "Escribe un mensaje..." : "Type a message..."
                    }
                    maxLength={240}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      padding: "8px 11px",
                      borderRadius: 10,
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(232,196,106,0.22)",
                      color: "#fdf6e7",
                      fontFamily: "var(--font-ui)",
                      fontSize: 12.5,
                      outline: "none",
                    }}
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    title={isEs ? "Enviar" : "Send"}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      border: "none",
                      background: draft.trim()
                        ? "linear-gradient(135deg, #f5d883 0%, #c9942c 100%)"
                        : "rgba(255,255,255,0.06)",
                      color: draft.trim() ? "#1c1408" : "rgba(255,255,255,0.3)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: draft.trim() ? "pointer" : "not-allowed",
                      flexShrink: 0,
                    }}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            ) : (
              <div
                style={{
                  borderTop: "1px solid rgba(232,196,106,0.12)",
                  padding: "8px 12px",
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                  color: "rgba(245,234,208,0.5)",
                  textAlign: "center",
                }}
              >
                {isEs ? "Modo espectador (solo lectura)" : "Spectator mode (read-only)"}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
