import { useId, type ReactNode } from "react";

/**
 * Refactored Base Monopoly Deal Card Frame (`viewBox="0 0 250 350"`).
 * Strict editorial / vintage-banknote geometry:
 *  1. Standard 250x350 card canvas with a clean 10px outer white margin.
 *  2. True banknote "guilloché" repeating <pattern> border with double outer
 *     and inner frame lines in the card's thematic color.
 *  3. Warm cream inner paper (#FAF8F2) overlaid with a subtle 7% thematic color
 *     tint so cards feel tactile rather than flat digital white.
 *  4. 4 corner diamonds with thick colored border + crisp thin white inner line
 *     protruding slightly over the frame corners (bottom two rotated 180°).
 *  5. Reusable <MonopolyMoneySymbol /> (geometric bold M crossed by two fine
 *     horizontal bars + larger 900-weight numeral).
 */

export const CARD_VIEWBOX = "0 0 250 350";
export const CARD_W = 250;
export const CARD_H = 350;
export const CARD_ASPECT = CARD_H / CARD_W; // 1.4

/**
 * Reusable Monopoly currency symbol (bold geometric M with two fine horizontal
 * bars + larger, heavier numeral). Renders as an SVG <g> centered around (x, y)
 * so it can be embedded cleanly in corner diamonds, center money medallions,
 * and property rent ladders at any scale!
 */
export function MonopolyMoneySymbol({
  value,
  x = 0,
  y = 0,
  size = 16,
  color = "#FFFFFF",
  align = "center",
  shadowColor,
  shadowOffset = { dx: 2.2, dy: 2.8 },
  shadowOpacity = 0.28,
}: {
  value: number | string;
  x?: number;
  y?: number;
  size?: number;
  color?: string;
  align?: "start" | "center" | "end";
  shadowColor?: string;
  shadowOffset?: { dx: number; dy: number };
  shadowOpacity?: number;
}) {
  const str = String(value);
  const twoDigits = str.length >= 2;
  // Geometric M sits cleanly to the left of the larger, extra-bold numeral
  const mScale = size / 22;
  const mWidth = 15 * mScale;
  const gap = size * 0.08;
  const numFontSize = size * (twoDigits ? 1.02 : 1.18);
  const approxNumWidth = str.length * numFontSize * 0.62;
  const totalWidth = mWidth + gap + approxNumWidth;

  const startX =
    align === "start"
      ? x
      : align === "end"
        ? x - totalWidth
        : x - totalWidth / 2;
  const mX = startX;
  const mY = y - 7.4 * mScale;
  const numX = startX + mWidth + gap + approxNumWidth / 2;

  const renderGlyph = (fillColor: string) => (
    <>
      {/* Bold geometric M crossed by two fine horizontal bars */}
      <g
        transform={`translate(${mX.toFixed(2)}, ${mY.toFixed(2)}) scale(${mScale.toFixed(3)})`}
      >
        <path
          d="M1.8 14.2 V1.8 L7.5 8.8 L13.2 1.8 V14.2"
          fill="none"
          stroke={fillColor}
          strokeWidth="2.75"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <line
          x1="0"
          y1="6.4"
          x2="15"
          y2="6.4"
          stroke={fillColor}
          strokeWidth="1.45"
        />
        <line
          x1="0"
          y1="9.8"
          x2="15"
          y2="9.8"
          stroke={fillColor}
          strokeWidth="1.45"
        />
      </g>
      {/* Larger, heavier geometric numeral */}
      <text
        x={numX.toFixed(2)}
        y={(y + size * 0.04).toFixed(2)}
        textAnchor="middle"
        dominantBaseline="central"
        fill={fillColor}
        fontFamily="var(--font-card)"
        fontWeight="900"
        fontSize={numFontSize}
        letterSpacing={twoDigits ? "-0.06em" : "-0.02em"}
      >
        {str}
      </text>
    </>
  );

  return (
    <g aria-hidden="true">
      {shadowColor && (
        <g
          transform={`translate(${shadowOffset.dx}, ${shadowOffset.dy})`}
          opacity={shadowOpacity}
        >
          {renderGlyph(shadowColor)}
        </g>
      )}
      {renderGlyph(color)}
    </g>
  );
}

/**
 * Single corner diamond badge with outer white separation halo, thick thematic
 * border, solid fill, and crisp thin inner white diamond line.
 */
