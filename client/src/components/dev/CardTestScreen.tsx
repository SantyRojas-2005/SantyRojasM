// CardTestScreen — Interactive Card Gallery showcasing every Monopoly Deal
// SVG card variant with live zoom, wildcard flip, filter tabs, theme switch,
// and enlarged card inspection modal. Accessible at `/test/cards`.

import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, RefreshCw, Sparkles, ZoomIn, X } from "lucide-react";
import { GameCard, CardBack } from "../cards/GameCard";
import { PropertyColor, CardType, getCardTypeLabel } from "../../types/game";
import type { Card } from "../../types/game";
import { useI18n } from "../../i18n";
import { useGameStore } from "../../hooks/useGameStore";
import { getTheme } from "../../theme/colors";

const NAMES_BY_COLOR: Record<string, string> = {
  brown: "Mediterranean Avenue",
  lightBlue: "Connecticut Avenue",
  pink: "St. Charles Place",
  orange: "Tennessee Avenue",
  red: "Illinois Avenue",
  yellow: "Atlantic Avenue",
  green: "Pacific Avenue",
  darkBlue: "Boardwalk",
  railroad: "Pennsylvania Railroad",
  utility: "Water Works",
};

const PROPERTY_VALUES: Record<string, number> = {
  brown: 1,
  lightBlue: 1,
  pink: 2,
  orange: 2,
  red: 3,
  yellow: 3,
  green: 4,
  darkBlue: 4,
  railroad: 2,
  utility: 2,
};

const DECK_QTY: Partial<Record<CardType, string>> = {
  [CardType.PassGo]: "10×",
  [CardType.SlyDeal]: "3×",
  [CardType.ForceDeal]: "3×",
  [CardType.DealBreaker]: "2×",
  [CardType.DebtCollector]: "3×",
  [CardType.Birthday]: "3×",
  [CardType.JustSayNo]: "3×",
  [CardType.DoubleTheRent]: "2×",
  [CardType.House]: "3×",
  [CardType.Hotel]: "2×",
  [CardType.RentDual]: "2×",
  [CardType.RentWild]: "3×",
};

let n = 0;
const cid = () => `gallery-${++n}`;

function moneyCard(value: number): Card {
  return { id: cid(), type: CardType.Money, value };
}

function propertyCard(color: PropertyColor, customName?: string): Card {
  return {
    id: cid(),
    type: CardType.Property,
    value: PROPERTY_VALUES[color] ?? 1,
    name: customName ?? NAMES_BY_COLOR[color],
    colors: [color],
  };
}

function wildcardCard(c1: PropertyColor, c2: PropertyColor, value: number): Card {
  return {
    id: cid(),
    type: CardType.PropertyWildcard,
    value,
    colors: [c1, c2],
  };
}

const rainbowColors = [
  PropertyColor.Brown,
  PropertyColor.LightBlue,
  PropertyColor.Pink,
  PropertyColor.Orange,
  PropertyColor.Red,
  PropertyColor.Yellow,
  PropertyColor.Green,
  PropertyColor.DarkBlue,
  PropertyColor.Railroad,
  PropertyColor.Utility,
];

function rainbowWildcard(): Card {
  return {
    id: cid(),
    type: CardType.PropertyWildcard,
    value: 0,
    colors: rainbowColors,
  };
}

function actionCard(type: CardType, value: number): Card {
  return { id: cid(), type, value };
}

function rentDualCard(c1: PropertyColor, c2: PropertyColor): Card {
  return {
    id: cid(),
    type: CardType.RentDual,
    value: 1,
    colors: [c1, c2],
  };
}

function rentWildCard(): Card {
  return { id: cid(), type: CardType.RentWild, value: 3 };
}

