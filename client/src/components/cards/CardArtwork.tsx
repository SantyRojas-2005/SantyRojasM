import { useId } from "react";
import {
  CardType,
  PropertyColor,
  PROPERTY_COLOR_HEX,
  RENT_VALUES,
  SET_SIZE,
} from "../../types/game";
import {
  CARD_VIEWBOX,
  CardBaseFrame,
  MonopolyMoneySymbol,
  fitFontSize,
  splitCardTitleLines,
  wrapCardBodyLines,
} from "./CardBaseFrame";

/**
 * Pure 250x350 Editorial Monopoly Deal SVG Card Suite.
 * Every card type composes inside <CardBaseFrame /> so proportions, 10px outer
 * white margin, banknote guilloché frame, warm #FAF8F2 tinted paper, protruding
 * double-bordered 4-corner diamonds, and heavy geometric typography stay 100%
 * resolution-independent and free of clipping at every render size.
 */

const PROPERTY_BAND_FG: Record<PropertyColor, string> = {
  [PropertyColor.Brown]: "#FFFFFF",
  [PropertyColor.LightBlue]: "#0B2438",
  [PropertyColor.Pink]: "#FFFFFF",
  [PropertyColor.Orange]: "#FFFFFF",
  [PropertyColor.Red]: "#FFFFFF",
  [PropertyColor.Yellow]: "#382504",
  [PropertyColor.Green]: "#FFFFFF",
  [PropertyColor.DarkBlue]: "#FFFFFF",
  [PropertyColor.Railroad]: "#FFFFFF",
  [PropertyColor.Utility]: "#FFFFFF",
  [PropertyColor.Unassigned]: "#FFFFFF",
};

export const MONEY_PALETTE: Record<
  number,
  {
    primary: string;
    dark: string;
    light: string;
    diamondText: string;
    isDark?: boolean;
  }
> = {
  1: { primary: "#B8933C", dark: "#5C4410", light: "#EFE0AE", diamondText: "#FFFFFF" },
  2: { primary: "#C86B47", dark: "#722E14", light: "#F2C6B2", diamondText: "#FFFFFF" },
  3: { primary: "#26854E", dark: "#114525", light: "#A8DFBA", diamondText: "#FFFFFF" },
  4: { primary: "#2766A6", dark: "#11355C", light: "#A4CBEF", diamondText: "#FFFFFF" },
  5: { primary: "#7041A6", dark: "#3A185E", light: "#D0B4EE", diamondText: "#FFFFFF" },
  10: {
    primary: "#D9AD48",
    dark: "#1B150E",
    light: "#FAE08C",
    diamondText: "#1A1308",
    isDark: true,
  },
};

export const ACTION_PALETTE: Record<
  string,
  {
    border: string;
    accent: string;
    light: string;
    ink: string;
  }
> = {
  [CardType.DealBreaker]: { border: "#442F78", accent: "#6B4CB8", light: "#DED6F5", ink: "#21153E" },
  [CardType.SlyDeal]: { border: "#0E746C", accent: "#14B8A6", light: "#CCF0EB", ink: "#093834" },
  [CardType.ForceDeal]: { border: "#136688", accent: "#2897C2", light: "#CDEAF7", ink: "#0A3345" },
  [CardType.DebtCollector]: { border: "#1D783C", accent: "#2EA857", light: "#CDEED8", ink: "#0C3B1D" },
  [CardType.Birthday]: { border: "#9C4C1D", accent: "#CC682D", light: "#F6DCCB", ink: "#451E08" },
  [CardType.PassGo]: { border: "#1C6C40", accent: "#D4332A", light: "#D4EEDF", ink: "#103A22" },
  [CardType.JustSayNo]: { border: "#1C4494", accent: "#D62D2D", light: "#D4E0F9", ink: "#10244D" },
  [CardType.DoubleTheRent]: { border: "#A66A12", accent: "#E3A726", light: "#FAE8BE", ink: "#472C05" },
  [CardType.House]: { border: "#1B6934", accent: "#238A45", light: "#CDECD7", ink: "#0E381B" },
  [CardType.Hotel]: { border: "#A61E1E", accent: "#D93232", light: "#F9D2D2", ink: "#470C0C" },
};

/* ============================================================================
   Shared Iconic Graphic Vector Motifs (NO human faces / tiny eyes!)
   Clean flat editorial illustration style:
    - Outer contours: #1A1A1A (2.6–3px effective), inner details: 1.5px effective
    - Always strokeLinecap="round" & strokeLinejoin="round"
    - Crisp cel-shading (20% dark hard shadow layer + subtle white highlight)
    - Iconic Tycoon Composition: Silk Top Hat + Stylized Mustache + Bowtie +
      White Gloved Hands + Ornate Walking Cane
   ============================================================================ */

const COMIC_INK = "#1A1A1A";

function IconicTopHatMustache({
  cx = 0,
  cy = 0,
  hatColor = "#232326",
  bandColor = "#E6B84C",
  mustacheFill = "#FFFFFF",
  ink = COMIC_INK,
  tilt = -7,
  masked = false,
  monocle = false,
  scale = 1,
}: {
  cx?: number;
  cy?: number;
  hatColor?: string;
  bandColor?: string;
  mustacheFill?: string;
  ink?: string;
  tilt?: number;
  masked?: boolean;
  monocle?: boolean;
  scale?: number;
}) {
  const outerSw = +(2.7 / Math.max(scale, 0.55)).toFixed(2);
  const innerSw = +(1.5 / Math.max(scale, 0.55)).toFixed(2);

  return (
    <g
      transform={`translate(${cx}, ${cy}) scale(${scale})`}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Sculpted Vintage Silk Top Hat */}
      <g transform={`translate(0, -14) rotate(${tilt})`}>
        {/* Soft cast shadow beneath brim */}
        <ellipse cx="1" cy="5.5" rx="28" ry="5.5" fill="#000000" opacity="0.16" />
        {/* Curved brim */}
        <path
          d="M-30 2 C-26 -5 -12 -7 0 -7 C12 -7 26 -5 30 2 C25.5 7.5 12 8.5 0 8.5 C-12 8.5 -25.5 7.5 -30 2 Z"
          fill={hatColor}
          stroke={ink}
          strokeWidth={outerSw}
        />
        {/* Underside brim cel-shadow */}
        <path
          d="M-24 4 C-14 7.5 14 7.5 24 4 C16 8.2 -16 8.2 -24 4 Z"
          fill="#000000"
          opacity="0.22"
        />
        {/* Flared crown */}
        <path
          d="M-18.5 0.5 L-23 -31 C-13 -36 13 -36 23 -31 L18.5 0.5 C9 3.6 -9 3.6 -18.5 0.5 Z"
          fill={hatColor}
          stroke={ink}
          strokeWidth={outerSw}
        />
        {/* Right-side 20% hard cel-shading shadow on crown */}
        <path
          d="M5.5 -34.2 C13 -33.6 19 -32.4 23 -31 L18.5 0.5 C14 2 9.5 2.7 5.5 3 Z"
          fill="#000000"
          opacity="0.22"
        />
        {/* Left-side crisp white specular silk highlight */}
        <path
          d="M-18.5 -28.5 L-15 -3.5"
          stroke="#FFFFFF"
          strokeWidth={innerSw * 1.9}
          opacity="0.34"
        />
        <path
          d="M-11.5 -30.5 L-9.5 -2.5"
          stroke="#FFFFFF"
          strokeWidth={innerSw * 0.9}
          opacity="0.22"
        />
        {/* Crown top rim */}
        <ellipse
          cx="0"
          cy="-31"
          rx="22.4"
          ry="4.2"
          fill={hatColor}
          stroke={ink}
          strokeWidth={innerSw}
        />
        <ellipse cx="-5" cy="-31.4" rx="10" ry="1.6" fill="#FFFFFF" opacity="0.34" />
        {/* Contrast Silk Hat Band */}
        <path
          d="M-19.2 -5.5 C-9 -2.2 9 -2.2 19.2 -5.5 L18.5 0.8 C9 3.8 -9 3.8 -18.5 0.8 Z"
          fill={bandColor}
          stroke={ink}
          strokeWidth={innerSw}
        />
        {/* Hard cel-shadow on right side of hat band */}
        <path
          d="M5.5 -3.6 C11 -3.8 15.8 -4.5 19.2 -5.5 L18.5 0.8 C14.5 2 10 2.7 5.5 3 Z"
          fill="#000000"
          opacity="0.2"
        />
      </g>

      {/* Optional Sleek Bandit Mask Silhouette (Sly Deal) */}
      {masked && (
        <g transform="translate(0, 3)">
          <path
            d="M-24 -2 C-16 -10 -5 -9 0 -4.5 C5 -9 16 -10 24 -2 C21 5 10 6.5 2.5 1.5 C1 0.5 -1 0.5 -2.5 1.5 C-10 6.5 -21 5 -24 -2 Z"
            fill="#1A1A1A"
            stroke={ink}
            strokeWidth={innerSw}
          />
          <path d="M-15.5 -2.2 Q-10.5 -5 -6 -1.5 Q-10.5 0.8 -15.5 -2.2 Z" fill="#FFFFFF" />
          <path d="M15.5 -2.2 Q10.5 -5 6 -1.5 Q10.5 0.8 15.5 -2.2 Z" fill="#FFFFFF" />
        </g>
      )}

      {/* Optional Golden Monocle with Fine Chain */}
      {monocle && (
        <g transform="translate(13, 3)">
          <circle cx="0" cy="0" r="8.5" fill="#FFFFFF" fillOpacity="0.4" stroke="#D9A332" strokeWidth={innerSw * 1.4} />
          <path d="M-4 -3.5 L-1 -5.5" stroke="#FFFFFF" strokeWidth={innerSw} opacity="0.85" />
          <path d="M7.5 4.5 C12 10 11 19 6 24" fill="none" stroke="#D9A332" strokeWidth={innerSw} strokeDasharray="2 2" />
        </g>
      )}

      {/* Stylized Sweeping Gentleman Mustache (Floating Icon — Zero Face!) */}
      <g transform={`translate(0, ${masked ? 17 : 11})`}>
        {/* Soft offset shadow */}
        <path
          d="M0 -3.5 C-7 -9 -19 -7.5 -26 0.5 C-28 2.8 -25.5 7.5 -20 8.5 C-14 9.5 -7 7 0 2.5 C7 7 14 9.5 20 8.5 C25.5 7.5 28 2.8 26 0.5 C19 -7.5 7 -9 0 -3.5 Z"
          fill="#000000"
          opacity="0.18"
          transform="translate(1.5, 3)"
        />
        {/* Crisp outer sweeping mustache */}
        <path
          d="M0 -4 C-6.5 -10 -18.5 -8.5 -26.5 0 C-29 2.6 -26 8 -20 9 C-13.5 10 -6.5 7.5 0 2.2 C6.5 7.5 13.5 10 20 9 C26 8 29 2.6 26.5 0 C18.5 -8.5 6.5 -10 0 -4 Z"
          fill={mustacheFill}
          stroke={ink}
          strokeWidth={outerSw}
        />
        {/* Lower 20% hard cel-shading rim */}
        <path
          d="M-24.5 3.5 C-19.5 7.5 -11.5 8.2 0 1.2 C11.5 8.2 19.5 7.5 24.5 3.5 C23 7.4 18 9 12 8.2 C6.5 7.4 2.5 4.6 0 2.2 C-2.5 4.6 -6.5 7.4 -12 8.2 C-18 9 -23 7.4 -24.5 3.5 Z"
          fill="#000000"
          opacity="0.18"
        />
        {/* Stylistic inner flourish strokes */}
        <path d="M-4 -1.2 C-10 -3.2 -16.5 -1.4 -21 2" fill="none" stroke={ink} strokeWidth={innerSw * 0.85} opacity="0.55" />
        <path d="M4 -1.2 C10 -3.2 16.5 -1.4 21 2" fill="none" stroke={ink} strokeWidth={innerSw * 0.85} opacity="0.55" />
      </g>
    </g>
  );
}