export function CornerDiamond({
  cx,
  cy,
  value,
  fill,
  stroke,
  textColor = "#FFFFFF",
  haloColor = "#FFFFFF",
  rotated = false,
  blank = false,
}: {
  cx: number;
  cy: number;
  value: number;
  fill: string;
  stroke: string;
  textColor?: string;
  haloColor?: string;
  rotated?: boolean;
  blank?: boolean;
}) {
  const r = 24.5; // Protrudes cleanly over the 10px border corner!
  const innerR = 19.6;
  const twoDigits = value >= 10;

  return (
    <g transform={`translate(${cx}, ${cy})${rotated ? " rotate(180)" : ""}`}>
      {/* Clean outer halo separating diamond from guilloché frame */}
      <polygon
        points={`0,${-(r + 3.2)} ${r + 3.2},0 0,${r + 3.2} ${-(r + 3.2)},0`}
        fill={haloColor}
      />
      {/* Thick outer thematic diamond */}
      <polygon
        points={`0,${-r} ${r},0 0,${r} ${-r},0`}
        fill={fill}
        stroke={stroke}
        strokeWidth="2.8"
        strokeLinejoin="miter"
      />
      {/* Crisp fine white inner diamond rule */}
      <polygon
        points={`0,${-innerR} ${innerR},0 0,${innerR} ${-innerR},0`}
        fill="none"
        stroke={textColor === "#FFFFFF" || textColor === "#fffdf8" ? "#FFFFFF" : textColor}
        strokeWidth="1.4"
        opacity="0.88"
      />
      {!blank && value > 0 ? (
        <MonopolyMoneySymbol
          value={value}
          x={0}
          y={0.4}
          size={twoDigits ? 14.5 : 17.5}
          color={textColor}
        />
      ) : (
        <polygon
          points="0,-9 9,0 0,9 -9,0"
          fill={textColor}
          opacity="0.9"
        />
      )}
    </g>
  );
}

/**
 * Smart multi-line title splitter so long titles ("MEDITERRANEAN AVENUE",
 * "PENNSYLVANIA RAILROAD", "BOARDWALK", "ES MI CUMPLEAÑOS") never clip or overflow!
 */
export function splitCardTitleLines(
  rawText: string,
  maxCharsPerLine = 14,
): string[] {
  const clean = rawText.trim().toUpperCase();
  if (clean.length <= maxCharsPerLine) return [clean];

  const words = clean.split(/\s+/);
  if (words.length === 1) return [clean];

  // Try balanced 2-line split minimizing the longer line
  let bestSplit = 1;
  let bestMaxLen = Infinity;
  for (let i = 1; i < words.length; i++) {
    const l1 = words.slice(0, i).join(" ");
    const l2 = words.slice(i).join(" ");
    const maxLen = Math.max(l1.length, l2.length);
    if (maxLen < bestMaxLen) {
      bestMaxLen = maxLen;
      bestSplit = i;
    }
  }
  return [
    words.slice(0, bestSplit).join(" "),
    words.slice(bestSplit).join(" "),
  ];
}

/** Computes a safe font size for 1- or 2-line SVG text inside a target box width. */
export function fitFontSize(
  lines: string[],
  maxWidth: number,
  maxFontSize: number,
  minFontSize = 9,
): number {
  const longest = Math.max(...lines.map((l) => l.length), 1);
  // Heavy geometric Montserrat uppercase averages ~0.68em per character
  const estimated = maxWidth / (longest * 0.69);
  return Math.max(minFontSize, Math.min(maxFontSize, estimated));
}

/**
 * Wraps a readable 2–4 line rule description into balanced centered lines
 * preserving natural case (sentence case) so action & rent rules read like
 * printed Monopoly Deal cards without ever touching the corner diamonds.
 */
export function wrapCardBodyLines(
  rawText: string,
  maxCharsPerLine = 26,
  maxLines = 4,
): string[] {
  const words = rawText.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);

  // If slightly over maxLines, increase line capacity slightly and re-wrap once
  if (lines.length > maxLines) {
    const relaxedMax = Math.ceil(rawText.trim().length / maxLines) + 3;
    const rewrapped: string[] = [];
    let cur = "";
    for (const word of words) {
      const cand = cur ? `${cur} ${word}` : word;
      if (cand.length <= relaxedMax || !cur || rewrapped.length === maxLines - 1) {
        cur = cand;
      } else {
        rewrapped.push(cur);
        cur = word;
      }
    }
    if (cur) rewrapped.push(cur);
    return rewrapped.slice(0, maxLines);
  }
  return lines;
}

