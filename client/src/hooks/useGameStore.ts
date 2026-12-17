import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  type ChatMessage,
  type ClientGameState,
  type GameSettings,
  DEFAULT_SETTINGS as DEFAULT_GAME_SETTINGS,
} from "../types/game";
import { themes, type ThemeName } from "../theme/colors";

/** Default to dialectical mode on the coopoly.deal domain. */
const isCoopolyDomain =
  typeof window !== "undefined" &&
  (window.location.hostname === "coopoly.deal" ||
    window.location.hostname.endsWith(".coopoly.deal"));

/** Hide the socialist theme toggle on the canonical Monopoly Deal domain. */
export const isMonopolyDealDomain =
  typeof window !== "undefined" &&
  (window.location.hostname === "monopolydeal.online" ||
    window.location.hostname.endsWith(".monopolydeal.online"));

interface GameStore {
  playerId: string | null;
  playerName: string | null;
  roomCode: string | null;
  gameState: ClientGameState | null;
  /** True while watching a public game we aren't playing in. */
  isSpectating: boolean;
  error: string | null;
  toast: string | null;
  sessionStats: {
    wins: number;
    losses: number;
    streak: number;
    gamesPlayed: number;
  };
  theme: ThemeName;
  useSocialistTheme: boolean;
  preferredSettings: GameSettings;
  /** Whether the creator's last game was listed publicly. */
  preferredIsPublic: boolean;
  /** First tap on a hand card selects it; a second tap plays it. */
  tapToConfirm: boolean;
  /** Live in-room chat messages (ephemeral, cleared when leaving room). */
  chatMessages: ChatMessage[];
  unreadChatCount: number;
  /** Tracks one-time migration to the new Quartz & Gold default theme. */
  themeVersion?: number;

  setPlayer: (id: string, name: string) => void;
  setPlayerName: (name: string) => void;
  setRoomCode: (code: string) => void;
  setGameState: (state: ClientGameState) => void;
  setSpectating: (spectating: boolean) => void;
  setError: (error: string | null) => void;
  setToast: (toast: string | null) => void;
  addChatMessage: (message: ChatMessage, incrementUnread?: boolean) => void;
  setChatHistory: (messages: ChatMessage[]) => void;
  clearUnreadChat: () => void;
  clearChat: () => void;
  recordWin: () => void;
  recordLoss: () => void;
  setTheme: (theme: ThemeName) => void;
  setUseSocialistTheme: (enabled: boolean) => void;
  setPreferredSettings: (settings: GameSettings) => void;
  setPreferredIsPublic: (isPublic: boolean) => void;
  setTapToConfirm: (enabled: boolean) => void;
  reset: () => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      playerId: null,
      playerName: null,
      roomCode: null,
      gameState: null,
      isSpectating: false,
      error: null,
      toast: null,
      sessionStats: {
        wins: 0,
        losses: 0,
        streak: 0,
        gamesPlayed: 0,
      },
      theme: isCoopolyDomain ? ("soviet" as ThemeName) : ("quartz" as ThemeName),
      useSocialistTheme: isCoopolyDomain,
      preferredSettings: DEFAULT_GAME_SETTINGS,
      preferredIsPublic: false,
      tapToConfirm: false,
      chatMessages: [],
      unreadChatCount: 0,
      themeVersion: 2,

      setPlayer: (id, name) => set({ playerId: id, playerName: name }),
      setPlayerName: (name) => set({ playerName: name }),
      setRoomCode: (code) => set({ roomCode: code }),
      setGameState: (state) => set({ gameState: state }),
      setSpectating: (spectating) => set({ isSpectating: spectating }),
      setError: (error) => set({ error }),
      setToast: (toast) => set({ toast }),
      addChatMessage: (message, incrementUnread = true) =>
        set((state) => {
          if (state.chatMessages.some((m) => m.id === message.id)) return state;
          return {
            chatMessages: [...state.chatMessages, message].slice(-80),
            unreadChatCount: incrementUnread
              ? state.unreadChatCount + 1
              : state.unreadChatCount,
          };
        }),
      setChatHistory: (messages) =>
        set({ chatMessages: messages.slice(-80), unreadChatCount: 0 }),
      clearUnreadChat: () => set({ unreadChatCount: 0 }),
      clearChat: () => set({ chatMessages: [], unreadChatCount: 0 }),
      setTheme: (theme) => set({ theme }),
      setUseSocialistTheme: (enabled) =>
        set({
          // On monopolydeal.online the socialist theme is always off
          useSocialistTheme: isMonopolyDealDomain ? false : enabled,
          // Auto-switch to the soviet theme when turning on
          ...(enabled && !isMonopolyDealDomain
            ? { theme: "soviet" as ThemeName }
            : {}),
        }),
      setPreferredSettings: (settings) => set({ preferredSettings: settings }),
      setTapToConfirm: (enabled) => set({ tapToConfirm: enabled }),
      setPreferredIsPublic: (isPublic) => set({ preferredIsPublic: isPublic }),
      recordWin: () =>
        set((state) => ({
          sessionStats: {
            ...state.sessionStats,
            wins: state.sessionStats.wins + 1,
            streak: state.sessionStats.streak + 1,
            gamesPlayed: state.sessionStats.gamesPlayed + 1,
          },
        })),
      recordLoss: () =>
        set((state) => ({
          sessionStats: {
            ...state.sessionStats,
            losses: state.sessionStats.losses + 1,
            streak: 0,
            gamesPlayed: state.sessionStats.gamesPlayed + 1,
          },
        })),
      reset: () =>
        set({
          playerId: null,
          roomCode: null,
          gameState: null,
          isSpectating: false,
          error: null,
          toast: null,
          chatMessages: [],
          unreadChatCount: 0,
        }),
    }),
    {
      name: "coopoly-settings",
      // Migrate previous default ("emerald") once to the new Quartz & Gold default.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<GameStore>;
        const shouldMigrateToQuartz =
          (p.themeVersion ?? 0) < 2 &&
          (!p.theme || p.theme === "emerald") &&
          !isCoopolyDomain;
        const theme = shouldMigrateToQuartz
          ? ("quartz" as ThemeName)
          : p.theme && p.theme in themes
            ? p.theme
            : current.theme;
        const merged = {
          ...current,
          ...p,
          theme,
          themeVersion: 2,
          chatMessages: [],
          unreadChatCount: 0,
        } as GameStore;
        if (isMonopolyDealDomain) {
          merged.useSocialistTheme = false;
        }
        return merged;
      },
      partialize: (state) => ({
        theme: state.theme,
        themeVersion: state.themeVersion,
        useSocialistTheme: state.useSocialistTheme,
        playerId: state.playerId,
        playerName: state.playerName,
        roomCode: state.roomCode,
        preferredSettings: state.preferredSettings,
        preferredIsPublic: state.preferredIsPublic,
        tapToConfirm: state.tapToConfirm,
        sessionStats: state.sessionStats,
      }),
    },
  ),
);
