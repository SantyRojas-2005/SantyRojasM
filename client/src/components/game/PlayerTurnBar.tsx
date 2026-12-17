import { useMemo, useState } from "react";
import type { ClientGameState, Card, PropertyColor } from "../../types/game";
import { CardType, PropertyColor as PC, TurnPhase, isPlayerWaitingForAction } from "../../types/game";
import { CardBack } from "../cards/GameCard";
import { CardHand } from "./CardHand";
import { useI18n } from "../../i18n";
import { useGameStore } from "../../hooks/useGameStore";
import { Clock, ArrowDownWideNarrow } from "lucide-react";
import { motion } from "framer-motion";

const COLOR_SORT_ORDER: Record<string, number> = {
  [PC.DarkBlue]: 1,
  [PC.Green]: 2,
  [PC.Yellow]: 3,
  [PC.Red]: 4,
  [PC.Orange]: 5,
  [PC.Pink]: 6,
  [PC.LightBlue]: 7,
  [PC.Brown]: 8,
  [PC.Railroad]: 9,
  [PC.Utility]: 10,
  [PC.Unassigned]: 11,
};

function cardSortWeight(c: Card): number {
  if (c.type === CardType.Property) {
    return 100 + (COLOR_SORT_ORDER[c.colors?.[0] ?? ""] ?? 20) * 10 - c.value;
  }
  if (c.type === CardType.PropertyWildcard) {
    const isRainbow = (c.colors?.length ?? 0) > 2;
    return 250 + (isRainbow ? 0 : (COLOR_SORT_ORDER[c.colors?.[0] ?? ""] ?? 15));
  }
  if (c.type === CardType.RentWild) return 300;
  if (c.type === CardType.RentDual) return 310 + (COLOR_SORT_ORDER[c.colors?.[0] ?? ""] ?? 15);
  if (c.type === CardType.Money) return 500 - c.value;
  // Action cards sorted by cash value descending
  return 400 - c.value;
}

interface PlayerTurnBarProps {
  gameState: ClientGameState;
  playerId: string;
  playerRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  cardHandRef: React.RefObject<HTMLDivElement | null>;
  needsDiscard: boolean;
  timeLeft: number | null;
  selectedCard: Card | null;
  shakingCardId: string | null;
  onEndTurn: () => void;
  onCardClick: (card: Card) => void;
  onPlayToBank: (cardId: string) => void;
  /** Fired when a card is dropped on a property set zone. */
  onDropToProperty?: (card: Card, color: PropertyColor) => void;
  /** Fired when a card is dropped on the "new set" zone. */
  onCreateNewSet?: (card: Card) => void;
  setDraggingCard: (card: Card | null) => void;
  /** When true, hide the redundant player-switcher pill and mini deck/discard
   * (which are already provided by OpponentRail and the right-rail pile in the
   * desktop layout). */
  hideRedundantChrome?: boolean;
  /** Tick this to clear the hand's peek state. */
  peekResetSignal?: number | string | null;
}