interface CardBaseFrameProps {
  /** Monetary bank value shown in the 4 protruding corner diamonds (0 = decorative diamond). */
  value: number;
  /** Primary thematic color for the guilloché frame & double lines. */
  themeColor: string;
  /** Fill color for the 4 corner diamonds (defaults to themeColor). */
  diamondFill?: string;
  /** Text/inner-line color inside the 4 corner diamonds (defaults to #FFFFFF). */
  diamondText?: string;
  /** Optional override for outer card margin color (defaults to crisp #FFFFFF). */
  outerMarginColor?: string;
  /** Optional dark-edition inner background (e.g. Obsidian & 24K Gold $10M note). */
  darkInnerBg?: string;
  /** Opacity of the subtle thematic color tint over #FAF8F2 (default 0.075). */
  tintOpacity?: number;
  /** Hide values in corners (e.g. $0M Rainbow Property Wildcard). */
  hideCornerValues?: boolean;
  /** Inner artwork & typography rendered inside the 250x350 SVG coordinate space. */
  children?: ReactNode;
}

/**
 * Unified editorial Monopoly Deal SVG base frame (`viewBox="0 0 250 350"`):
 *  - Clean 10px outer white margin
 *  - Authentic banknote guilloché <pattern> frame (x=10..240, y=10..340) with
 *    double exterior & interior rules
 *  - Warm #FAF8F2 inner paper with subtle thematic tint (5%–10%)
 *  - Children slot rendered inside the inner frame (clipped cleanly if needed)
 *  - 4 protruding double-bordered Corner Diamonds rendered ON TOP so costs
 *    are ALWAYS razor-sharp and unobstructed!
 */
