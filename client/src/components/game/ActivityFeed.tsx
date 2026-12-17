import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { History, X, Sparkles, Banknote, Trophy, Zap } from "lucide-react";
import {
  type ClientGameState,
  CardType,
  getCardTypeLabel,
  getPropertyColorLabel,
  isSetComplete,
} from "../../types/game";
import { useI18n } from "../../i18n";
import { useGameStore } from "../../hooks/useGameStore";

interface FeedEvent {
  id: string;
  kind: "action" | "bank" | "complete" | "turn";
  text: string;
  ts: number;
}

/**
 * Pure client-side live game activity feed derived by diffing consecutive
 * ClientGameState snapshots. Shows a compact history button + subtle live
 * banner for major plays without requiring backend protocol changes.
 */
export function ActivityFeed({
  gameState,
  compact = false,
}: {
  gameState: ClientGameState;
  compact?: boolean;
}) {
  const { t, locale } = useI18n();
  const useSocialistTheme = useGameStore((s) => s.useSocialistTheme);
  const isEs = locale === "es";

  const [events, setEvents] = useState<FeedEvent[]>([]);
  const [open, setOpen] = useState(false);
  const [banner, setBanner] = useState<FeedEvent | null>(null);
  const prevRef = useRef<ClientGameState | null>(null);
  const seqRef = useRef(0);

  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = gameState;
    if (!prev || prev.id !== gameState.id) return;

    const added: FeedEvent[] = [];
    const push = (kind: FeedEvent["kind"], text: string) => {
      added.push({
        id: `ev-${++seqRef.current}`,
        kind,
        text,
        ts: Date.now(),
      });
    };

    const currentTurnPlayer = gameState.players.find(
      (p) => p.id === gameState.turn?.playerId,
    );
    const actorName = currentTurnPlayer?.name ?? t.prompts.someone;

    // 1. New cards on discard pile (actions / rent played)
    if (gameState.discardPile.length > prev.discardPile.length) {
      const newlyDiscarded = gameState.discardPile.slice(prev.discardPile.length);
      for (const card of newlyDiscarded) {
        if (card.type !== CardType.Money && card.type !== CardType.Property) {
          const label = getCardTypeLabel(t, card.type, useSocialistTheme);
          push(
            "action",
            isEs ? `${actorName} jugó ${label}` : `${actorName} played ${label}`,
          );
        }
      }
    }

    // 2. Per-player bank gains & newly completed sets
    for (const player of gameState.players) {
      const oldPlayer = prev.players.find((p) => p.id === player.id);
      if (!oldPlayer) continue;

      const oldBankTotal = oldPlayer.bank.reduce((s, c) => s + c.value, 0);
      const newBankTotal = player.bank.reduce((s, c) => s + c.value, 0);
      if (newBankTotal > oldBankTotal) {
        const diff = newBankTotal - oldBankTotal;
        push(
          "bank",
          isEs
            ? `${player.name} guardó +$${diff}M en su banco`
            : `${player.name} banked +$${diff}M`,
        );
      }

      const oldCompletes = oldPlayer.properties.filter(isSetComplete).length;
      const newCompleteSets = player.properties.filter(isSetComplete);
      if (newCompleteSets.length > oldCompletes) {
        const latest = newCompleteSets[newCompleteSets.length - 1];
        const colorName = latest
          ? getPropertyColorLabel(t, latest.color, useSocialistTheme)
          : "";
        push(
          "complete",
          isEs
            ? `¡${player.name} completó el set ${colorName}!`
            : `${player.name} completed a ${colorName} set!`,
        );
      }
    }

    // 3. Turn change
    if (
      prev.turn?.playerId &&
      gameState.turn?.playerId &&
      prev.turn.playerId !== gameState.turn.playerId
    ) {
      push(
        "turn",
        isEs
          ? `Turno de ${actorName}`
          : `${actorName}'s turn`,
      );
    }

    if (added.length > 0) {
      setEvents((cur) => [...added.reverse(), ...cur].slice(0, 24));
      const highlight =
        added.find((e) => e.kind === "complete") ??
        added.find((e) => e.kind === "action") ??
        null;
      if (highlight) {
        setBanner(highlight);
      }
    }
  }, [gameState, isEs, t, useSocialistTheme]);

  useEffect(() => {
    if (!banner) return;
    const timer = setTimeout(() => setBanner(null), 2600);
    return () => clearTimeout(timer);
  }, [banner]);

  const iconFor = (kind: FeedEvent["kind"]) => {
    switch (kind) {
      case "complete":
        return <Trophy className="w-3.5 h-3.5 text-yellow-400 shrink-0" />;
      case "bank":
        return <Banknote className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
      case "action":
        return <Zap className="w-3.5 h-3.5 text-amber-300 shrink-0" />;
      default:
        return <Sparkles className="w-3.5 h-3.5 text-sky-300 shrink-0" />;
    }
  };

  return (
    <>
      {/* Subtle floating live action banner */}
      <AnimatePresence>
        {banner && (
          <motion.div
            key={banner.id}
            initial={{ opacity: 0, y: -12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none"
            style={{
              position: "fixed",
              top: compact ? 52 : 60,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 45,
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "7px 14px",
              borderRadius: 999,
              background:
                banner.kind === "complete"
                  ? "linear-gradient(180deg, rgba(160,115,24,0.94) 0%, rgba(92,62,10,0.96) 100%)"
                  : "linear-gradient(180deg, rgba(28,22,20,0.92) 0%, rgba(16,10,8,0.95) 100%)",
              border:
                banner.kind === "complete"
                  ? "1px solid rgba(255,228,132,0.55)"
                  : "1px solid rgba(245,234,208,0.16)",
              boxShadow: "0 10px 24px -6px rgba(0,0,0,0.65)",
              color: "#fff8e8",
              fontFamily: "var(--font-display)",
              fontSize: 12.5,
              fontWeight: 700,
              whiteSpace: "nowrap",
              maxWidth: "88vw",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {iconFor(banner.kind)}
            <span>{banner.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact History toggle button (top-left below TopBar on desktop, subtle pill) */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        title={isEs ? "Historial de jugadas" : "Activity log"}
        style={{
          position: "fixed",
          top: compact ? 52 : 66,
          left: compact ? 10 : 18,
          zIndex: 35,
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          padding: compact ? "5px 8px" : "6px 10px",
          borderRadius: 999,
          background: open ? "rgba(240,193,74,0.22)" : "rgba(0,0,0,0.42)",
          border: open
            ? "1px solid rgba(240,193,74,0.45)"
            : "1px solid rgba(245,234,208,0.12)",
          color: open ? "var(--accent, #f0c14a)" : "rgba(245,234,208,0.78)",
          fontFamily: "var(--font-mono)",
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: "0.06em",
          cursor: "pointer",
          backdropFilter: "blur(6px)",
          boxShadow: "0 4px 12px rgba(0,0,0,0.35)",
        }}
      >
        <History className="w-3.5 h-3.5" />
        {!compact && <span>{isEs ? "JUGADAS" : "LOG"}</span>}
        {events.length > 0 && (
          <span
            style={{
              background: "rgba(255,255,255,0.12)",
              padding: "0 5px",
              borderRadius: 99,
              fontSize: 9,
            }}
          >
            {events.length}
          </span>
        )}
      </button>

      {/* Slide-out Activity Log Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, x: -16, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -16, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            style={{
              position: "fixed",
              top: compact ? 86 : 102,
              left: compact ? 10 : 18,
              width: compact ? "min(280px, 86vw)" : 290,
              maxHeight: "48vh",
              zIndex: 60,
              background:
                "linear-gradient(180deg, rgba(26,20,18,0.96) 0%, rgba(14,9,7,0.98) 100%)",
              border: "1px solid rgba(245,234,208,0.14)",
              borderRadius: 14,
              boxShadow: "var(--sh-panel)",
              backdropFilter: "blur(10px)",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 12px",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#f5ead0",
                }}
              >
                {isEs ? "Historial de Jugadas" : "Live Activity Log"}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  color: "rgba(245,234,208,0.6)",
                  cursor: "pointer",
                  padding: 2,
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              style={{
                overflowY: "auto",
                padding: "8px 10px",
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              {events.length === 0 ? (
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 11,
                    color: "rgba(245,234,208,0.45)",
                    textAlign: "center",
                    padding: "16px 8px",
                  }}
                >
                  {isEs ? "Aún no hay jugadas registradas" : "No moves recorded yet"}
                </div>
              ) : (
                events.map((ev) => (
                  <div
                    key={ev.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "6px 8px",
                      borderRadius: 8,
                      background:
                        ev.kind === "complete"
                          ? "rgba(240,193,74,0.12)"
                          : "rgba(255,255,255,0.03)",
                      fontSize: 12,
                      color: "#f5ead0",
                      lineHeight: 1.25,
                    }}
                  >
                    {iconFor(ev.kind)}
                    <span>{ev.text}</span>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
