import { memo, type CSSProperties } from "react";
import "./skeleton.css";

/**
 * The building blocks. Every page skeleton is made from these, but every page arranges them
 * in its own way, to match the page it stands in for.
 *
 * All of them are purely visual (aria-hidden). Screen readers get one announcement
 * from the SkeletonRegion that wraps the whole skeleton.
 */

type Radius = "sm" | "md" | "lg" | "pill" | "circle" | "none";
type Size = number | string;

const px = (value: Size) => (typeof value === "number" ? `${value}px` : value);
const radiusClass = (radius: Radius) => (radius === "sm" ? "" : ` sk-r--${radius}`);

interface SkeletonProps {
  width?: Size;
  height?: Size;
  radius?: Radius;
  /** Take the full width and height of the parent. */
  fill?: boolean;
  className?: string;
  style?: CSSProperties;
}

/** One animated block. */
function SkeletonBlock({
  width,
  height,
  radius = "sm",
  fill = false,
  className,
  style,
}: SkeletonProps) {
  const sized: CSSProperties = { ...style };
  if (width !== undefined) sized.width = px(width);
  if (height !== undefined) sized.height = px(height);
  return (
    <span
      className={`skeleton${radiusClass(radius)}${fill ? " sk--fill" : ""}${width !== undefined ? " sk--fixed" : ""}${className ? ` ${className}` : ""}`}
      style={sized}
      aria-hidden="true"
    />
  );
}
export const Skeleton = memo(SkeletonBlock);

type TextSize = "xs" | "sm" | "base" | "lg" | "xl";

interface SkeletonTextProps {
  lines?: number;
  /** The font size of the text being replaced. */
  size?: TextSize;
  /** Width of every line (the last line of a paragraph is shorter). */
  width?: Size;
  lastLineWidth?: Size;
  className?: string;
}

/** Lines of text. */
function SkeletonTextBlock({
  lines = 1,
  size = "sm",
  width = "100%",
  lastLineWidth = "62%",
  className,
}: SkeletonTextProps) {
  const count = Number.isFinite(lines) ? Math.max(1, Math.floor(lines)) : 1;
  return (
    <span
      className={`sk-text sk-text--${size}${className ? ` ${className}` : ""}`}
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, index) => (
        <Skeleton
          key={index}
          className="sk-text__line"
          width={index === count - 1 && count > 1 ? lastLineWidth : width}
        />
      ))}
    </span>
  );
}
export const SkeletonText = memo(SkeletonTextBlock);

interface SkeletonImageProps {
  /** width / height, for example 1 (square) or "4 / 3". */
  ratio?: number | string;
  radius?: Radius;
  className?: string;
}

/** A picture. The aspect ratio is fixed, so it reserves the exact space the real image will take. */
function SkeletonImageBlock({
  ratio = 1,
  radius = "md",
  className,
}: SkeletonImageProps) {
  return (
    <Skeleton
      className={`sk-image${className ? ` ${className}` : ""}`}
      radius={radius}
      style={{ aspectRatio: ratio, height: "auto" }}
    />
  );
}
export const SkeletonImage = memo(SkeletonImageBlock);

interface SkeletonButtonProps {
  /** Same heights as the real buttons: sm 36px, md 44px, lg 48px. */
  size?: "sm" | "md" | "lg";
  /** Leave out to fill the available width. */
  width?: Size;
  radius?: Radius;
  className?: string;
}

/** A button. */
function SkeletonButtonBlock({
  size = "md",
  width,
  radius = "md",
  className,
}: SkeletonButtonProps) {
  return (
    <Skeleton
      className={`sk-button--${size}${className ? ` ${className}` : ""}`}
      width={width}
      radius={radius}
    />
  );
}
export const SkeletonButton = memo(SkeletonButtonBlock);

/** A round profile picture. Sizes match the Avatar component. */
function SkeletonAvatarBlock({ size = "md" }: { size?: "md" | "lg" | "xl" }) {
  return <Skeleton className={`sk-avatar sk-avatar--${size}`} radius="circle" />;
}
export const SkeletonAvatar = memo(SkeletonAvatarBlock);