export function PlayerTurnBar({
  gameState,
  playerId,
  playerRefs,
  cardHandRef,
  needsDiscard,
  timeLeft,
  selectedCard,
  shakingCardId,
  onEndTurn,
  onCardClick,
  onPlayToBank,
  onDropToProperty,
  onCreateNewSet,
  setDraggingCard,
  hideRedundantChrome = false,
  peekResetSignal = null,
}: PlayerTurnBarProps) {
  const { t, locale } = useI18n();
  const useSocialistTheme = useGameStore((s) => s.useSocialistTheme);
  const [sortHand, setSortHand] = useState(true);

  const me = gameState.players.find((p) => p.id === playerId);
  const allPlayers = gameState.players;
  const isMyTurn = gameState.turn?.playerId === playerId;
  const turnPhase = gameState.turn?.phase;
  const cardsPlayed = gameState.turn?.cardsPlayed ?? 0;
  const movesPerTurn = gameState.settings.movesPerTurn;
  const totalTime = gameState.settings.turnTimer;
  const currentTurnPlayer = gameState.players.find(
    (p) => p.id === gameState.turn?.playerId,
  );

  const displayedHand = useMemo(() => {
    const hand = me?.hand ?? [];
    if (!sortHand) return hand;
    return [...hand].sort((a, b) => cardSortWeight(a) - cardSortWeight(b));
  }, [me?.hand, sortHand]);

  if (!me) return null;

  return (
    <div className="z-10 border-t border-white/10 bg-black/20 flex flex-col shrink-0 relative">
      {/* Player indicators */}
      {!hideRedundantChrome && (
      <div className="absolute left-1/2 -translate-x-1/2 -top-3 z-20">
        <div className="flex gap-1.5 px-3 py-1 bg-gray-900/90 backdrop-blur-md rounded-full border border-white/10 shadow-lg">
          {allPlayers.map((player, idx) => {
            const isCurrentTurn = gameState.turn?.playerId === player.id;
            const isMe = player.id === playerId;
            const isWaiting = isPlayerWaitingForAction(gameState, player.id);

            return (
              <button
                key={player.id}
                onClick={() => {
                  const targetEl = playerRefs.current[idx];
                  if (targetEl) {
                    targetEl.scrollIntoView({
                      behavior: "smooth",
                      block: "nearest",
                      inline: "center",
                    });
                  }
                }}
                className={`
                  relative px-2 py-0.5 rounded-full text-[10px] font-bold transition-all duration-300 flex items-center gap-0.5
                  ${
                    isCurrentTurn
                      ? "bg-yellow-400 text-black scale-110 shadow-md"
                      : "bg-white/10 text-gray-400 hover:bg-white/20 hover:text-white"
                  }
                  ${isMe ? "ring-1 ring-blue-400" : ""}
                `}
              >
                {isWaiting && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  >
                    <Clock className="w-2.5 h-2.5" />
                  </motion.div>
                )}
                {player.name.split(" ")[0]}
                {isMe && ` (${t.common.you})`}
              </button>
            );
          })}
        </div>
      </div>
      )}

      {/* Combined turn info bar with deck/discard */}
      <div className="flex items-center justify-between px-3 py-1.5 shrink-0 mt-1">
        {/* Deck/Discard OR Sort Hand toggle - left side */}
        {hideRedundantChrome ? (
          <div className="shrink-0 flex items-center" style={{ minWidth: 90 }}>
            <button
              type="button"
              onClick={() => setSortHand((v) => !v)}
              title={locale === "es" ? "Ordenar mano por tipo y color" : "Sort hand by type & color"}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "5px 9px",
                borderRadius: 8,
                background: sortHand
                  ? "color-mix(in oklab, var(--accent, #f0c14a) 16%, transparent)"
                  : "rgba(255,255,255,0.05)",
                border: sortHand
                  ? "1px solid color-mix(in oklab, var(--accent, #f0c14a) 35%, transparent)"
                  : "1px solid rgba(255,255,255,0.08)",
                color: sortHand ? "var(--accent, #f0c14a)" : "rgba(245,234,208,0.65)",
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: "0.04em",
                cursor: "pointer",
                transition: "all 140ms ease",
              }}
            >
              <ArrowDownWideNarrow className="w-3.5 h-3.5" />
              <span>{locale === "es" ? "Orden" : "Sort"}</span>
            </button>
          </div>
        ) : (
        <div className="flex items-center gap-1.5 scale-75 origin-left">
          <div className="relative">
            <CardBack
              width={64}
              useSocialistTheme={useSocialistTheme}
            />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-white text-xs font-bold drop-shadow-lg">
                {gameState.deckCount}
              </span>
            </div>
          </div>
          <div className="relative">
            <CardBack
              width={64}
              useSocialistTheme={useSocialistTheme}
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-gray-200 text-[7px] font-bold drop-shadow">
                {t.game.discardPile}
              </span>
              <span className="text-white text-xs font-bold drop-shadow-lg">
                {gameState.discardPile.length}
              </span>
            </div>
          </div>
        </div>
        )}

        {/* Turn info - center */}
        <div className="text-center flex-1">
          {needsDiscard && gameState.settings.maxHandSize !== 999 ? (
            <div className="inline-flex bg-red-500/20 border border-red-500/50 rounded-full px-3 py-1 shadow-lg backdrop-blur-sm animate-pulse">
              <p className="text-red-200 text-xs font-semibold text-center flex items-center gap-1.5">
                <span className="text-sm">⚠️</span>
                {t.game.discardPrompt} (
                {(me?.hand?.length ?? 0) - gameState.settings.maxHandSize})
              </p>
            </div>
          ) : isMyTurn ? (
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center justify-center gap-1.5">
                <p className="text-yellow-400 font-bold text-xs">{t.game.yourTurn}</p>
                {timeLeft !== null && (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${timeLeft <= 10 ? "bg-red-500/25 text-red-300 animate-pulse" : "bg-white/10 text-gray-200"}`}
                  >
                    {timeLeft}s
                  </span>
                )}
              </div>
              <div className="flex items-center justify-center gap-1.5">
                {movesPerTurn <= 6 && (
                  <div className="flex items-center gap-1" aria-hidden="true">
                    {Array.from({ length: movesPerTurn }, (_, idx) => {
                      const remaining = idx < Math.max(0, movesPerTurn - cardsPlayed);
                      return (
                        <span
                          key={idx}
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: 99,
                            background: remaining
                              ? "var(--accent, #f0c14a)"
                              : "rgba(255,255,255,0.16)",
                            boxShadow: remaining
                              ? "0 0 6px var(--accent, #f0c14a)"
                              : "none",
                            transition: "all 200ms ease",
                          }}
                        />
                      );
                    })}
                  </div>
                )}
                <p className="text-gray-300 text-[10px] font-mono">
                  {cardsPlayed}/{movesPerTurn} {t.game.cardsPlayed}
                </p>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-center gap-1.5">
                <p className="text-gray-300 text-xs">
                  {currentTurnPlayer?.name}'s{" "}
                  {useSocialistTheme ? t.socialist.shift : t.common.turn}
                </p>
                {timeLeft !== null && (
                  <span
                    className={`text-[10px] font-mono px-1 py-0.5 rounded ${timeLeft <= 10 ? "bg-red-500/20 text-red-400" : "bg-white/10 text-gray-300"}`}
                  >
                    {timeLeft}s
                  </span>
                )}
              </div>
              <p className="text-gray-500 text-[10px]">
                {turnPhase === TurnPhase.ActionPending
                  ? t.game.waitingForResponses
                  : t.game.playing}
              </p>
            </div>
          )}
        </div>

        {/* End Turn Button - aligned to right */}
        {isMyTurn && turnPhase !== TurnPhase.ActionPending && (
          <button
            onClick={needsDiscard ? undefined : onEndTurn}
            disabled={needsDiscard}
            className={`relative overflow-hidden ${needsDiscard ? "cursor-not-allowed text-white" : "text-[#1a1208] hover:brightness-110"} shrink-0`}
            style={
              needsDiscard
                ? {
                    padding: "8px 14px",
                    fontFamily: "var(--font-display)",
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    borderRadius: 8,
                    background: "rgba(255,255,255,0.06)",
                  }
                : {
                    padding: "9px 18px",
                    fontFamily: "var(--font-display)",
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    borderRadius: 8,
                    background:
                      "linear-gradient(180deg, var(--accent) 0%, color-mix(in oklab, var(--accent) 70%, #000) 100%)",
                    boxShadow:
                      "inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -1px 0 rgba(0,0,0,0.18), 0 1px 0 rgba(0,0,0,0.5), 0 4px 10px -2px rgba(0,0,0,0.5)",
                  }
            }
          >
            {timeLeft !== null && totalTime > 0 && !needsDiscard && (
              <div
                className="absolute inset-0 bg-black/20"
                style={{
                  width: `${(timeLeft / totalTime) * 100}%`,
                  transition: "width 1s linear",
                }}
              />
            )}
            <span className="relative z-10">{t.game.endTurn}</span>
          </button>
        )}

        {/* Spacer when no button to maintain layout */}
        {(!isMyTurn || turnPhase === TurnPhase.ActionPending) && (
          <div className="shrink-0" style={{ width: "70px" }}></div>
        )}
      </div>

      {/* My hand */}
      <div
        ref={cardHandRef}
        className={
          hideRedundantChrome
            ? "overflow-visible"
            : "border-t border-white/10 overflow-y-auto max-h-[40vh]"
        }
      >
        <div className={hideRedundantChrome ? "px-3 pt-2 pb-1" : "px-3 py-4"}>
          <CardHand
            cards={displayedHand}
            onCardClick={onCardClick}
            selectedCardId={selectedCard?.id ?? null}
            shakingCardId={shakingCardId}
            disabled={!isMyTurn || turnPhase === TurnPhase.ActionPending}
            needsDiscard={needsDiscard}
            onDragToBank={(card) => onPlayToBank(card.id)}
            onDropToProperty={onDropToProperty}
            onCreateNewSet={onCreateNewSet}
            onDragStart={setDraggingCard}
            onDragEnd={() => setDraggingCard(null)}
            useSocialistTheme={useSocialistTheme}
            fanMode={hideRedundantChrome ? "hover" : null}
            peekResetSignal={peekResetSignal}
          />
        </div>
        {hideRedundantChrome && (
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 9,
              color: "rgba(245,234,208,0.45)",
              letterSpacing: "0.08em",
              textAlign: "center",
              padding: "0 0 6px",
              textTransform: "uppercase",
            }}
          >
            {t.game.hoverHint}
          </div>
        )}
      </div>
    </div>
  );
}
