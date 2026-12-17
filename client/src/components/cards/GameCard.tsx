import { motion } from "framer-motion";
import {
  type Card,
  CardType,
  getCardTypeLabel,
  PropertyColor,
  getPropertyColorLabel,
  getPropertyName,
} from "../../types/game";
import { useI18n } from "../../i18n";
import type { Translations } from "../../i18n";
import { CARD_ASPECT } from "./CardBaseFrame";
import {
  ActionCardSvg,
  CardBackSvg,
  MoneyCardSvg,
  PropertyCardSvg,
  RainbowWildcardSvg,
  RentCardSvg,
  WildcardDualSvg,
} from "./CardArtwork";

interface GameCardProps {
  card: Card;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  orientation?: "top" | "bottom";
  disableHover?: boolean;
  scale?: number;
  useSocialistTheme?: boolean;
  width?: number;
}

function getActionRuleDescription(
  type: CardType,
  isEs: boolean,
  t: Translations,
  useSocialistTheme = false,
): string | null {
  if (useSocialistTheme) {
    const faces = { ...t.cardFaces, ...t.socialist.cardFaces };
    const rent = t.socialist.rent;
    switch (type) {
      case CardType.DebtCollector:
        return faces.payFive;
      case CardType.Birthday:
        return faces.everyonePays;
      case CardType.PassGo:
        return faces.drawTwo;
      case CardType.DoubleTheRent:
        return `2× ${rent}`;
      case CardType.SlyDeal:
        return faces.stealOneProperty;
      case CardType.ForceDeal:
        return faces.swapProperties;
      case CardType.DealBreaker:
        return faces.stealFullSet;
      case CardType.JustSayNo:
        return faces.blockAction;
      case CardType.House:
        return `+M3 ${rent}`;
      case CardType.Hotel:
        return `+M4 ${rent}`;
      default:
        return null;
    }
  }

  if (isEs) {
    switch (type) {
      case CardType.DealBreaker:
        return "Roba a cualquier jugador un grupo de propiedades completo, incluyendo sus construcciones.";
      case CardType.SlyDeal:
        return "Roba una propiedad al jugador que elijas. No puede ser parte de un grupo completo.";
      case CardType.ForceDeal:
        return "Intercambia una propiedad con otro jugador. No puede ser parte de un grupo completo.";
      case CardType.DebtCollector:
        return "Obliga a cualquier jugador de tu elección a pagarte M5 ahora mismo.";
      case CardType.Birthday:
        return "Todos los jugadores te dan M2 para celebrar tu cumpleaños.";
      case CardType.PassGo:
        return "Roba 2 cartas adicionales del mazo central.";
      case CardType.JustSayNo:
        return "Úsala en cualquier momento para cancelar una carta de acción jugada contra ti.";
      case CardType.DoubleTheRent:
        return "Juégala junto a una carta de Renta para duplicar el cobro. Cuenta como una jugada.";
      case CardType.House:
        return "Colócala en cualquier grupo completo para aumentar la renta M3. No aplica en Ferrocarriles ni Servicios.";
      case CardType.Hotel:
        return "Colócala en cualquier grupo completo que ya tenga casa para aumentar la renta M4.";
      default:
        return null;
    }
  }

  switch (type) {
    case CardType.DealBreaker:
      return "Steal a complete set of properties from any player. Includes any buildings.";
    case CardType.SlyDeal:
      return "Steal a property from any player of your choice. Cannot be part of a full set.";
    case CardType.ForceDeal:
      return "Swap any property with another player. Cannot be part of a full set.";
    case CardType.DebtCollector:
      return "Force any player of your choice to pay you M5 right now.";
    case CardType.Birthday:
      return "All players give you M2 as a birthday gift.";
    case CardType.PassGo:
      return "Draw 2 extra cards from the center deck.";
    case CardType.JustSayNo:
      return "Use any time when an action card is played against you to cancel it.";
    case CardType.DoubleTheRent:
      return "Play alongside a Rent card to double the amount owed. Counts as a move.";
    case CardType.House:
      return "Add onto any full set to increase rent by M3. Not valid on Railroads or Utilities.";
    case CardType.Hotel:
      return "Add onto any full set that already has a House to increase rent by M4.";
    default:
      return null;
  }
}

function getRentRuleDescription(isWild: boolean, isEs: boolean): string {
  if (isEs) {
    return isWild
      ? "Elige cualquier color. Obliga a un jugador de tu elección a pagarte la renta de ese color."
      : "Elige uno de estos colores. Todos los jugadores te pagan la renta de tus propiedades de ese color.";
  }
  return isWild
    ? "Choose any color. Force one player of your choice to pay you rent for properties in that color."
    : "Pick one of these colors. All players pay you rent for all properties you own in that color.";
}