function IconicBowtie({
  cx = 0,
  cy = 0,
  color = "#D42E2E",
  ink = COMIC_INK,
  scale = 1,
}: {
  cx?: number;
  cy?: number;
  color?: string;
  ink?: string;
  scale?: number;
}) {
  const outerSw = +(2.5 / Math.max(scale, 0.55)).toFixed(2);
  const innerSw = +(1.4 / Math.max(scale, 0.55)).toFixed(2);
  return (
    <g
      transform={`translate(${cx}, ${cy}) scale(${scale})`}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Left & right wings */}
      <path
        d="M-3 -2 L-19 -10 C-22 -4 -22 4 -19 10 L-3 2 Z"
        fill={color}
        stroke={ink}
        strokeWidth={outerSw}
      />
      <path
        d="M3 -2 L19 -10 C22 -4 22 4 19 10 L3 2 Z"
        fill={color}
        stroke={ink}
        strokeWidth={outerSw}
      />
      {/* Cel-shading right wing & lower fold */}
      <path d="M4 1 L19 10 C21.2 6.2 21.8 1.5 21 -2.5 L4 0 Z" fill="#000000" opacity="0.2" />
      <path d="M-16 -6.5 L-7 -2" stroke="#FFFFFF" strokeWidth={innerSw} opacity="0.4" />
      <line x1="-13" y1="0" x2="-6" y2="0" stroke={ink} strokeWidth={innerSw} opacity="0.55" />
      <line x1="6" y1="0" x2="13" y2="0" stroke={ink} strokeWidth={innerSw} opacity="0.55" />
      {/* Center knot */}
      <rect x="-4.5" y="-5" width="9" height="10" rx="2.5" fill={color} stroke={ink} strokeWidth={outerSw} />
    </g>
  );
}

/**
 * Classic Monopoly Deal vertical mini-card stack icon (1, 2, 3, or 4 cards).
 * The numbered front card is ALWAYS strictly upright and centered on (x, y)
 * so every row aligns cleanly into one vertical column; extra cards fan out
 * gracefully behind it to the left with crisp 2px black outlines.
 */
function MiniFannedCards({
  x,
  y,
  count,
  color,
  scale = 1,
}: {
  x: number;
  y: number;
  count: number;
  color: string;
  scale?: number;
}) {
  const cards = Math.min(Math.max(count, 1), 4);

  // Back cards peek out to the left in a classic fanned arc behind the upright front card
  const backOffsets: Array<{ dx: number; dy: number; angle: number }> =
    cards === 1
      ? []
      : cards === 2
        ? [{ dx: -6.5, dy: 1.4, angle: -17 }]
        : cards === 3
          ? [
              { dx: -12.2, dy: 3.1, angle: -30 },
              { dx: -6.0, dy: 1.3, angle: -15 },
            ]
          : [
              { dx: -16.2, dy: 4.3, angle: -37 },
              { dx: -10.8, dy: 2.6, angle: -24.5 },
              { dx: -5.4, dy: 1.2, angle: -12 },
            ];

  const renderMiniCard = (isFront: boolean) => (
    <>
      <rect
        x="-12"
        y="-16.5"
        width="24"
        height="33"
        rx="3.2"
        fill={isFront ? "#FFFFFF" : "#F3EFE4"}
        stroke="#141210"
        strokeWidth="2.05"
        strokeLinejoin="round"
      />
      {/* Colored top title-deed strip inside the rounded upper corners */}
      <path
        d="M-11 -13.3 A2.2 2.2 0 0 1 -8.8 -15.5 H8.8 A2.2 2.2 0 0 1 11 -13.3 V-8.4 H-11 Z"
        fill={color}
      />
      <line
        x1="-11.2"
        y1="-8.4"
        x2="11.2"
        y2="-8.4"
        stroke="#141210"
        strokeWidth="1.35"
      />
      {isFront && (
        <text
          x="0"
          y="4.4"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#141210"
          fontFamily="var(--font-card)"
          fontWeight="900"
          fontSize="16.5"
        >
          {count}
        </text>
      )}
    </>
  );

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {backOffsets.map((cardPos, idx) => (
        <g
          key={idx}
          transform={`translate(${cardPos.dx}, ${cardPos.dy}) rotate(${cardPos.angle} 0 12)`}
        >
          {renderMiniCard(false)}
        </g>
      ))}
      <g>{renderMiniCard(true)}</g>
    </g>
  );
}

/** Crisp centered editorial watermarks for Railroads and Utilities (12%–15% opacity). */
function PropertyTableWatermark({
  color,
  name,
}: {
  color: PropertyColor;
  name: string;
}) {
  const lower = name.toLowerCase();

  if (color === PropertyColor.Railroad) {
    // Classic side-profile vintage steam locomotive centered at (125, 206)
    return (
      <g
        transform="translate(125, 206)"
        opacity="0.135"
        fill="#181512"
        aria-hidden="true"
      >
        {/* Stylized graphic steam puffs rising from smokestack */}
        <path d="M-40 -36 C-45 -44 -34 -50 -26 -45 C-22 -52 -8 -51 -5 -43 C2 -46 10 -41 8 -34 C3 -31 -6 -32 -12 -35 C-20 -31 -34 -31 -40 -36 Z" />
        {/* Flared smokestack */}
        <path d="M-47 -32 H-31 L-34 -18 H-44 Z" />
        {/* Brass steam & sand domes + front headlamp */}
        <path d="M-24 -18 A7 7 0 0 1 -10 -18 Z" />
        <rect x="-5" y="-23" width="9" height="6" rx="2.5" />
        <rect x="-54" y="-17" width="6" height="8" rx="1.2" />
        {/* Main locomotive boiler body */}
        <rect x="-49" y="-18" width="62" height="26" rx="3" />
        {/* Engineer's cab with crisp arched window cutout */}
        <path
          fillRule="evenodd"
          d="M11 -31 H48 V-26 H44 V8 H11 Z M19 -23 H36 V-9 H19 Z"
        />
        {/* Front cowcatcher prow */}
        <polygon points="-49,8 -65,20 -46,20" />
        {/* Chassis skirt & horizontal connecting rod */}
        <rect x="-49" y="6" width="95" height="6" rx="1.5" />
        {/* Spoked pilot & driving wheels (evenodd hub cutouts) */}
        <path
          fillRule="evenodd"
          d="M-36 10 A9 9 0 1 0 -36 28 A9 9 0 1 0 -36 10 Z M-36 15 A4 4 0 1 1 -36 23 A4 4 0 1 1 -36 15 Z"
        />
        <path
          fillRule="evenodd"
          d="M-12 6 A11.5 11.5 0 1 0 -12 29 A11.5 11.5 0 1 0 -12 6 Z M-12 12.5 A5 5 0 1 1 -12 22.5 A5 5 0 1 1 -12 12.5 Z"
        />
        <path
          fillRule="evenodd"
          d="M15 6 A11.5 11.5 0 1 0 15 29 A11.5 11.5 0 1 0 15 6 Z M15 12.5 A5 5 0 1 1 15 22.5 A5 5 0 1 1 15 12.5 Z"
        />
        <path
          fillRule="evenodd"
          d="M38 11 A8.5 8.5 0 1 0 38 28 A8.5 8.5 0 1 0 38 11 Z M38 15.5 A4 4 0 1 1 38 23.5 A4 4 0 1 1 38 15.5 Z"
        />
        {/* Coupling rod across main drivers */}
        <rect x="-18" y="15.5" width="40" height="3.8" rx="1.5" />
        {/* Solid track rail line */}
        <rect x="-66" y="29" width="132" height="3.6" rx="1.4" />
      </g>
    );
  }

  if (color === PropertyColor.Utility) {
    const isWater =
      lower.includes("water") ||
      lower.includes("hydro") ||
      lower.includes("agua");

    if (isWater) {
      // Sculpted water droplet with crisp transparent specular cutout + concentric ripples
      return (
        <g
          transform="translate(125, 206)"
          opacity="0.135"
          fill="#181512"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M0 -56 C0 -56 38 -8 38 17 C38 38 21 53 0 53 C-21 53 -38 38 -38 17 C-38 -8 0 -56 0 -56 Z M-15 6 C-21 15 -20 30 -10 38 C-14 27 -13 15 -7 5 C-9 2 -13 3 -15 6 Z"
          />
          <ellipse
            cx="0"
            cy="58"
            rx="46"
            ry="7.5"
            fill="none"
            stroke="#181512"
            strokeWidth="3.2"
          />
          <ellipse
            cx="0"
            cy="58"
            rx="28"
            ry="3.8"
            fill="none"
            stroke="#181512"
            strokeWidth="2.4"
          />
        </g>
      );
    }

    // Crisp geometric lightning bolt (rayo) with inner faceted highlight cutout + spark rays
    return (
      <g
        transform="translate(125, 206)"
        opacity="0.14"
        fill="#181512"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M12 -58 L-34 7 H-4 L-18 58 L36 -11 H5 Z M2 -36 L-18 -4 H-1 L-9 29 L18 -4 H2 Z"
        />
        {/* Crisp symmetrical electric spark ticks */}
        <path
          d="M-40 -26 L-27 -18 M40 24 L27 16 M34 -34 L24 -22 M-36 32 L-25 21"
          stroke="#181512"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
      </g>
    );
  }

  return null;
}

/* ============================================================================
   1. PROPERTY TITLE DEED SVG (250x350)
   ============================================================================ */