const moneyCards = [1, 2, 3, 4, 5, 10].map(moneyCard);
const propertyCards = [
  ...rainbowColors.map((c) => propertyCard(c)),
  propertyCard(PropertyColor.Utility, "Electric Company"),
];
const wildcards = [
  wildcardCard(PropertyColor.LightBlue, PropertyColor.Brown, 1),
  wildcardCard(PropertyColor.Pink, PropertyColor.Orange, 2),
  wildcardCard(PropertyColor.Red, PropertyColor.Yellow, 3),
  wildcardCard(PropertyColor.DarkBlue, PropertyColor.Green, 4),
  wildcardCard(PropertyColor.LightBlue, PropertyColor.Railroad, 4),
  wildcardCard(PropertyColor.Green, PropertyColor.Railroad, 4),
  wildcardCard(PropertyColor.Utility, PropertyColor.Railroad, 2),
];
const rainbow = [rainbowWildcard()];
const actionCards = [
  actionCard(CardType.DealBreaker, 5),
  actionCard(CardType.JustSayNo, 4),
  actionCard(CardType.SlyDeal, 3),
  actionCard(CardType.ForceDeal, 3),
  actionCard(CardType.DebtCollector, 3),
  actionCard(CardType.Birthday, 2),
  actionCard(CardType.PassGo, 1),
  actionCard(CardType.DoubleTheRent, 1),
  actionCard(CardType.House, 3),
  actionCard(CardType.Hotel, 4),
];
const rentCards = [
  rentDualCard(PropertyColor.Brown, PropertyColor.LightBlue),
  rentDualCard(PropertyColor.Pink, PropertyColor.Orange),
  rentDualCard(PropertyColor.Red, PropertyColor.Yellow),
  rentDualCard(PropertyColor.Green, PropertyColor.DarkBlue),
  rentDualCard(PropertyColor.Railroad, PropertyColor.Utility),
  rentWildCard(),
];

type CategoryFilter = "all" | "actions" | "properties" | "wildcards" | "rent" | "money";

function Section({
  title,
  count,
  children,
}: {
  title: string;
  count?: string;
  children: React.ReactNode;
}) {
  return (
    <section style={{ marginBottom: 28 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 10,
        }}
      >
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 15,
            fontWeight: 700,
            letterSpacing: "0.02em",
            color: "#f5ead0",
            display: "flex",
            alignItems: "center",
            gap: 8,
            margin: 0,
          }}
        >
          <span
            style={{
              width: 4,
              height: 14,
              borderRadius: 2,
              background: "var(--accent, #f0c14a)",
              boxShadow: "0 0 8px var(--accent, #f0c14a)",
            }}
          />
          {title}
        </h2>
        {count && (
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 10,
              letterSpacing: "0.08em",
              color: "rgba(245,234,208,0.5)",
              textTransform: "uppercase",
            }}
          >
            {count}
          </span>
        )}
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
          padding: 18,
          background:
            "linear-gradient(165deg, rgba(32,26,22,0.58) 0%, rgba(16,12,10,0.72) 100%)",
          backdropFilter: "blur(12px)",
          borderRadius: 16,
          border: "1px solid rgba(232,196,106,0.18)",
          boxShadow:
            "inset 0 1px 0 rgba(255,240,196,0.12), 0 12px 30px -12px rgba(0,0,0,0.55)",
        }}
      >
        {children}
      </div>
    </section>
  );
}