export function CardBaseFrame({
  value,
  themeColor,
  diamondFill,
  diamondText = "#FFFFFF",
  outerMarginColor = "#FFFFFF",
  darkInnerBg,
  tintOpacity = 0.075,
  hideCornerValues = false,
  children,
}: CardBaseFrameProps) {
  const uid = useId().replace(/:/g, "");
  const resolvedDiamondFill = diamondFill ?? themeColor;
  const isDark = !!darkInnerBg;

  return (
    <svg
      viewBox={CARD_VIEWBOX}
      width="100%"
      height="100%"
      style={{ display: "block" }}
      role="img"
    >
      <defs>
        {/* True Banknote Guilloché Pattern (interlocking wave ribbons + engraved micro-diamonds) */}
        <pattern
          id={`guilloche-h-${uid}`}
          width="16"
          height="14"
          patternUnits="userSpaceOnUse"
        >
          {/* Subtle tinted guilloché base */}
          <rect width="16" height="14" fill={themeColor} fillOpacity="0.11" />
          {/* Interlocking twin sine-wave ribbons */}
          <path
            d="M0 3.5 C4 0, 4 14, 8 10.5 C12 7, 12 0, 16 3.5"
            fill="none"
            stroke={themeColor}
            strokeWidth="1.05"
            opacity="0.88"
          />
          <path
            d="M0 10.5 C4 14, 4 0, 8 3.5 C12 7, 12 14, 16 10.5"
            fill="none"
            stroke={themeColor}
            strokeWidth="1.05"
            opacity="0.88"
          />
          {/* Fine counter-engraved filigree cross-waves */}
          <path
            d="M0 7 Q4 1.5 8 7 T16 7"
            fill="none"
            stroke={themeColor}
            strokeWidth="0.6"
            opacity="0.55"
          />
          <path
            d="M0 7 Q4 12.5 8 7 T16 7"
            fill="none"
            stroke={themeColor}
            strokeWidth="0.6"
            opacity="0.55"
          />
          {/* Tiny currency center beads */}
          <circle cx="4" cy="7" r="0.9" fill={themeColor} opacity="0.7" />
          <circle cx="12" cy="7" r="0.9" fill={themeColor} opacity="0.7" />
        </pattern>

        <pattern
          id={`guilloche-v-${uid}`}
          width="14"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <rect width="14" height="16" fill={themeColor} fillOpacity="0.11" />
          <path
            d="M3.5 0 C0 4, 14 4, 10.5 8 C7 12, 0 12, 3.5 16"
            fill="none"
            stroke={themeColor}
            strokeWidth="1.05"
            opacity="0.88"
          />
          <path
            d="M10.5 0 C14 4, 0 4, 3.5 8 C7 12, 14 12, 10.5 16"
            fill="none"
            stroke={themeColor}
            strokeWidth="1.05"
            opacity="0.88"
          />
          <path
            d="M7 0 Q1.5 4 7 8 T7 16"
            fill="none"
            stroke={themeColor}
            strokeWidth="0.6"
            opacity="0.55"
          />
          <path
            d="M7 0 Q12.5 4 7 8 T7 16"
            fill="none"
            stroke={themeColor}
            strokeWidth="0.6"
            opacity="0.55"
          />
          <circle cx="7" cy="4" r="0.9" fill={themeColor} opacity="0.7" />
          <circle cx="7" cy="12" r="0.9" fill={themeColor} opacity="0.7" />
        </pattern>

        {/* Subtle warm editorial paper shading */}
        <radialGradient id={`paper-shade-${uid}`} cx="50%" cy="38%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isDark ? "0.06" : "0.45"} />
          <stop offset="100%" stopColor={themeColor} stopOpacity={isDark ? "0.08" : "0.06"} />
        </radialGradient>

        {/* Clip path strictly inside the inner frame so content never bleeds over the guilloché */}
        <clipPath id={`inner-clip-${uid}`}>
          <rect x="27" y="27" width="196" height="296" rx="2" />
        </clipPath>
      </defs>

      {/* 1. Clean 10px outer white card margin */}
      <rect x="0" y="0" width={CARD_W} height={CARD_H} fill={outerMarginColor} />

      {/* 2. Guilloché 4-sided engraved banknote border (from 10px to 26.5px) */}
      {/* Top & bottom horizontal guilloché bands */}
      <rect x="12.5" y="12.5" width="225" height="14" fill={`url(#guilloche-h-${uid})`} />
      <rect x="12.5" y="323.5" width="225" height="14" fill={`url(#guilloche-h-${uid})`} />
      {/* Left & right vertical guilloché bands */}
      <rect x="12.5" y="26.5" width="14" height="297" fill={`url(#guilloche-v-${uid})`} />
      <rect x="223.5" y="26.5" width="14" height="297" fill={`url(#guilloche-v-${uid})`} />

      {/* Double exterior frame rules (outer thick + inner fine) */}
      <rect
        x="10"
        y="10"
        width="230"
        height="330"
        rx="3"
        fill="none"
        stroke={themeColor}
        strokeWidth="2.1"
      />
      <rect
        x="13"
        y="13"
        width="224"
        height="324"
        rx="2"
        fill="none"
        stroke={themeColor}
        strokeWidth="0.85"
        opacity="0.75"
      />

      {/* 3. Warm editorial cream paper (#FAF8F2) + subtle thematic tint inside inner frame */}
      <rect
        x="26.5"
        y="26.5"
        width="197"
        height="297"
        rx="2"
        fill={darkInnerBg ?? "#FAF8F2"}
      />
      {!isDark && (
        <rect
          x="26.5"
          y="26.5"
          width="197"
          height="297"
          rx="2"
          fill={themeColor}
          fillOpacity={tintOpacity}
        />
      )}
      <rect
        x="26.5"
        y="26.5"
        width="197"
        height="297"
        rx="2"
        fill={`url(#paper-shade-${uid})`}
      />

      {/* 4. Inner Card Content (clipped cleanly inside inner guilloché border) */}
      <g clipPath={`url(#inner-clip-${uid})`}>{children}</g>

      {/* Double interior frame rules drawn crisply over inner content edges */}
      <rect
        x="26.5"
        y="26.5"
        width="197"
        height="297"
        rx="2"
        fill="none"
        stroke={themeColor}
        strokeWidth="1.9"
      />
      <rect
        x="29.6"
        y="29.6"
        width="190.8"
        height="290.8"
        rx="1.5"
        fill="none"
        stroke={themeColor}
        strokeWidth="0.65"
        opacity="0.5"
      />

      {/* 5. 4 Protruding Corner Diamonds (always on top — NEVER obscured!) */}
      <CornerDiamond
        cx={27}
        cy={27}
        value={value}
        fill={resolvedDiamondFill}
        stroke={themeColor}
        textColor={diamondText}
        haloColor={outerMarginColor}
        blank={hideCornerValues}
      />
      <CornerDiamond
        cx={223}
        cy={27}
        value={value}
        fill={resolvedDiamondFill}
        stroke={themeColor}
        textColor={diamondText}
        haloColor={outerMarginColor}
        blank={hideCornerValues}
      />
      <CornerDiamond
        cx={27}
        cy={323}
        value={value}
        fill={resolvedDiamondFill}
        stroke={themeColor}
        textColor={diamondText}
        haloColor={outerMarginColor}
        rotated
        blank={hideCornerValues}
      />
      <CornerDiamond
        cx={223}
        cy={323}
        value={value}
        fill={resolvedDiamondFill}
        stroke={themeColor}
        textColor={diamondText}
        haloColor={outerMarginColor}
        rotated
        blank={hideCornerValues}
      />
    </svg>
  );
}