export function PropertyCardSvg({
  value,
  color,
  name,
  rentLabel,
  ownedHeaderLines,
  fullSetLines,
}: {
  value: number;
  color: PropertyColor;
  name: string;
  rentLabel: string;
  ownedHeaderLines: [string, string];
  fullSetLines: [string, string];
}) {
  const hex = PROPERTY_COLOR_HEX[color] ?? "#7A4928";
  const fg = PROPERTY_BAND_FG[color];
  const rents = RENT_VALUES[color] ?? [];
  const setSize = SET_SIZE[color] ?? rents.length;

  // Smart multi-line wrapping with generous safe margin from both top corner diamonds
  const titleLines = splitCardTitleLines(name, 12);
  const titleFs = fitFontSize(
    titleLines,
    128,
    titleLines.length === 1 ? 17.5 : 15,
    10.2,
  );
  const lineH = titleFs * 1.14;

  // Editorial rent-table row geometry inside body y=96.5..323.5
  const isFourRows = rents.length >= 4;
  const startY = isFourRows ? 143 : rents.length === 3 ? 150 : 164;
  const stepY = isFourRows ? 38.5 : rents.length === 3 ? 48 : 60;
  const miniScale = isFourRows ? 0.88 : 1;
  const cardColX = 84;
  const rentColX = 180;

  return (
    <CardBaseFrame
      value={value}
      themeColor="#2A251F"
      diamondFill={hex}
      diamondText={fg}
      tintOpacity={0.055}
    >
      {/* 1. Full-width Title Deed colored header separated by bold 2.5px black line */}
      <rect x="26.5" y="26.5" width="197" height="70" fill={hex} />
      <rect x="26.5" y="26.5" width="197" height="18" fill="#FFFFFF" fillOpacity="0.09" />
      <line
        x1="26.5"
        y1="96.5"
        x2="223.5"
        y2="96.5"
        stroke="#141210"
        strokeWidth="2.5"
      />

      {/* Centered uppercase extra-bold property title positioned clear of corner diamonds */}
      <g>
        {titleLines.map((line, i) => {
          const yPos = 64 + (i - (titleLines.length - 1) / 2) * lineH;
          return (
            <text
              key={i}
              x="125"
              y={yPos}
              textAnchor="middle"
              dominantBaseline="central"
              fill={fg}
              fontFamily="var(--font-card)"
              fontWeight="900"
              fontSize={titleFs}
              letterSpacing="-0.015em"
            >
              {line}
            </text>
          );
        })}
      </g>

      {/* 3. Centered subtle watermark (12%-15% opacity) behind rent table for Railroads/Utilities */}
      <PropertyTableWatermark color={color} name={name} />

      {/* 2. Compact bold two-column rent table headers */}
      <text
        x={cardColX}
        y="112"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#1A1714"
        fontFamily="var(--font-card)"
        fontWeight="900"
        fontSize="8.8"
        letterSpacing="-0.01em"
      >
        {ownedHeaderLines[0].toUpperCase()}
      </text>
      <text
        x={cardColX}
        y="122.2"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#1A1714"
        fontFamily="var(--font-card)"
        fontWeight="900"
        fontSize="8.8"
        letterSpacing="-0.01em"
      >
        {ownedHeaderLines[1].toUpperCase()}
      </text>
      <text
        x={rentColX}
        y="117.2"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#1A1714"
        fontFamily="var(--font-card)"
        fontWeight="900"
        fontSize="9.8"
        letterSpacing="0.01em"
      >
        {rentLabel.toUpperCase()}
      </text>

      {/* Rent ladder rows: upright fanned card icons + thick spaced dots + Monopoly M rent */}
      {rents.map((rent, idx) => {
        const y = startY + idx * stepY;
        const isFull = idx + 1 === setSize;
        const fullLabelY = y + 16.5 * miniScale + 12.5;
        return (
          <g key={idx}>
            <MiniFannedCards
              x={cardColX}
              y={y}
              count={idx + 1}
              color={hex}
              scale={miniScale}
            />
            <line
              x1={104}
              y1={y + 1}
              x2={152}
              y2={y + 1}
              stroke="#1A1714"
              strokeWidth="3.2"
              strokeDasharray="0.1 7.6"
              strokeLinecap="round"
            />
            <MonopolyMoneySymbol
              value={rent}
              x={162}
              y={y + 0.5}
              size={isFourRows ? 19.5 : 21.5}
              color="#141210"
              align="start"
            />
            {isFull && (
              <g>
                <text
                  x={cardColX}
                  y={fullLabelY}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#1A1714"
                  fontFamily="var(--font-card)"
                  fontWeight="900"
                  fontSize="8.4"
                  letterSpacing="0.01em"
                >
                  {fullSetLines[0].toUpperCase()}
                </text>
                <text
                  x={cardColX}
                  y={fullLabelY + 9.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#1A1714"
                  fontFamily="var(--font-card)"
                  fontWeight="900"
                  fontSize="8.4"
                  letterSpacing="0.01em"
                >
                  {fullSetLines[1].toUpperCase()}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </CardBaseFrame>
  );
}

/* ============================================================================
   2. TWO-COLOR & RAINBOW PROPERTY WILDCARD SVGs (250x350)
   ============================================================================ */

export function WildcardDualSvg({
  value,
  topColor,
  bottomColor,
  topLabel,
  bottomLabel,
  rentLabel,
}: {
  value: number;
  topColor: PropertyColor;
  bottomColor: PropertyColor;
  topLabel: string;
  bottomLabel: string;
  rentLabel: string;
}) {
  const topHex = PROPERTY_COLOR_HEX[topColor] ?? "#7A4928";
  const botHex = PROPERTY_COLOR_HEX[bottomColor] ?? "#6CC2E3";
  const topFg = PROPERTY_BAND_FG[topColor];
  const botFg = PROPERTY_BAND_FG[bottomColor];

  const renderBanner = (
    label: string,
    hex: string,
    fg: string,
    inverted: boolean,
  ) => {
    const lines = splitCardTitleLines(label, 11);
    const fs = fitFontSize(lines, 130, lines.length === 1 ? 15 : 13, 9.5);
    const lh = fs * 1.12;
    return (
      <g transform={inverted ? "translate(250, 350) rotate(180)" : undefined}>
        <rect x="26.5" y="26.5" width="197" height="52" fill={hex} />
        <line x1="26.5" y1="78.5" x2="223.5" y2="78.5" stroke="#2A251F" strokeWidth="2.2" />
        {lines.map((ln, idx) => (
          <text
            key={idx}
            x="125"
            y={52.5 + (idx - (lines.length - 1) / 2) * lh}
            textAnchor="middle"
            dominantBaseline="central"
            fill={fg}
            fontFamily="var(--font-card)"
            fontWeight="900"
            fontSize={fs}
            letterSpacing="-0.02em"
          >
            {ln}
          </text>
        ))}
      </g>
    );
  };

  const renderColumn = (
    color: PropertyColor,
    hex: string,
    rotated: boolean,
  ) => {
    const rents = RENT_VALUES[color] ?? [];
    const setSize = SET_SIZE[color] ?? rents.length;
    const step = rents.length >= 4 ? 32 : 42;
    const startY = rents.length >= 4 ? 124 : rents.length === 3 ? 132 : 148;
    // Right half (x=125..223.5) upright; left half rotated 180° around (75.75, 175)
    return (
      <g transform={rotated ? "rotate(180 75.75 175)" : "translate(98.5, 0)"}>
        <text
          x="75.75"
          y="98"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#554C3E"
          fontFamily="var(--font-card)"
          fontWeight="800"
          fontSize="10"
          letterSpacing="0.06em"
        >
          {rentLabel.toUpperCase()}
        </text>
        {rents.map((r, idx) => {
          const y = startY + idx * step;
          const isFull = idx + 1 === setSize;
          return (
            <g key={idx}>
              <text
                x="41"
                y={y}
                textAnchor="start"
                dominantBaseline="central"
                fill={isFull ? hex : "#554C3E"}
                fontFamily="var(--font-card)"
                fontWeight="900"
                fontSize="14"
              >
                {idx + 1}
                {isFull ? "★" : ""}
              </text>
              <line
                x1="62"
                y1={y + 1}
                x2="78"
                y2={y + 1}
                stroke="#4A4236"
                strokeWidth="1.8"
                strokeDasharray="1 4"
                strokeLinecap="round"
                opacity="0.5"
              />
              <MonopolyMoneySymbol
                value={r}
                x={113}
                y={y}
                size={14.5}
                color="#1A1610"
                align="end"
              />
            </g>
          );
        })}
        <rect x="42" y="250" width="67" height="5" rx="2.5" fill={hex} />
      </g>
    );
  };

  return (
    <CardBaseFrame
      value={value}
      themeColor="#2A251F"
      diamondFill={topHex}
      diamondText={topFg}
      tintOpacity={0.05}
    >
      {renderBanner(topLabel, topHex, topFg, false)}
      {renderBanner(bottomLabel, botHex, botFg, true)}
      {renderColumn(bottomColor, botHex, true)}
      {renderColumn(topColor, topHex, false)}
      {/* Center divider & flip diamond */}
      <line x1="125" y1="78.5" x2="125" y2="271.5" stroke="#2A251F" strokeWidth="1.4" opacity="0.35" />
      <g transform="translate(125, 175)">
        <polygon points="0,-16 16,0 0,16 -16,0" fill="#FAF8F2" stroke="#2A251F" strokeWidth="2" />
        <text x="0" y="0.5" textAnchor="middle" dominantBaseline="central" fill="#2A251F" fontFamily="var(--font-card)" fontWeight="900" fontSize="14">
          ⇅
        </text>
      </g>
    </CardBaseFrame>
  );
}

export function RainbowWildcardSvg({
  propertyLabel,
  wildcardLabel,
  anyColorLabel,
}: {
  propertyLabel: string;
  wildcardLabel: string;
  anyColorLabel: string;
}) {
  const stripes = [
    "#7A4928",
    "#6CC2E3",
    "#D84D95",
    "#EB8126",
    "#D42E2E",
    "#ECC026",
    "#229154",
    "#1B4696",
    "#1D1D1F",
    "#708090",
  ];
  const sw = 197 / stripes.length;
  return (
    <CardBaseFrame
      value={0}
      themeColor="#A87E22"
      diamondFill="#D9AD48"
      diamondText="#FFFFFF"
      tintOpacity={0.08}
      hideCornerValues
    >
      {/* Top & bottom 10-color spectrum ribbons */}
      {stripes.map((hex, i) => (
        <rect key={`t-${i}`} x={26.5 + i * sw} y="26.5" width={sw + 0.5} height="16" fill={hex} />
      ))}
      <line x1="26.5" y1="42.5" x2="223.5" y2="42.5" stroke="#A87E22" strokeWidth="1.8" />
      {[...stripes].reverse().map((hex, i) => (
        <rect key={`b-${i}`} x={26.5 + i * sw} y="307.5" width={sw + 0.5} height="16" fill={hex} />
      ))}
      <line x1="26.5" y1="307.5" x2="223.5" y2="307.5" stroke="#A87E22" strokeWidth="1.8" />

      {/* Center Prismatic Property Fan */}
      <g transform="translate(125, 182)">
        {stripes.slice(0, 8).map((hex, i) => {
          const angle = -45.5 + i * 13;
          return (
            <g key={i} transform={`rotate(${angle})`}>
              <rect x="-18" y="-102" width="36" height="64" rx="5" fill="#FFFFFF" stroke="#2A251F" strokeWidth="2.2" />
              <rect x="-15" y="-99" width="30" height="16" rx="2.5" fill={hex} />
              <line x1="-10" y1="-72" x2="10" y2="-72" stroke="#D2C9B8" strokeWidth="2.5" />
              <line x1="-10" y1="-62" x2="6" y2="-62" stroke="#D2C9B8" strokeWidth="2.5" />
            </g>
          );
        })}
        <polygon points="0,-24 24,0 0,24 -24,0" fill="#D9AD48" stroke="#FFFFFF" strokeWidth="3" />
        <text x="0" y="1" textAnchor="middle" dominantBaseline="central" fill="#1C1408" fontFamily="var(--font-card)" fontWeight="900" fontSize="18">
          ★
        </text>
      </g>

      <text x="125" y="236" textAnchor="middle" dominantBaseline="central" fill="#241C0E" fontFamily="var(--font-card)" fontWeight="900" fontSize="18" letterSpacing="-0.02em">
        {propertyLabel.toUpperCase()}
      </text>
      <text x="125" y="258" textAnchor="middle" dominantBaseline="central" fill="#241C0E" fontFamily="var(--font-card)" fontWeight="900" fontSize="18" letterSpacing="-0.02em">
        {wildcardLabel.toUpperCase()}
      </text>
      <text x="125" y="282" textAnchor="middle" dominantBaseline="central" fill="#7A5B14" fontFamily="var(--font-card)" fontWeight="800" fontSize="11.5" letterSpacing="0.06em">
        {anyColorLabel.toUpperCase()}
      </text>
    </CardBaseFrame>
  );
}

/* ============================================================================
   3. DOUBLE-HEADED COURT PLAYING-CARD MONEY BANKNOTE SVG (250x350)
      - Tinted banknote paper with fine radial sunburst + guilloché texture
      - Much larger, commanding central double-framed diamond medallion
      - Subtle drop shadow on central Monopoly currency symbol ("M4", etc.)
      - Cel-shaded comic-ink court gentleman busts (#1A1A1A 2.6px outer, 1.5px inner)
   ============================================================================ */

export function MoneyCardSvg({ value }: { value: number }) {
  const uid = useId().replace(/:/g, "");
  const pal = MONEY_PALETTE[value] ?? MONEY_PALETTE[1];
  const ink = pal.isDark ? "#FAE08C" : COMIC_INK;

  const CourtHalf = ({ mirrored = false }: { mirrored?: boolean }) => (
    <g
      transform={mirrored ? "translate(250, 350) rotate(180)" : undefined}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Diagonal Ornate Walking Cane held by White Gloved Hand on Left */}
      <line x1="48" y1="78" x2="110" y2="152" stroke={ink} strokeWidth="5.8" />
      <line x1="49" y1="78" x2="110" y2="151" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.45" />
      {/* Gold/Thematic Diamond Cane Knob */}
      <polygon points="44,69 55,78 49,89 39,80" fill={pal.light} stroke={ink} strokeWidth="2.6" />
      {/* Left White Gloved Hand gripping cane */}
      <g transform="translate(65, 102)">
        <ellipse cx="0" cy="0" rx="10.5" ry="8.5" fill="#FFFFFF" stroke={ink} strokeWidth="2.6" />
        <path d="M-7 4 C-3 7.5 4 7.5 8 3" fill="none" stroke="#000000" strokeWidth="2.2" opacity="0.2" />
        <line x1="-4" y1="-3" x2="2" y2="-1" stroke={ink} strokeWidth="1.5" />
        <line x1="-5" y1="1.5" x2="1.5" y2="3" stroke={ink} strokeWidth="1.5" />
      </g>

      {/* Crisp Fanned Banknote held by White Gloved Hand on Right */}
      <g transform="translate(186, 86) rotate(19)">
        <rect x="-17" y="-26" width="35" height="50" rx="3.5" fill={pal.light} stroke={ink} strokeWidth="2.7" />
        <rect x="6" y="-24" width="10" height="46" rx="1.5" fill="#000000" opacity="0.18" />
        <rect x="-11.5" y="-20.5" width="24" height="39" rx="2" fill="#FFFDF8" stroke={pal.primary} strokeWidth="1.5" />
        <text
          x="0.5"
          y="0"
          textAnchor="middle"
          dominantBaseline="central"
          fill={pal.dark}
          fontFamily="var(--font-card)"
          fontWeight="900"
          fontSize="16"
        >
          {value}
        </text>
      </g>
      {/* Right White Gloved Hand presenting banknote */}
      <g transform="translate(170, 107)">
        <path
          d="M-13 -4 C-15 -12 -4 -17 7 -13 C15 -11 17 -2 12 6 C8 12 -5 12 -12 7 Z"
          fill="#FFFFFF"
          stroke={ink}
          strokeWidth="2.7"
        />
        <path d="M-10 6 C-4 10 6 10 11 5 C13 1 13 -4 11 -8 C10 2 2 6 -10 6 Z" fill="#000000" opacity="0.18" />
        <path d="M-4 -7 L3.5 -4 M-5.5 -2 L3 1 M-4.5 3.5 L2.5 5.5" stroke={ink} strokeWidth="1.5" />
      </g>

      {/* Iconic Top Hat + Sweeping Mustache + Crisp Bowtie (Zero face!) */}
      <IconicBowtie cx={125} cy={113} color={pal.primary} ink={ink} scale={0.85} />
      <IconicTopHatMustache
        cx={124}
        cy={85}
        hatColor={pal.isDark ? "#231B0E" : pal.primary}
        bandColor={pal.isDark ? "#FAE08C" : "#FFFFFF"}
        mustacheFill="#FFFFFF"
        ink={ink}
        tilt={-7}
        scale={0.96}
      />
    </g>
  );

  return (
    <CardBaseFrame
      value={value}
      themeColor={pal.primary}
      diamondFill={pal.primary}
      diamondText={pal.diamondText}
      darkInnerBg={pal.isDark ? "#17120C" : undefined}
      outerMarginColor={pal.isDark ? "#F7F1E3" : "#FFFFFF"}
      tintOpacity={0.11}
    >
      <defs>
        <linearGradient id={`mdia-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={pal.primary} />
          <stop offset="100%" stopColor={pal.isDark ? "#8F6918" : pal.dark} />
        </linearGradient>
        <pattern
          id={`mgui-${uid}`}
          width="18"
          height="18"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 9 Q4.5 3 9 9 T18 9 M0 9 Q4.5 15 9 9 T18 9"
            fill="none"
            stroke={pal.primary}
            strokeWidth="0.8"
            opacity="0.24"
          />
          <circle cx="9" cy="9" r="1.2" fill={pal.primary} opacity="0.18" />
        </pattern>
      </defs>

      {/* Banknote textured background: soft thematic wash + fine radial sunburst + guilloché */}
      <rect
        x="26.5"
        y="26.5"
        width="197"
        height="297"
        fill={pal.isDark ? "#17120C" : pal.light}
        fillOpacity={pal.isDark ? 1 : 0.28}
      />
      <rect x="26.5" y="26.5" width="197" height="297" fill={`url(#mgui-${uid})`} />
      {/* Fine radial engraving rays emanating from center diamond */}
      <g transform="translate(125, 175)" opacity={pal.isDark ? 0.16 : 0.14}>
        {Array.from({ length: 36 }, (_, i) => (
          <line
            key={i}
            x1="0"
            y1="-32"
            x2="0"
            y2="-185"
            stroke={pal.isDark ? "#FAE08C" : pal.primary}
            strokeWidth={i % 2 === 0 ? "1.4" : "0.7"}
            transform={`rotate(${i * 10})`}
          />
        ))}
        {/* Subtle concentric guilloché rings */}
        <circle cx="0" cy="0" r="96" fill="none" stroke={pal.primary} strokeWidth="1" strokeDasharray="3 3" />
        <circle cx="0" cy="0" r="118" fill="none" stroke={pal.primary} strokeWidth="0.9" />
      </g>

      <CourtHalf />
      <CourtHalf mirrored />

      {/* Protagonist Giant Central Double-Framed Banknote Diamond */}
      <g transform="translate(125, 175)" strokeLinecap="round" strokeLinejoin="round">
        {/* Soft grounded drop shadow behind central diamond */}
        <polygon
          points="0,-78 78,0 0,78 -78,0"
          fill="#000000"
          opacity="0.18"
          transform="translate(2, 4)"
        />
        {/* Outer crisp cream/dark double-frame plaque */}
        <polygon
          points="0,-78 78,0 0,78 -78,0"
          fill={pal.isDark ? "#1A140C" : "#FAF8F2"}
          stroke={ink}
          strokeWidth="3"
        />
        {/* Secondary thematic frame line */}
        <polygon
          points="0,-71.5 71.5,0 0,71.5 -71.5,0"
          fill="none"
          stroke={pal.primary}
          strokeWidth="2.1"
        />
        {/* Main colored diamond body */}
        <polygon
          points="0,-65 65,0 0,65 -65,0"
          fill={`url(#mdia-${uid})`}
          stroke={ink}
          strokeWidth="2.6"
        />
        {/* Cel-shading highlight facet (upper-left) & 20% hard shadow facet (lower-right) */}
        <polygon
          points="0,-63 63,0 0,0 -63,0"
          fill="#FFFFFF"
          opacity="0.12"
        />
        <polygon
          points="63,0 0,63 -63,0 0,12"
          fill="#000000"
          opacity="0.2"
        />
        {/* Crisp double inner ornamental frame rules */}
        <polygon
          points="0,-57 57,0 0,57 -57,0"
          fill="none"
          stroke={pal.isDark ? "#FAE08C" : "#FFFFFF"}
          strokeWidth="2.4"
        />
        <polygon
          points="0,-50.5 50.5,0 0,50.5 -50.5,0"
          fill="none"
          stroke={pal.isDark ? "#FAE08C" : "#FFFFFF"}
          strokeWidth="1.2"
          strokeDasharray="4 2.5"
          opacity="0.82"
        />
        {/* Protagonist Currency Symbol with Subtle Drop Shadow */}
        <MonopolyMoneySymbol
          value={value}
          x={0}
          y={1}
          size={value >= 10 ? 41 : 52}
          color={pal.isDark ? "#FAE08C" : "#FFFFFF"}
          shadowColor="#000000"
          shadowOffset={{ dx: 2.6, dy: 3.2 }}
          shadowOpacity={0.32}
        />
      </g>
    </CardBaseFrame>
  );
}

/* ============================================================================
   4. ACTION CARD SVG (250x350)
      - 40% larger hero illustration zone (x=36..214, y=60..206)
      - Clean flat comic/editorial ink (#1A1A1A 2.6–3px outer, 1.5px inner,
        round caps/joins) + crisp cel-shading (20% shadow + white highlight)
      - Iconic Top Hat + Mustache + White Gloved Hands (zero tiny faces!)
      - Solid 3D isometric plastic token House & Hotel (3-tone + plinth + door)
      - Bold uppercase title + legible 2–4 line rule description underneath
   ============================================================================ */

export function ActionCardSvg({
  type,
  value,
  actionHeader,
  title,
  description,
}: {
  type: CardType;
  value: number;
  actionHeader: string;
  title: string;
  description: string | null;
}) {
  const uid = useId().replace(/:/g, "");
  const pal = ACTION_PALETTE[type] ?? ACTION_PALETTE[CardType.PassGo];
  const titleLines = splitCardTitleLines(title, 15);
  const titleFs = fitFontSize(
    titleLines,
    174,
    titleLines.length === 1 ? 18.5 : 15.6,
    11.5,
  );
  const descLines = description ? wrapCardBodyLines(description, 27, 4) : [];
  const descFs = descLines.length >= 4 ? 10.2 : 10.8;
  const descLeading = descFs * 1.26;
  const titleBaseY = titleLines.length === 1 ? 221 : 216;
  const descStartY =
    titleLines.length === 1 ? 242 : 216 + titleFs * 1.15 + 17;

  return (
    <CardBaseFrame
      value={value}
      themeColor={pal.border}
      diamondFill={pal.border}
      diamondText="#FFFFFF"
      tintOpacity={0.075}
    >
      <defs>
        <linearGradient id={`ag-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={pal.accent} />
          <stop offset="100%" stopColor={pal.border} />
        </linearGradient>
        <radialGradient id={`sh-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Top centered heavy geometric ACCIÓN header */}
      <text
        x="125"
        y="46"
        textAnchor="middle"
        dominantBaseline="central"
        fill={pal.ink}
        fontFamily="var(--font-card)"
        fontWeight="900"
        fontSize="15.5"
        letterSpacing="0.04em"
      >
        {actionHeader.toUpperCase()}
      </text>

      {/* Hero Editorial Illustration Zone (+40% larger: x=36..214, y=60..206) */}
      <g strokeLinecap="round" strokeLinejoin="round">
        {/* === DEAL BREAKER / FACTOR DECISIVO === */}
        {type === CardType.DealBreaker && (
          <g>
            {/* Geometric editorial diamond backdrop */}
            <polygon
              points="125,62 204,132 125,202 46,132"
              fill={pal.light}
              fillOpacity="0.6"
              stroke={pal.border}
              strokeWidth="2.4"
            />
            <polygon
              points="125,72 194,132 125,192 56,132"
              fill="none"
              stroke={pal.border}
              strokeWidth="1.2"
              opacity="0.55"
            />

            {/* Isometric Skyscraper Tower (Left) with 3-tone Cel-Shading */}
            <g>
              {/* Tower main sunlit face */}
              <polygon
                points="58,92 84,82 84,186 58,186"
                fill="#FFFDF8"
                stroke={COMIC_INK}
                strokeWidth="2.7"
              />
              {/* Tower right shadow flank (20% cel-shading) */}
              <polygon
                points="84,82 108,92 108,186 84,186"
                fill={pal.light}
                stroke={COMIC_INK}
                strokeWidth="2.7"
              />
              <polygon
                points="84,82 108,92 108,186 84,186"
                fill="#000000"
                opacity="0.18"
              />
              {/* Art Deco spire */}
              <polygon
                points="77,84 84,68 91,84"
                fill={pal.accent}
                stroke={COMIC_INK}
                strokeWidth="2.4"
              />
              {/* Crisp tower window grid */}
              {[98, 111, 124, 137, 150].map((wy) => (
                <g key={wy}>
                  <rect x="64" y={wy} width="6" height="7" rx="1" fill={pal.border} />
                  <rect x="73.5" y={wy} width="6" height="7" rx="1" fill={pal.border} />
                  <rect x="89" y={wy + 2} width="6" height="7" rx="1" fill={pal.ink} opacity="0.65" />
                  <rect x="98" y={wy + 2} width="5.5" height="7" rx="1" fill={pal.ink} opacity="0.65" />
                </g>
              ))}
              {/* Foreground Monopoly House + Bold Takeover Arrow */}
              <polygon
                points="46,154 74,132 102,154 94,154 94,188 54,188 54,154"
                fill="#FFFFFF"
                stroke={COMIC_INK}
                strokeWidth="2.8"
              />
              <polygon
                points="74,132 102,154 94,154 94,188 74,188"
                fill="#000000"
                opacity="0.12"
              />
              {/* Bold takeover arrow */}
              <path
                d="M74 179 V148 M64 157 L74 146 L84 157"
                fill="none"
                stroke={pal.accent}
                strokeWidth="4.2"
              />
            </g>

            {/* Iconic Top Hat + Sweeping Mustache + Bowtie (Right) */}
            <IconicBowtie cx={162} cy={176} color={pal.accent} ink={COMIC_INK} scale={0.95} />
            <IconicTopHatMustache
              cx={160}
              cy={138}
              hatColor={pal.border}
              bandColor="#FFFFFF"
              ink={COMIC_INK}
              tilt={9}
              scale={1.08}
            />

            {/* Triumphant White Gloved Pointing Hand + Action Spark */}
            <g transform="translate(124, 102) rotate(-14)">
              <path
                d="M-8 14 L-8 -2 C-8 -6 -3 -6 -3 -2 V-16 C-3 -20 3 -20 3 -16 V-2 C6 -4 10 -2 10 2 C13 2 15 6 13 10 C12 16 7 20 -1 20 C-7 20 -10 17 -8 14 Z"
                fill="#FFFFFF"
                stroke={COMIC_INK}
                strokeWidth="2.7"
              />
              <path
                d="M2 18 C7 18 11 14 12 8 C12 4 10 2 8 2 C8 10 4 15 -4 17 Z"
                fill="#000000"
                opacity="0.18"
              />
              <line x1="2" y1="2" x2="2" y2="10" stroke={COMIC_INK} strokeWidth="1.5" />
              <line x1="7" y1="4" x2="6.5" y2="11" stroke={COMIC_INK} strokeWidth="1.5" />
            </g>
            {/* Comic burst ticks */}
            <path
              d="M111 72 L114 80 M133 70 L130 78 M102 84 L110 87"
              stroke={pal.accent}
              strokeWidth="2.8"
            />
          </g>
        )}

        {/* === IT'S MY BIRTHDAY / ¡ES TU CUMPLEAÑOS! === */}
        {type === CardType.Birthday && (
          <g>
            {/* Classic double-framed Art Deco diamond backdrop */}
            <polygon
              points="125,62 202,133 125,204 48,133"
              fill={pal.light}
              fillOpacity="0.65"
              stroke={pal.border}
              strokeWidth="3"
            />
            <polygon
              points="125,73 191,133 125,193 59,133"
              fill="none"
              stroke={pal.border}
              strokeWidth="1.5"
            />

            {/* Grounded shadow under gift */}
            <ellipse cx="125" cy="193" rx="48" ry="8" fill={`url(#sh-${uid})`} />

            {/* Big Celebratory Cel-Shaded Gift Box */}
            <g transform="translate(125, 160)">
              {/* Box base */}
              <rect
                x="-38"
                y="-19"
                width="76"
                height="50"
                rx="5"
                fill="#FFF8EC"
                stroke={COMIC_INK}
                strokeWidth="2.8"
              />
              {/* 20% hard cel-shadow on right side + beneath lid */}
              <rect x="14" y="-17" width="22" height="46" rx="2" fill="#000000" opacity="0.16" />
              <rect x="-36" y="-17" width="72" height="8" fill="#000000" opacity="0.14" />
              {/* Vertical & horizontal satin ribbons */}
              <rect x="-8.5" y="-19" width="17" height="50" fill={pal.accent} stroke={COMIC_INK} strokeWidth="1.6" />
              <rect x="-38" y="0" width="76" height="12" fill={pal.accent} stroke={COMIC_INK} strokeWidth="1.6" />
              {/* Overhanging gift lid */}
              <rect
                x="-43"
                y="-31"
                width="86"
                height="16"
                rx="4.5"
                fill="#FFFDF8"
                stroke={COMIC_INK}
                strokeWidth="2.8"
              />
              <rect x="16" y="-29" width="25" height="12" rx="2" fill="#000000" opacity="0.16" />
              <rect x="-8.5" y="-31" width="17" height="16" fill={pal.accent} stroke={COMIC_INK} strokeWidth="1.6" />
              {/* White lid specular highlight */}
              <line x1="-36" y1="-26.5" x2="-15" y2="-26.5" stroke="#FFFFFF" strokeWidth="2.4" opacity="0.7" />
              {/* Sculptural double bow loops */}
              <path
                d="M-3 -31 C-16 -49 -34 -42 -26 -31 Z"
                fill={pal.accent}
                stroke={COMIC_INK}
                strokeWidth="2.6"
              />
              <path
                d="M3 -31 C16 -49 34 -42 26 -31 Z"
                fill={pal.accent}
                stroke={COMIC_INK}
                strokeWidth="2.6"
              />
              <path
                d="M3 -31 C14 -45 27 -41 25 -31 H3 Z"
                fill="#000000"
                opacity="0.18"
              />
              <circle cx="0" cy="-31" r="6" fill={pal.border} stroke={COMIC_INK} strokeWidth="2.4" />
            </g>

            {/* Two Crisp White Gloved Hands Presenting the Gift */}
            <g transform="translate(80, 158)">
              <path
                d="M-12 -10 C-4 -14 8 -12 12 -4 C14 4 10 13 0 13 C-10 13 -16 6 -12 -10 Z"
                fill="#FFFFFF"
                stroke={COMIC_INK}
                strokeWidth="2.8"
              />
              <path d="M-9 7 C-3 12 6 11 10 5 C4 9 -3 9 -9 7 Z" fill="#000000" opacity="0.2" />
              <line x1="-2" y1="-4" x2="7" y2="-4" stroke={COMIC_INK} strokeWidth="1.5" />
              <line x1="-2" y1="1.5" x2="7.5" y2="1.5" stroke={COMIC_INK} strokeWidth="1.5" />
              <line x1="-1" y1="6.5" x2="6" y2="6.5" stroke={COMIC_INK} strokeWidth="1.5" />
            </g>
            <g transform="translate(170, 158) scale(-1, 1)">
              <path
                d="M-12 -10 C-4 -14 8 -12 12 -4 C14 4 10 13 0 13 C-10 13 -16 6 -12 -10 Z"
                fill="#FFFFFF"
                stroke={COMIC_INK}
                strokeWidth="2.8"
              />
              <path d="M-9 7 C-3 12 6 11 10 5 C4 9 -3 9 -9 7 Z" fill="#000000" opacity="0.2" />
              <line x1="-2" y1="-4" x2="7" y2="-4" stroke={COMIC_INK} strokeWidth="1.5" />
              <line x1="-2" y1="1.5" x2="7.5" y2="1.5" stroke={COMIC_INK} strokeWidth="1.5" />
              <line x1="-1" y1="6.5" x2="6" y2="6.5" stroke={COMIC_INK} strokeWidth="1.5" />
            </g>

            {/* Iconic Floating Top Hat + Sweeping Mustache above the gift */}
            <IconicTopHatMustache
              cx={125}
              cy={103}
              hatColor={pal.border}
              bandColor="#FFFFFF"
              ink={COMIC_INK}
              tilt={0}
              scale={0.96}
            />

            {/* Festive geometric confetti sparkles */}
            <polygon points="62,90 65,97 72,100 65,103 62,110 59,103 52,100 59,97" fill={pal.accent} />
            <polygon points="188,88 190.5,93.5 196,96 190.5,98.5 188,104 185.5,98.5 180,96 185.5,93.5" fill={pal.accent} />
          </g>
        )}

        {/* === HOUSE / CASA (Solid 3D Isometric Plastic Token — 3 Tones + Plinth + Door) === */}
        {type === CardType.House && (
          <g>
            {/* Grounded cast shadow */}
            <ellipse cx="126" cy="186" rx="72" ry="15" fill={`url(#sh-${uid})`} />

            {/* Molded Plastic Base Plinth (3-tone bottom lip like real Monopoly plastic house) */}
            <polygon
              points="52,163 116,189 116,196 52,170"
              fill="#114F27"
              stroke={COMIC_INK}
              strokeWidth="2.6"
            />
            <polygon
              points="116,189 198,166 198,173 116,196"
              fill="#1B753A"
              stroke={COMIC_INK}
              strokeWidth="2.6"
            />

            {/* Left Shadow Wall (Dark Tone) */}
            <polygon
              points="56,118 116,142 116,189 56,164"
              fill="#166832"
              stroke={COMIC_INK}
              strokeWidth="2.8"
            />
            {/* Front Sunlit Wall (Medium Tone) */}
            <polygon
              points="116,142 194,120 194,166 116,189"
              fill="#22994B"
              stroke={COMIC_INK}
              strokeWidth="2.8"
            />
            {/* Hard cel-shadow cast under overhanging roof eave */}
            <polygon
              points="116,142 194,120 194,130 116,152"
              fill="#000000"
              opacity="0.22"
            />
            <polygon
              points="56,118 116,142 116,151 56,127"
              fill="#000000"
              opacity="0.2"
            />

            {/* Left Gable Triangle (Dark/Medium-Dark Tone) */}
            <polygon
              points="56,118 86,74 116,142"
              fill="#197538"
              stroke={COMIC_INK}
              strokeWidth="2.8"
            />
            {/* Small gable attic vent detail */}
            <polygon
              points="80,104 86,95 92,109"
              fill="#0E4420"
              stroke={COMIC_INK}
              strokeWidth="1.5"
            />

            {/* Marked Recessed Front Doorway with Step Ledge */}
            <polygon
              points="142,181 142,150 162,144.5 162,175.5"
              fill="#114F27"
              stroke={COMIC_INK}
              strokeWidth="2.2"
            />
            {/* Inner door panel & highlight frame */}
            <polygon
              points="146,179.5 146,152.5 161,148.2 161,175"
              fill="#1A7037"
              stroke={COMIC_INK}
              strokeWidth="1.4"
            />
            <circle cx="157" cy="164" r="1.7" fill="#DCFCE7" />
            {/* Side wall molded window */}
            <polygon
              points="76,140 94,147.5 94,164 76,156.5"
              fill="#0F4823"
              stroke={COMIC_INK}
              strokeWidth="1.8"
            />
            <line x1="85" y1="143.8" x2="85" y2="160.2" stroke="#34C769" strokeWidth="1.4" opacity="0.6" />

            {/* Light Sunlit Roof Slope (Light Tone + Bright Ridge Highlight) */}
            <polygon
              points="84,70 164,56 204,119 116,144"
              fill="#34C769"
              stroke={COMIC_INK}
              strokeWidth="2.9"
            />
            {/* Roof overhang edge thickness */}
            <polygon
              points="116,144 204,119 204,125 116,150"
              fill="#1A7A3B"
              stroke={COMIC_INK}
              strokeWidth="2.2"
            />
            <polygon
              points="46,118 84,70 90,74 52,122"
              fill="#25A352"
              stroke={COMIC_INK}
              strokeWidth="2.5"
            />
            {/* Crisp white roof ridge & specular highlight */}
            <line
              x1="88"
              y1="72.5"
              x2="161"
              y2="59.5"
              stroke="#FFFFFF"
              strokeWidth="3.6"
              opacity="0.55"
            />
            <polygon
              points="96,86 156,75 170,96 108,108"
              fill="#FFFFFF"
              opacity="0.16"
            />

            {/* 3D Molded Chimney */}
            <polygon
              points="137,54 148,51 148,79 137,82"
              fill="#156430"
              stroke={COMIC_INK}
              strokeWidth="2.3"
            />
            <polygon
              points="148,51 160,55 160,82 148,79"
              fill="#27A854"
              stroke={COMIC_INK}
              strokeWidth="2.3"
            />
            <polygon
              points="137,54 148,51 160,55 149,58"
              fill="#3ED474"
              stroke={COMIC_INK}
              strokeWidth="2.1"
            />
          </g>
        )}

        {/* === HOTEL (Solid 3D Isometric Plastic Token — 3 Tones + Plinth + Grand Door & Windows) === */}
        {type === CardType.Hotel && (
          <g>
            {/* Grounded cast shadow */}
            <ellipse cx="126" cy="190" rx="76" ry="15" fill={`url(#sh-${uid})`} />

            {/* Molded Plastic Base Plinth */}
            <polygon
              points="46,162 112,190 112,198 46,170"
              fill="#6E1111"
              stroke={COMIC_INK}
              strokeWidth="2.6"
            />
            <polygon
              points="112,190 204,164 204,172 112,198"
              fill="#9E1919"
              stroke={COMIC_INK}
              strokeWidth="2.6"
            />

            {/* Left Shadow Flank (Dark Tone) */}
            <polygon
              points="50,94 112,118 112,190 50,164"
              fill="#911717"
              stroke={COMIC_INK}
              strokeWidth="2.8"
            />
            {/* Front Grand Facade (Medium Tone) */}
            <polygon
              points="112,118 200,94 200,165 112,190"
              fill="#D42828"
              stroke={COMIC_INK}
              strokeWidth="2.8"
            />
            {/* Hard cel-shadow cast beneath roof eave */}
            <polygon
              points="112,118 200,94 200,104 112,128"
              fill="#000000"
              opacity="0.22"
            />
            <polygon
              points="50,94 112,118 112,127 50,103"
              fill="#000000"
              opacity="0.2"
            />

            {/* Left Gable Peak (Dark-Medium Tone) */}
            <polygon
              points="50,94 81,64 112,118"
              fill="#A61C1C"
              stroke={COMIC_INK}
              strokeWidth="2.8"
            />

            {/* Grand Recessed Hotel Lobby Doorway + Marquee Awning */}
            <polygon
              points="144,180.5 144,154 168,147 168,173.5"
              fill="#5C0D0D"
              stroke={COMIC_INK}
              strokeWidth="2.2"
            />
            <line x1="156" y1="150.5" x2="156" y2="177" stroke="#FDE68A" strokeWidth="1.5" opacity="0.7" />
            {/* Small molded awning ledge above door */}
            <polygon
              points="140,154.5 171,145.5 175,149.5 144,158.5"
              fill="#F25555"
              stroke={COMIC_INK}
              strokeWidth="2"
            />

            {/* Crisp Isometric Window Rows on Front & Side Facades */}
            {[0, 1].map((row) =>
              [0, 1, 2].map((col) => {
                const wx = 122 + col * 24;
                const wy = 123 + row * 17 - col * 6.5;
                return (
                  <polygon
                    key={`fw-${row}-${col}`}
                    points={`${wx},${wy} ${wx + 13},${wy - 3.6} ${wx + 13},${wy + 7.4} ${wx},${wy + 11}`}
                    fill="#FEF3C7"
                    stroke={COMIC_INK}
                    strokeWidth="1.6"
                  />
                );
              }),
            )}
            {[0, 1].map((row) =>
              [0, 1].map((col) => {
                const wx = 61 + col * 22;
                const wy = 114 + row * 22 + col * 8.5;
                return (
                  <polygon
                    key={`sw-${row}-${col}`}
                    points={`${wx},${wy} ${wx + 12},${wy + 4.8} ${wx + 12},${wy + 16.5} ${wx},${wy + 11.7}`}
                    fill="#5C0D0D"
                    stroke={COMIC_INK}
                    strokeWidth="1.6"
                  />
                );
              }),
            )}

            {/* Bright Sunlit Pitched Roof (Light Tone + Specular Ridge) */}
            <polygon
              points="80,62 168,48 208,94 112,120"
              fill="#F04747"
              stroke={COMIC_INK}
              strokeWidth="2.9"
            />
            {/* Roof fascia edge */}
            <polygon
              points="112,120 208,94 208,100 112,126"
              fill="#A61B1B"
              stroke={COMIC_INK}
              strokeWidth="2.2"
            />
            <polygon
              points="43,95 80,62 85,66 48,99"
              fill="#D42828"
              stroke={COMIC_INK}
              strokeWidth="2.4"
            />
            {/* White roof ridge gleam */}
            <line
              x1="84"
              y1="64"
              x2="165"
              y2="51"
              stroke="#FFFFFF"
              strokeWidth="3.6"
              opacity="0.55"
            />
            <polygon
              points="96,74 162,63 176,80 110,94"
              fill="#FFFFFF"
              opacity="0.16"
            />
          </g>
        )}

        {/* === SLY DEAL / TRATO ASTUTO === */}
        {type === CardType.SlyDeal && (
          <g>
            <polygon
              points="125,62 204,132 125,202 46,132"
              fill={pal.light}
              fillOpacity="0.6"
              stroke={pal.border}
              strokeWidth="2.4"
            />

            {/* Tilted Orange Property Card Being Plucked */}
            <g transform="translate(174, 134) rotate(14)">
              <rect
                x="-24"
                y="-34"
                width="48"
                height="68"
                rx="5"
                fill="#FFFDF8"
                stroke={COMIC_INK}
                strokeWidth="2.8"
              />
              <rect x="10" y="-32" width="12" height="64" rx="2" fill="#000000" opacity="0.12" />
              <rect x="-21" y="-31" width="42" height="16" rx="2.5" fill="#EB8126" stroke={COMIC_INK} strokeWidth="1.6" />
              <line x1="-13" y1="-4" x2="13" y2="-4" stroke="#64748B" strokeWidth="2.5" />
              <line x1="-13" y1="7" x2="8" y2="7" stroke="#64748B" strokeWidth="2.5" />
              <line x1="-13" y1="18" x2="11" y2="18" stroke="#64748B" strokeWidth="2.5" />
            </g>

            {/* Iconic Masked Top Hat + Mustache (Left) */}
            <IconicTopHatMustache
              cx={96}
              cy={116}
              hatColor={pal.border}
              bandColor="#FFFFFF"
              ink={COMIC_INK}
              tilt={-11}
              masked
              scale={1.12}
            />

            {/* Sneaky White Gloved Hand Plucking the Card */}
            <g transform="translate(132, 162) rotate(-8)">
              <path
                d="M-32 4 H-4 C-1 -5 8 -10 17 -6 C21 -4 20 1 15 2 L24 3 C28 4 28 10 23 11 L16 12 C20 16 17 21 10 21 H-8 C-18 21 -25 16 -32 14 Z"
                fill="#FFFFFF"
                stroke={COMIC_INK}
                strokeWidth="2.8"
              />
              <path d="M-12 18 H12 C17 18 19 14 17 11 C12 15 2 16 -12 15 Z" fill="#000000" opacity="0.18" />
              <line x1="2" y1="6" x2="16" y2="6" stroke={COMIC_INK} strokeWidth="1.5" />
              <line x1="2" y1="12" x2="14" y2="12" stroke={COMIC_INK} strokeWidth="1.5" />
            </g>
          </g>
        )}

        {/* === FORCED DEAL / TRATO FORZADO === */}
        {type === CardType.ForceDeal && (
          <g>
            <polygon
              points="125,62 204,132 125,202 46,132"
              fill={pal.light}
              fillOpacity="0.58"
              stroke={pal.border}
              strokeWidth="2.4"
            />

            {/* Upper-Left Pink Property Card */}
            <g transform="translate(82, 120) rotate(-12)">
              <rect x="-25" y="-34" width="50" height="68" rx="5" fill="#FFFDF8" stroke={COMIC_INK} strokeWidth="2.8" />
              <rect x="10" y="-32" width="13" height="64" rx="2" fill="#000000" opacity="0.12" />
              <rect x="-22" y="-31" width="44" height="16" rx="2.5" fill="#D84D95" stroke={COMIC_INK} strokeWidth="1.6" />
              <line x1="-13" y1="-4" x2="13" y2="-4" stroke="#64748B" strokeWidth="2.5" />
              <line x1="-13" y1="8" x2="8" y2="8" stroke="#64748B" strokeWidth="2.5" />
            </g>

            {/* Lower-Right Light-Blue Property Card */}
            <g transform="translate(168, 144) rotate(12)">
              <rect x="-25" y="-34" width="50" height="68" rx="5" fill="#FFFDF8" stroke={COMIC_INK} strokeWidth="2.8" />
              <rect x="10" y="-32" width="13" height="64" rx="2" fill="#000000" opacity="0.12" />
              <rect x="-22" y="-31" width="44" height="16" rx="2.5" fill="#6CC2E3" stroke={COMIC_INK} strokeWidth="1.6" />
              <line x1="-13" y1="-4" x2="13" y2="-4" stroke="#64748B" strokeWidth="2.5" />
              <line x1="-13" y1="8" x2="8" y2="8" stroke="#64748B" strokeWidth="2.5" />
            </g>

            {/* Bold Comic Cel-Shaded Top Swap Arrow */}
            <path
              d="M108 84 C132 69 162 76 174 96"
              fill="none"
              stroke={COMIC_INK}
              strokeWidth="10.5"
            />
            <path
              d="M108 84 C132 69 162 76 174 96"
              fill="none"
              stroke={pal.border}
              strokeWidth="5.8"
            />
            <polygon points="181,103 162,97 177,83" fill={pal.border} stroke={COMIC_INK} strokeWidth="2.4" />

            {/* Bold Comic Cel-Shaded Bottom Swap Arrow */}
            <path
              d="M142 180 C118 195 88 188 76 168"
              fill="none"
              stroke={COMIC_INK}
              strokeWidth="10.5"
            />
            <path
              d="M142 180 C118 195 88 188 76 168"
              fill="none"
              stroke={pal.accent}
              strokeWidth="5.8"
            />
            <polygon points="69,161 88,167 73,181" fill={pal.accent} stroke={COMIC_INK} strokeWidth="2.4" />

            {/* Center Iconic Bowtie Badge */}
            <IconicBowtie cx={125} cy={132} color={pal.border} ink={COMIC_INK} scale={0.95} />
          </g>
        )}

        {/* === DEBT COLLECTOR / COBRADOR === */}
        {type === CardType.DebtCollector && (
          <g>
            <polygon
              points="125,62 204,132 125,202 46,132"
              fill={pal.light}
              fillOpacity="0.62"
              stroke={pal.border}
              strokeWidth="2.4"
            />

            {/* Oversized Plump Cel-Shaded Money Bag (Right) */}
            <g transform="translate(160, 146)">
              <ellipse cx="0" cy="43" rx="34" ry="7" fill={`url(#sh-${uid})`} />
              <path
                d="M-13 -26 L-20 -42 H20 L13 -26 C29 -17 36 0 34 20 C31 35 20 42 0 42 C-20 42 -31 35 -34 20 C-36 0 -29 -17 -13 -26 Z"
                fill="#F2C85B"
                stroke={COMIC_INK}
                strokeWidth="2.9"
              />
              {/* 20% hard cel-shadow along right curve of bag */}
              <path
                d="M8 -24 C22 -14 29 2 27 20 C25 32 15 39 -2 40 C16 40 31 34 33 19 C35 0 28 -16 13 -25 Z"
                fill="#000000"
                opacity="0.2"
              />
              {/* Left white specular highlight */}
              <path d="M-22 2 C-22 -8 -17 -15 -11 -19" fill="none" stroke="#FFFFFF" strokeWidth="3.2" opacity="0.55" />
              {/* Cinched bag tie */}
              <rect x="-16" y="-29" width="32" height="8" rx="4" fill={pal.border} stroke={COMIC_INK} strokeWidth="2.4" />
              <MonopolyMoneySymbol value={5} x={0} y={10} size={24} color={COMIC_INK} />
            </g>

            {/* Iconic Monocled Top Hat + Mustache (Upper-Left) */}
            <IconicTopHatMustache
              cx={88}
              cy={106}
              hatColor={pal.border}
              bandColor="#FFFFFF"
              ink={COMIC_INK}
              tilt={-6}
              monocle
              scale={1.04}
            />

            {/* Authoritative White Gloved Pointing Hand (Lower-Left) */}
            <g transform="translate(88, 166)">
              <path
                d="M-26 -8 H14 C20 -8 20 -1 14 -1 H4 C9 1 9 7 3 8 C7 11 5 16 -2 16 H-18 C-26 16 -30 10 -30 4 C-30 -2 -29 -8 -26 -8 Z"
                fill="#FFFFFF"
                stroke={COMIC_INK}
                strokeWidth="2.8"
              />
              <path d="M-22 13 H-2 C4 13 6 9 3 7 C-2 10 -12 11 -22 10 Z" fill="#000000" opacity="0.18" />
              <line x1="-8" y1="-1" x2="4" y2="-1" stroke={COMIC_INK} strokeWidth="1.5" />
              <line x1="-8" y1="6.5" x2="2" y2="6.5" stroke={COMIC_INK} strokeWidth="1.5" />
            </g>
          </g>
        )}

        {/* === PASS GO / SALIDA === */}
        {type === CardType.PassGo && (
          <g>
            {/* Two Crisp Fanned Deck Cards Above */}
            <g transform="translate(80, 102) rotate(-14)">
              <rect x="-21" y="-29" width="42" height="58" rx="4.5" fill="#231D17" stroke={COMIC_INK} strokeWidth="2.8" />
              <rect x="-16" y="-24" width="32" height="48" rx="2.5" fill="none" stroke="#E8C46A" strokeWidth="1.6" />
              <polygon points="0,-10 10,0 0,10 -10,0" fill="#E8C46A" />
            </g>
            <g transform="translate(115, 96) rotate(8)">
              <rect x="-21" y="-29" width="42" height="58" rx="4.5" fill="#2A221A" stroke={COMIC_INK} strokeWidth="2.8" />
              <rect x="-16" y="-24" width="32" height="48" rx="2.5" fill="none" stroke="#E8C46A" strokeWidth="1.6" />
              <polygon points="0,-10 10,0 0,10 -10,0" fill="#E8C46A" />
            </g>

            {/* Bold Emerald +2 Diamond Badge */}
            <g transform="translate(174, 96)">
              <polygon points="0,-29 29,0 0,29 -29,0" fill={pal.border} stroke={COMIC_INK} strokeWidth="2.8" />
              <polygon points="27,0 0,27 -27,0 0,6" fill="#000000" opacity="0.2" />
              <polygon points="0,-22 22,0 0,22 -22,0" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.8" />
              <text
                x="0"
                y="1"
                textAnchor="middle"
                dominantBaseline="central"
                fill="#FFFFFF"
                fontFamily="var(--font-card)"
                fontWeight="900"
                fontSize="21"
              >
                +2
              </text>
            </g>

            {/* Huge 3D Cel-Shaded Red GO! Arrow */}
            <g>
              {/* Arrow drop shadow */}
              <path
                d="M46 146 H132 V124 L204 162 L132 200 V178 H46 Z"
                fill="#000000"
                opacity="0.18"
                transform="translate(3, 5)"
              />
              {/* Main red arrow body */}
              <path
                d="M46 146 H132 V124 L204 162 L132 200 V178 H46 Z"
                fill="#E02D2D"
                stroke={COMIC_INK}
                strokeWidth="3"
              />
              {/* 20% hard cel-shading bottom strip */}
              <path
                d="M48 168 H134 V196 L199 162 L134 176 H48 Z"
                fill="#000000"
                opacity="0.2"
              />
              {/* Top specular highlight */}
              <line x1="52" y1="151" x2="128" y2="151" stroke="#FFFFFF" strokeWidth="3" opacity="0.4" />
              <text
                x="114"
                y="163"
                textAnchor="middle"
                dominantBaseline="central"
                fill="#FFFFFF"
                fontFamily="var(--font-card)"
                fontWeight="900"
                fontSize="31"
                letterSpacing="0.04em"
              >
                GO!
              </text>
            </g>
          </g>
        )}

        {/* === JUST SAY NO / SOLO DI NO === */}
        {type === CardType.JustSayNo && (
          <g>
            {/* Dynamic comic emphasis rays around octagon */}
            {[-45, 0, 45, 135, 180, 225].map((deg) => (
              <line
                key={deg}
                x1="125"
                y1="58"
                x2="125"
                y2="67"
                stroke={pal.border}
                strokeWidth="3"
                transform={`rotate(${deg} 125 134)`}
              />
            ))}
            {/* Commanding Red Stop Octagon */}
            <polygon
              points="96,68 154,68 192,106 192,162 154,200 96,200 58,162 58,106"
              fill="#000000"
              opacity="0.18"
              transform="translate(3, 4)"
            />
            <polygon
              points="96,68 154,68 192,106 192,162 154,200 96,200 58,162 58,106"
              fill="#DC2626"
              stroke={COMIC_INK}
              strokeWidth="3"
            />
            {/* Diagonal 20% cel-shadow on lower-right half */}
            <polygon
              points="190,108 190,161 153,198 97,198 62,164"
              fill="#000000"
              opacity="0.18"
            />
            {/* Crisp white inner octagon border */}
            <polygon
              points="100,76 150,76 184,110 184,158 150,192 100,192 66,158 66,110"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
            />

            {/* Large Iconic White Gloved STOP Hand */}
            <g transform="translate(125, 136)">
              <path
                d="M-21 16 V-22 C-21 -27 -13 -27 -13 -22 V-4 H-9 V-32 C-9 -37 -1 -37 -1 -32 V-4 H3 V-29 C3 -34 11 -34 11 -29 V-4 H15 V-21 C15 -26 23 -26 23 -21 V16 C23 32 13 42 -1 42 C-14 42 -24 33 -30 19 L-36 7 C-38 2 -32 -2 -28 2 L-21 12 Z"
                fill="#FFFFFF"
                stroke={COMIC_INK}
                strokeWidth="2.8"
              />
              {/* Cel-shadow on lower-right palm & thumb crease */}
              <path
                d="M15 -6 V16 C15 29 7 37 -5 39 C8 41 21 31 22 16 V-6 Z"
                fill="#000000"
                opacity="0.18"
              />
              {/* Crisp glove stitching lines */}
              <line x1="-10" y1="10" x2="-10" y2="27" stroke={COMIC_INK} strokeWidth="1.6" />
              <line x1="0" y1="8" x2="0" y2="27" stroke={COMIC_INK} strokeWidth="1.6" />
              <line x1="10" y1="10" x2="10" y2="27" stroke={COMIC_INK} strokeWidth="1.6" />
            </g>
          </g>
        )}

        {/* === DOUBLE THE RENT / DOBLE RENTA === */}
        {type === CardType.DoubleTheRent && (
          <g>
            {/* Dynamic 12-ray golden sunburst */}
            {Array.from({ length: 12 }, (_, i) => (
              <line
                key={i}
                x1="125"
                y1="61"
                x2="125"
                y2="77"
                stroke={pal.accent}
                strokeWidth={i % 2 === 0 ? "4" : "2.5"}
                transform={`rotate(${(i / 12) * 360} 125 134)`}
              />
            ))}
            {/* Giant Cel-Shaded Golden Multiplier Diamond */}
            <polygon
              points="125,70 189,134 125,198 61,134"
              fill="#000000"
              opacity="0.18"
              transform="translate(3, 4)"
            />
            <polygon
              points="125,70 189,134 125,198 61,134"
              fill={`url(#ag-${uid})`}
              stroke={COMIC_INK}
              strokeWidth="3"
            />
            <polygon points="125,72 187,134 63,134" fill="#FFFFFF" opacity="0.14" />
            <polygon points="187,134 125,196 63,134 125,146" fill="#000000" opacity="0.2" />
            <polygon
              points="125,80 179,134 125,188 71,134"
              fill="none"
              stroke="#FFFDF8"
              strokeWidth="2.2"
            />
            {/* Twin multiplier chevrons */}
            <polyline points="113,103 125,92 137,103" fill="none" stroke="#FFFDF8" strokeWidth="2.8" opacity="0.85" />
            <polyline points="113,165 125,176 137,165" fill="none" stroke="#FFFDF8" strokeWidth="2.8" opacity="0.85" />
            {/* Drop-shadowed huge 2× */}
            <text
              x="127.5"
              y="138"
              textAnchor="middle"
              dominantBaseline="central"
              fill="#000000"
              opacity="0.28"
              fontFamily="var(--font-card)"
              fontWeight="900"
              fontSize="48"
              letterSpacing="-0.04em"
            >
              2×
            </text>
            <text
              x="125"
              y="135"
              textAnchor="middle"
              dominantBaseline="central"
              fill="#FFFDF8"
              fontFamily="var(--font-card)"
              fontWeight="900"
              fontSize="48"
              letterSpacing="-0.04em"
            >
              2×
            </text>
          </g>
        )}
      </g>

      {/* Bottom Extra-Bold Uppercase Title */}
      {titleLines.map((ln, idx) => (
        <text
          key={idx}
          x="125"
          y={titleBaseY + idx * (titleFs * 1.15)}
          textAnchor="middle"
          dominantBaseline="central"
          fill={pal.ink}
          fontFamily="var(--font-card)"
          fontWeight="900"
          fontSize={titleFs}
          letterSpacing="-0.02em"
        >
          {ln}
        </text>
      ))}

      {/* Readable 2–4 Line Centered Rule Description (Medium Weight, Crisp Leading) */}
      {descLines.map((ln, idx) => (
        <text
          key={idx}
          x="125"
          y={descStartY + idx * descLeading}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#26221C"
          fontFamily="var(--font-ui)"
          fontWeight="600"
          fontSize={descFs}
        >
          {ln}
        </text>
      ))}
    </CardBaseFrame>
  );
}

/* ============================================================================
   5. RENT CARD SVG (250x350)
      - 40% larger hero illustration: Iconic Top Hat + Mustache + Big White
        Gloved Thumbs-Up + Ornate Walking Cane paired with oversized Tilted
        Dual-Color Card (or 10-Slice Prismatic Wheel for Wild Rent)
      - Bold RENTA title + crisp dual-color indicator ticks + 3–4 line rule text
   ============================================================================ */

export function RentCardSvg({
  value,
  isWild,
  colors,
  actionHeader,
  rentTitle,
  description,
}: {
  value: number;
  isWild: boolean;
  colors: PropertyColor[];
  actionHeader: string;
  rentTitle: string;
  description: string;
}) {
  const c1 = colors[0];
  const c2 = colors[1];
  const hex1 = c1 ? PROPERTY_COLOR_HEX[c1] : "#D42E2E";
  const hex2 = c2 ? PROPERTY_COLOR_HEX[c2] : "#ECC026";
  const rainbowHex = [
    "#7A4928",
    "#6CC2E3",
    "#D84D95",
    "#EB8126",
    "#D42E2E",
    "#ECC026",
    "#229154",
    "#1B4696",
    "#1D1D1F",
    "#708090",
  ];

  const polar = (cx: number, cy: number, r: number, deg: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const slicePath = (
    cx: number,
    cy: number,
    startDeg: number,
    endDeg: number,
    r = 49,
  ) => {
    const p1 = polar(cx, cy, r, startDeg);
    const p2 = polar(cx, cy, r, endDeg);
    return `M${cx},${cy} L${p1.x.toFixed(2)},${p1.y.toFixed(2)} A${r},${r} 0 0,1 ${p2.x.toFixed(2)},${p2.y.toFixed(2)} Z`;
  };

  const descLines = wrapCardBodyLines(description, 27, 4);
  const descFs = descLines.length >= 4 ? 10.2 : 10.8;
  const descLeading = descFs * 1.26;

  return (
    <CardBaseFrame
      value={value}
      themeColor={isWild ? "#A87E22" : "#2A251F"}
      diamondFill={isWild ? "#C99B34" : "#2A251F"}
      diamondText="#FFFFFF"
      tintOpacity={isWild ? 0.08 : 0.055}
    >
      {/* Top centered heavy geometric ACCIÓN header */}
      <text
        x="125"
        y="46"
        textAnchor="middle"
        dominantBaseline="central"
        fill={isWild ? "#6E5010" : "#1A1714"}
        fontFamily="var(--font-card)"
        fontWeight="900"
        fontSize="15.5"
        letterSpacing="0.04em"
      >
        {actionHeader.toUpperCase()}
      </text>

      {/* Hero Rent Illustration (+40% larger, zero face clutter, thick comic ink + cel-shading) */}
      <g strokeLinecap="round" strokeLinejoin="round">
        {isWild ? (
          /* Vivid 10-Slice Prismatic Color Wheel */
          <g transform="translate(154, 128)">
            <circle cx="2" cy="4" r="53" fill="#000000" opacity="0.16" />
            <circle cx="0" cy="0" r="53" fill="#FFFDF8" stroke={COMIC_INK} strokeWidth="2.9" />
            {rainbowHex.map((hex, i) => {
              const step = 360 / rainbowHex.length;
              return (
                <path
                  key={i}
                  d={slicePath(0, 0, i * step, (i + 1) * step, 47.5)}
                  fill={hex}
                  stroke="#FFFDF8"
                  strokeWidth="1.4"
                />
              );
            })}
            {/* Subtle lower-right cel-shading rim on wheel */}
            <path d="M35 -35 A49 49 0 0 1 -35 35 A49 49 0 0 0 35 -35 Z" fill="#000000" opacity="0.18" />
            <circle cx="0" cy="0" r="16" fill="#FFFDF8" stroke={COMIC_INK} strokeWidth="2.5" />
            <text
              x="0"
              y="1"
              textAnchor="middle"
              dominantBaseline="central"
              fill="#A87E22"
              fontFamily="var(--font-card)"
              fontWeight="900"
              fontSize="18"
            >
              ★
            </text>
          </g>
        ) : (
          /* Huge Tilted Dual-Color Rent Card (faithful to physical RENTA card) */
          <g transform="translate(155, 130) rotate(33)">
            <rect
              x="-34"
              y="-48"
              width="68"
              height="96"
              rx="8"
              fill="#000000"
              opacity="0.16"
              transform="translate(3, 4)"
            />
            <rect
              x="-34"
              y="-48"
              width="68"
              height="96"
              rx="8"
              fill="#FFFDF8"
              stroke={COMIC_INK}
              strokeWidth="2.9"
            />
            {/* Top split dual-color header blocks */}
            <path d="M-32 -40 A6 6 0 0 1 -26 -46 H0 V-10 H-32 Z" fill={hex1} />
            <path d="M0 -46 H26 A6 6 0 0 1 32 -40 V-10 H0 Z" fill={hex2} />
            {/* Crisp 20% hard cel-shadow on right edge of card */}
            <rect x="16" y="-46" width="16" height="92" rx="3" fill="#000000" opacity="0.14" />
            {/* Crisp inner dividers */}
            <line x1="-34" y1="-10" x2="34" y2="-10" stroke={COMIC_INK} strokeWidth="2.4" />
            <line x1="0" y1="-48" x2="0" y2="-10" stroke={COMIC_INK} strokeWidth="2.2" />
            {/* Subtle graphic lines on card face */}
            <line x1="-20" y1="7" x2="18" y2="7" stroke="#94A3B8" strokeWidth="3" opacity="0.55" />
            <line x1="-20" y1="21" x2="12" y2="21" stroke="#94A3B8" strokeWidth="3" opacity="0.55" />
            <line x1="-20" y1="35" x2="16" y2="35" stroke="#94A3B8" strokeWidth="3" opacity="0.55" />
          </g>
        )}

        {/* Foreground Iconic Tycoon Composition: Top Hat + Mustache + Gloved Thumbs-Up + Cane */}
        <g>
          {/* Horizontal Ornate Walking Cane anchoring bottom of illustration */}
          <line x1="46" y1="184" x2="168" y2="184" stroke={COMIC_INK} strokeWidth="6.2" />
          <line x1="48" y1="182.5" x2="164" y2="182.5" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.4" />
          <polygon
            points="168,175 180,184 168,193 156,184"
            fill="#E8C46A"
            stroke={COMIC_INK}
            strokeWidth="2.5"
          />

          {/* Iconic Bowtie + Floating Top Hat & Sweeping Mustache */}
          <IconicBowtie cx={88} cy={166} color="#D42E2E" ink={COMIC_INK} scale={0.96} />
          <IconicTopHatMustache
            cx={86}
            cy={124}
            hatColor="#232220"
            bandColor="#FFFFFF"
            ink={COMIC_INK}
            tilt={-9}
            scale={1.12}
          />

          {/* Big Crisp White Gloved Thumbs-Up */}
          <g transform="translate(132, 152)">
            <path
              d="M-12 -2 L-1 -19 C3 -25 11 -22 9 -13 L7 -7 H19 C24 -7 25 0 20 3 C24 6 23 12 17 14 C19 19 15 24 8 24 H-12 C-17 24 -18 18 -18 11 C-18 4 -16 -2 -12 -2 Z"
              fill="#FFFFFF"
              stroke={COMIC_INK}
              strokeWidth="2.8"
            />
            {/* Cel-shading underside of gloved fist */}
            <path
              d="M-13 21 H9 C15 21 18 17 16 13 C11 17 2 18 -14 17 Z"
              fill="#000000"
              opacity="0.18"
            />
            {/* Finger crease details (1.5px inner lines) */}
            <line x1="6" y1="3" x2="19" y2="3" stroke={COMIC_INK} strokeWidth="1.5" />
            <line x1="6" y1="13" x2="17" y2="13" stroke={COMIC_INK} strokeWidth="1.5" />
            <line x1="-11" y1="4" x2="-11" y2="18" stroke={COMIC_INK} strokeWidth="1.5" opacity="0.45" />
          </g>
        </g>
      </g>

      {/* Bold RENTA Title flanked by crisp color indicator swatches on Dual Rent */}
      <g>
        {!isWild && c1 && c2 && (
          <>
            <rect
              x="54"
              y="214"
              width="24"
              height="12"
              rx="4"
              fill={hex1}
              stroke={COMIC_INK}
              strokeWidth="1.8"
            />
            <rect
              x="172"
              y="214"
              width="24"
              height="12"
              rx="4"
              fill={hex2}
              stroke={COMIC_INK}
              strokeWidth="1.8"
            />
          </>
        )}
        <text
          x="125"
          y="220"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#1A1714"
          fontFamily="var(--font-card)"
          fontWeight="900"
          fontSize="19"
          letterSpacing="0.03em"
        >
          {rentTitle.toUpperCase()}
        </text>
      </g>

      {/* Readable 2–4 Line Centered Rule Description */}
      {descLines.map((ln, idx) => (
        <text
          key={idx}
          x="125"
          y={241 + idx * descLeading}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#26221C"
          fontFamily="var(--font-ui)"
          fontWeight="600"
          fontSize={descFs}
        >
          {ln}
        </text>
      ))}
    </CardBaseFrame>
  );
}

/* ============================================================================
   6. LUXURY OBSIDIAN QUARTZ & 24K GOLD CARD BACK (250x350)
   ============================================================================ */

export function CardBackSvg({
  useSocialistTheme = false,
  dealLabel = "DEAL",
}: {
  useSocialistTheme?: boolean;
  dealLabel?: string;
}) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox={CARD_VIEWBOX} width="100%" height="100%" style={{ display: "block" }} aria-hidden="true">
      <defs>
        <linearGradient id={`cbg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={useSocialistTheme ? "#881515" : "#251F1B"} />
          <stop offset="50%" stopColor={useSocialistTheme ? "#5A0B0B" : "#151210"} />
          <stop offset="100%" stopColor={useSocialistTheme ? "#330505" : "#0B0908"} />
        </linearGradient>
        <linearGradient id={`cgold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF1BA" />
          <stop offset="45%" stopColor="#E3BD64" />
          <stop offset="100%" stopColor="#946E24" />
        </linearGradient>
        <pattern id={`cpat-${uid}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M12 0 L24 12 L12 24 L0 12 Z" fill="none" stroke="#E8C775" strokeWidth="1" opacity="0.24" />
          <circle cx="12" cy="12" r="1.8" fill="#FAE08C" opacity="0.28" />
        </pattern>
      </defs>

      {/* Clean 10px outer ivory margin matching front cards */}
      <rect x="0" y="0" width="250" height="350" fill="#F7F1E3" />
      <rect x="10" y="10" width="230" height="330" rx="8" fill={`url(#cbg-${uid})`} />
      <rect x="10" y="10" width="230" height="330" rx="8" fill={`url(#cpat-${uid})`} />

      {/* Double brushed-gold border */}
      <rect x="18" y="18" width="214" height="314" rx="5" fill="none" stroke={`url(#cgold-${uid})`} strokeWidth="2.8" />
      <rect x="26" y="26" width="198" height="298" rx="3" fill="none" stroke="#E8C775" strokeWidth="1.2" opacity="0.55" />

      {[
        [27, 27],
        [223, 27],
        [27, 323],
        [223, 323],
      ].map(([cx, cy], idx) => (
        <polygon
          key={idx}
          points={`${cx},${cy - 11} ${cx + 11},${cy} ${cx},${cy + 11} ${cx - 11},${cy}`}
          fill={`url(#cgold-${uid})`}
          stroke="#151210"
          strokeWidth="2"
        />
      ))}

      <g transform="translate(125, 175) rotate(-18)">
        <rect
          x="-106"
          y="-40"
          width="212"
          height="80"
          rx="10"
          fill={useSocialistTheme ? "#B91C1C" : "#1E1814"}
          stroke={`url(#cgold-${uid})`}
          strokeWidth="4.5"
        />
        <rect x="-98" y="-32" width="196" height="64" rx="6" fill="none" stroke="#FAE08C" strokeWidth="1.3" opacity="0.55" />
        <text
          x="0"
          y="-7"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#FFF9EB"
          fontFamily="var(--font-card)"
          fontWeight="900"
          fontSize="28"
          letterSpacing="0.06em"
        >
          {useSocialistTheme ? "CO-OPOLY" : "MONOPOLY"}
        </text>
        <text
          x="0"
          y="21"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#FAE08C"
          fontFamily="var(--font-card)"
          fontWeight="800"
          fontSize="16.5"
          letterSpacing="0.24em"
        >
          {dealLabel.toUpperCase()}
        </text>
      </g>
    </svg>
  );
}