function CardSvgFace({
  card,
  orientation,
  useSocialistTheme = false,
}: {
  card: Card;
  orientation?: "top" | "bottom";
  useSocialistTheme?: boolean;
}) {
  const { t, locale } = useI18n();
  const isEs = locale === "es";
  const rentLabel = useSocialistTheme ? t.socialist.rent : t.actions.rent;
  const actionHeader = useSocialistTheme
    ? t.socialist.action
    : t.cardFaces.action;

  switch (card.type) {
    case CardType.Property: {
      const color = card.colors?.[0] ?? PropertyColor.Brown;
      const name = card.name
        ? getPropertyName(card.name, useSocialistTheme)
        : getPropertyColorLabel(t, color, useSocialistTheme);
      return (
        <PropertyCardSvg
          value={card.value}
          color={color}
          name={name}
          rentLabel={rentLabel}
          ownedHeaderLines={
            isEs ? ["PROPIEDADES", "QUE TIENES"] : ["PROPERTIES", "OWNED"]
          }
          fullSetLines={isEs ? ["GRUPO", "COMPLETO"] : ["FULL", "SET"]}
        />
      );
    }

    case CardType.PropertyWildcard: {
      const colors = card.colors ?? [];
      const isRainbow =
        colors.length > 2 || colors[0] === PropertyColor.Unassigned;
      if (isRainbow) {
        return (
          <RainbowWildcardSvg
            propertyLabel={t.cardFaces.property}
            wildcardLabel={t.cardFaces.wildcard}
            anyColorLabel={t.cardFaces.anyColor}
          />
        );
      }
      const c1 = colors[0] ?? PropertyColor.Brown;
      const c2 = colors[1] ?? PropertyColor.Brown;
      const top = orientation === "bottom" ? c2 : c1;
      const bot = orientation === "bottom" ? c1 : c2;
      return (
        <WildcardDualSvg
          value={card.value}
          topColor={top}
          bottomColor={bot}
          topLabel={getPropertyColorLabel(t, top, useSocialistTheme)}
          bottomLabel={getPropertyColorLabel(t, bot, useSocialistTheme)}
          rentLabel={rentLabel}
        />
      );
    }

    case CardType.Money:
      return <MoneyCardSvg value={card.value} />;

    case CardType.RentDual:
    case CardType.RentWild: {
      const isWild = card.type === CardType.RentWild;
      const cols = (card.colors ?? []).slice(0, 2);
      return (
        <RentCardSvg
          value={card.value}
          isWild={isWild}
          colors={cols}
          actionHeader={actionHeader}
          rentTitle={rentLabel}
          description={getRentRuleDescription(isWild, isEs)}
        />
      );
    }

    default:
      return (
        <ActionCardSvg
          type={card.type}
          value={card.value}
          actionHeader={actionHeader}
          title={getCardTypeLabel(t, card.type, useSocialistTheme)}
          description={getActionRuleDescription(
            card.type,
            isEs,
            t,
            useSocialistTheme,
          )}
        />
      );
  }
}

/**
 * Refactored 250x350 Editorial SVG Monopoly Deal Card.
 * Renders as a pure scalable SVG inside a crisp rounded card shell so geometry,
 * guilloché borders, protruding corner diamonds, and typography never clip or drift.
 */
export function GameCard({
  card,
  onClick,
  selected,
  disabled,
  orientation,
  disableHover,
  scale = 1,
  useSocialistTheme = false,
  width = 96,
}: GameCardProps) {
  const cardWidth = width * scale;
  const cardHeight = Math.round(width * CARD_ASPECT * scale);
  const radius = Math.max(6, Math.round((width / 96) * 8.5 * scale));

  const interactive = !!onClick && !disabled;
  const baseShadow =
    "0 2px 0 rgba(0,0,0,0.32), 0 10px 22px -6px rgba(0,0,0,0.48), inset 0 0 0 1px rgba(255,248,230,0.45)";
  const liftedShadow =
    "0 4px 0 rgba(0,0,0,0.36), 0 22px 36px -10px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(255,248,230,0.6)";

  return (
    <motion.div
      whileHover={
        interactive && !disableHover
          ? { y: -8, rotate: 0.6, transition: { duration: 0.16 } }
          : undefined
      }
      whileTap={interactive ? { scale: 0.97 } : undefined}
      onClick={disabled ? undefined : onClick}
      style={{
        width: `${cardWidth}px`,
        height: `${cardHeight}px`,
      }}
      className={interactive ? "cursor-pointer" : ""}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: `${radius}px`,
          background: "#FFFFFF",
          position: "relative",
          overflow: "hidden",
          boxShadow: selected
            ? `0 0 0 2.5px var(--accent, #e8c46a), 0 0 22px -2px color-mix(in oklab, var(--accent, #e8c46a) 70%, transparent), ${liftedShadow}`
            : baseShadow,
          filter: disabled ? "brightness(0.82) saturate(0.85)" : undefined,
          transition:
            "transform var(--d-base) var(--ease-out-soft), box-shadow var(--d-base) var(--ease-out-soft), filter var(--d-base) var(--ease-out-soft)",
        }}
        className="select-none shrink-0"
      >
        <CardSvgFace
          card={card}
          orientation={orientation}
          useSocialistTheme={useSocialistTheme}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(128deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.01) 36%, transparent 58%, rgba(212,175,90,0.05) 100%)",
            pointerEvents: "none",
            borderRadius: "inherit",
          }}
        />
      </div>
    </motion.div>
  );
}

/** Luxury Obsidian Quartz & 24K Gold 250x350 SVG Card Back. */
export function CardBack({
  scale = 1,
  useSocialistTheme = false,
  width = 96,
}: {
  scale?: number;
  useSocialistTheme?: boolean;
  width?: number;
}) {
  const { t } = useI18n();
  const cardWidth = width * scale;
  const cardHeight = Math.round(width * CARD_ASPECT * scale);
  const radius = Math.max(6, Math.round((width / 96) * 8.5 * scale));

  return (
    <div
      style={{
        width: `${cardWidth}px`,
        height: `${cardHeight}px`,
        borderRadius: `${radius}px`,
        overflow: "hidden",
        position: "relative",
        boxShadow:
          "0 2px 0 rgba(0,0,0,0.35), 0 10px 22px -6px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(250,224,140,0.35)",
        background: "#F7F1E3",
      }}
      className="select-none shrink-0"
    >
      <CardBackSvg
        useSocialistTheme={useSocialistTheme}
        dealLabel={t.cardFaces.deal}
      />
    </div>
  );
}