export function CardTestScreen() {
  const { t, locale } = useI18n();
  const { theme, useSocialistTheme: storeSocialist } = useGameStore();
  const themeData = getTheme(theme);

  const [cardWidth, setCardWidth] = useState(118);
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [flipped, setFlipped] = useState(false);
  const [socialist, setSocialist] = useState(storeSocialist);
  const [inspectedCard, setInspectedCard] = useState<Card | null>(null);

  const isEs = locale === "es";

  const filters: { id: CategoryFilter; label: string }[] = [
    { id: "all", label: isEs ? "Todas" : "All" },
    { id: "actions", label: isEs ? "Acciones" : "Actions" },
    { id: "properties", label: isEs ? "Propiedades" : "Properties" },
    { id: "wildcards", label: isEs ? "Comodines" : "Wildcards" },
    { id: "rent", label: isEs ? "Renta" : "Rent" },
    { id: "money", label: isEs ? "Dinero" : "Money" },
  ];

  const show = (cat: CategoryFilter) => filter === "all" || filter === cat;

  return (
    <div
      className={`${themeData.feltClass} felt-surface no-text-select`}
      style={{
        minHeight: "100vh",
        padding: "24px clamp(16px, 4vw, 40px) 48px",
        color: "#f5ead0",
        fontFamily: "var(--font-ui)",
        position: "relative",
      }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {/* Header bar */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            marginBottom: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Link
              to="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 14px",
                borderRadius: 10,
                background: "rgba(0,0,0,0.36)",
                border: "1px solid rgba(245,234,208,0.12)",
                color: "#f5ead0",
                textDecoration: "none",
                fontFamily: "var(--font-display)",
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              <ArrowLeft className="w-4 h-4" />
              {t.lobby.back}
            </Link>
            <div>
              <h1
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(22px, 3vw, 32px)",
                  fontWeight: 800,
                  letterSpacing: "-0.02em",
                  margin: 0,
                  lineHeight: 1.1,
                }}
              >
                {isEs ? "Galería de Cartas SVG" : "SVG Card Gallery"}
              </h1>
              <p
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                  letterSpacing: "0.06em",
                  color: "rgba(245,234,208,0.58)",
                  textTransform: "uppercase",
                  margin: "4px 0 0",
                }}
              >
                {isEs
                  ? "106 cartas jugables · Haz clic en cualquier carta para inspeccionarla"
                  : "106 playable cards · Click any card to inspect up close"}
              </p>
            </div>
          </div>

          {/* Interactive controls */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 10,
              background: "rgba(0,0,0,0.32)",
              padding: "8px 14px",
              borderRadius: 12,
              border: "1px solid rgba(245,234,208,0.1)",
            }}
          >
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                color: "rgba(245,234,208,0.75)",
              }}
            >
              <ZoomIn className="w-3.5 h-3.5" />
              <input
                type="range"
                min={84}
                max={164}
                value={cardWidth}
                onChange={(e) => setCardWidth(Number(e.target.value))}
                style={{ accentColor: "var(--accent, #f0c14a)", width: 90 }}
              />
              <span>{cardWidth}px</span>
            </label>

            <button
              onClick={() => setFlipped((f) => !f)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "5px 10px",
                borderRadius: 8,
                background: flipped
                  ? "color-mix(in oklab, var(--accent, #f0c14a) 22%, transparent)"
                  : "rgba(255,255,255,0.06)",
                border: "1px solid rgba(245,234,208,0.14)",
                color: flipped ? "var(--accent, #f0c14a)" : "#f5ead0",
                fontSize: 11,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {isEs ? "Voltear comodines" : "Flip Wilds"}
            </button>

            <button
              onClick={() => setSocialist((s) => !s)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "5px 10px",
                borderRadius: 8,
                background: socialist
                  ? "rgba(214,40,40,0.28)"
                  : "rgba(255,255,255,0.06)",
                border: "1px solid rgba(245,234,208,0.14)",
                color: "#f5ead0",
                fontSize: 11,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {socialist ? "Co-Opoly" : "Classic"}
            </button>
          </div>
        </div>

        {/* Filter pills */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 22,
          }}
        >
          {filters.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                style={{
                  padding: "7px 14px",
                  borderRadius: 999,
                  border: active
                    ? "1px solid var(--accent, #f0c14a)"
                    : "1px solid rgba(245,234,208,0.12)",
                  background: active
                    ? "var(--accent, #f0c14a)"
                    : "rgba(0,0,0,0.28)",
                  color: active ? "#1a1208" : "rgba(245,234,208,0.85)",
                  fontFamily: "var(--font-display)",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "all 140ms ease",
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {show("actions") && (
          <Section
            title={isEs ? "Cartas de Acción" : "Action Cards"}
            count="34 cards"
          >
            {actionCards.map((c) => (
              <div
                key={c.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <GameCard
                  card={c}
                  width={cardWidth}
                  useSocialistTheme={socialist}
                  onClick={() => setInspectedCard(c)}
                />
                {DECK_QTY[c.type] && (
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 10,
                      color: "rgba(245,234,208,0.5)",
                    }}
                  >
                    {DECK_QTY[c.type]}
                  </span>
                )}
              </div>
            ))}
          </Section>
        )}

        {show("properties") && (
          <Section
            title={isEs ? "Cartas de Propiedad" : "Property Title Deeds"}
            count="28 cards"
          >
            {propertyCards.map((c) => (
              <GameCard
                key={c.id}
                card={c}
                width={cardWidth}
                useSocialistTheme={socialist}
                onClick={() => setInspectedCard(c)}
              />
            ))}
          </Section>
        )}

        {show("wildcards") && (
          <Section
            title={isEs ? "Comodines de Propiedad" : "Property Wildcards"}
            count="11 cards"
          >
            {wildcards.map((c) => (
              <GameCard
                key={c.id}
                card={c}
                width={cardWidth}
                orientation={flipped ? "bottom" : "top"}
                useSocialistTheme={socialist}
                onClick={() => setInspectedCard(c)}
              />
            ))}
            {rainbow.map((c) => (
              <GameCard
                key={c.id}
                card={c}
                width={cardWidth}
                useSocialistTheme={socialist}
                onClick={() => setInspectedCard(c)}
              />
            ))}
          </Section>
        )}

        {show("rent") && (
          <Section
            title={isEs ? "Cartas de Renta" : "Rent Cards"}
            count="13 cards"
          >
            {rentCards.map((c) => (
              <GameCard
                key={c.id}
                card={c}
                width={cardWidth}
                useSocialistTheme={socialist}
                onClick={() => setInspectedCard(c)}
              />
            ))}
          </Section>
        )}

        {show("money") && (
          <Section
            title={isEs ? "Billetes de Dinero" : "Money Banknotes"}
            count="20 cards"
          >
            {moneyCards.map((c) => (
              <GameCard
                key={c.id}
                card={c}
                width={cardWidth}
                useSocialistTheme={socialist}
                onClick={() => setInspectedCard(c)}
              />
            ))}
          </Section>
        )}

        {filter === "all" && (
          <Section title={isEs ? "Reverso de Cartas" : "Card Backs"}>
            <CardBack width={cardWidth} />
            <CardBack width={cardWidth} useSocialistTheme />
          </Section>
        )}
      </div>

      {/* Enlarged Card Inspector Modal */}
      <AnimatePresence>
        {inspectedCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInspectedCard(null)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 100,
              background: "rgba(0,0,0,0.78)",
              backdropFilter: "blur(8px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 20,
            }}
          >
            <motion.div
              initial={{ scale: 0.88, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background:
                  "linear-gradient(180deg, rgba(28,22,20,0.96) 0%, rgba(16,10,8,0.98) 100%)",
                border: "1px solid rgba(245,234,208,0.14)",
                borderRadius: 20,
                padding: 24,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 16,
                maxWidth: 340,
                width: "100%",
                boxShadow: "var(--sh-panel)",
                position: "relative",
              }}
            >
              <button
                onClick={() => setInspectedCard(null)}
                style={{
                  position: "absolute",
                  top: 12,
                  right: 12,
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  background: "rgba(255,255,255,0.08)",
                  border: "none",
                  color: "#f5ead0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <X className="w-4 h-4" />
              </button>

              <GameCard
                card={inspectedCard}
                width={180}
                orientation={flipped ? "bottom" : "top"}
                useSocialistTheme={socialist}
                disableHover
              />

              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 18,
                    fontWeight: 800,
                    color: "#f5ead0",
                  }}
                >
                  {inspectedCard.name ??
                    getCardTypeLabel(t, inspectedCard.type, socialist)}
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 11,
                    color: "var(--accent, #f0c14a)",
                    marginTop: 4,
                  }}
                >
                  {inspectedCard.value > 0
                    ? `${isEs ? "Valor en banco" : "Bank value"}: $${inspectedCard.value}M`
                    : isEs
                      ? "Sin valor monetario"
                      : "No cash value"}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
