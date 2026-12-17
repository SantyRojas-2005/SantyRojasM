// Shared button helpers — gold-gradient primary + dark-glass secondary.
// Mirrors the design's PrimaryButton / SecondaryButton from chrome.jsx.
//
// All three variants fire a haptic tap on click so the entire UI has
// consistent tactile feedback. Disabled buttons skip both the click
// and the haptic. The haptic comes BEFORE onClick so even if the
// click triggers a navigation/teardown, the user still feels the tap.

import type { CSSProperties, ReactNode } from "react";
import { useHaptics, type HapticEvent } from "../../hooks/useHaptics";
import { useButtonStates } from "../../hooks/useButtonStates";

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  /** Tone variant: 'primary' | 'secondary' | 'danger'. */
  tone?: "primary" | "secondary" | "danger";
  /** Custom accent color override (defaults to var(--accent)). */
  accent?: string;
  fullWidth?: boolean;
  type?: "button" | "submit" | "reset";
  style?: CSSProperties;
  className?: string;
  title?: string;
}

/** Wrap an onClick with a haptic-fire-then-call. Returns undefined
 *  if the original handler is undefined (so the rendered button has
 *  no onClick attribute and stays inert). */
function withHaptic(
  haptic: (e: HapticEvent) => void,
  event: HapticEvent,
  handler?: () => void,
) {
  if (!handler) return undefined;
  return () => {
    haptic(event);
    handler();
  };
}

const SIZES = {
  sm: { padding: "6px 13px", fontSize: 12.5 },
  md: { padding: "9px 17px", fontSize: 14 },
  lg: { padding: "11px 22px", fontSize: 15.5 },
};

// Sentence case with the display face's own slight negative tracking —
// all-caps + wide letter-spacing read as shouty and cramped the glyphs.
const LABEL: CSSProperties = {
  fontFamily: "var(--font-display)",
  letterSpacing: "-0.01em",
};

export function PrimaryButton({
  children,
  onClick,
  disabled,
  size = "md",
  accent = "var(--accent, #f0c14a)",
  fullWidth,
  type = "button",
  style,
  className,
  title,
}: ButtonProps) {
  const s = SIZES[size];
  const { haptic } = useHaptics();
  const { handlers, transform, filter, transition } = useButtonStates({
    disabled,
  });
  return (
    <button
      type={type}
      onClick={disabled ? undefined : withHaptic(haptic, "primary", onClick)}
      disabled={disabled}
      title={title}
      className={className}
      {...handlers}
      style={{
        padding: s.padding,
        ...LABEL,
        fontSize: s.fontSize,
        fontWeight: 700,
        borderRadius: 10,
        background: disabled
          ? "rgba(255,255,255,0.06)"
          : `linear-gradient(135deg, color-mix(in oklab, ${accent} 92%, #fff) 0%, ${accent} 48%, color-mix(in oklab, ${accent} 66%, #3b2404) 100%)`,
        color: disabled ? "rgba(255,255,255,0.3)" : "#1c1408",
        border: disabled ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(255,240,190,0.45)",
        boxShadow: disabled
          ? "none"
          : "inset 0 1px 0 rgba(255,255,255,0.55), inset 0 -1px 0 rgba(0,0,0,0.22), 0 6px 18px -4px color-mix(in oklab, var(--accent, #e8c46a) 35%, rgba(0,0,0,0.65))",
        cursor: disabled ? "not-allowed" : "pointer",
        width: fullWidth ? "100%" : undefined,
        transform,
        filter,
        transition,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  disabled,
  size = "md",
  fullWidth,
  type = "button",
  style,
  className,
  title,
}: Omit<ButtonProps, "tone" | "accent">) {
  const s = SIZES[size];
  const { haptic } = useHaptics();
  const { handlers, transform, filter, transition } = useButtonStates({
    disabled,
  });
  return (
    <button
      type={type}
      onClick={disabled ? undefined : withHaptic(haptic, "tap", onClick)}
      disabled={disabled}
      title={title}
      className={className}
      {...handlers}
      style={{
        padding: s.padding,
        ...LABEL,
        fontSize: s.fontSize,
        fontWeight: 600,
        borderRadius: 10,
        background:
          "linear-gradient(160deg, rgba(255,244,218,0.09) 0%, rgba(255,244,218,0.03) 100%)",
        color: disabled ? "rgba(255,255,255,0.3)" : "rgba(248,238,214,0.92)",
        border: "1px solid rgba(232,196,106,0.2)",
        boxShadow: "inset 0 1px 0 rgba(255,244,218,0.1)",
        cursor: disabled ? "not-allowed" : "pointer",
        width: fullWidth ? "100%" : undefined,
        transform,
        filter,
        transition,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

export function DangerButton({
  children,
  onClick,
  disabled,
  size = "md",
  fullWidth,
  type = "button",
  style,
  className,
  title,
}: Omit<ButtonProps, "tone" | "accent">) {
  const s = SIZES[size];
  const { haptic } = useHaptics();
  const { handlers, transform, filter, transition } = useButtonStates({
    disabled,
  });
  return (
    <button
      type={type}
      onClick={disabled ? undefined : withHaptic(haptic, "warn", onClick)}
      disabled={disabled}
      title={title}
      className={className}
      {...handlers}
      style={{
        padding: s.padding,
        ...LABEL,
        fontSize: s.fontSize,
        fontWeight: 700,
        borderRadius: 8,
        background: disabled
          ? "rgba(255,255,255,0.06)"
          : "linear-gradient(180deg, #4a1a1a 0%, #2a0e0e 100%)",
        color: disabled ? "rgba(255,255,255,0.3)" : "#f0c8c8",
        border: "none",
        boxShadow: disabled
          ? "none"
          : "inset 0 1px 0 rgba(255,200,200,0.18), 0 1px 0 rgba(0,0,0,0.5), 0 4px 8px -2px rgba(0,0,0,0.5)",
        cursor: disabled ? "not-allowed" : "pointer",
        width: fullWidth ? "100%" : undefined,
        transform,
        filter,
        transition,
        ...style,
      }}
    >
      {children}
    </button>
  );
}
