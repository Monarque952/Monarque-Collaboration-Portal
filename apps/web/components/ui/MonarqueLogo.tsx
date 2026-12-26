import { cn } from "@/lib/utils";

export interface MonarqueLogoProps {
  /** Asset SVG officiel à utiliser pour le contexte courant. */
  officialAssetSrc?: string;
  /** Contraste de la surface qui accueille le logo. */
  variant?: "dark" | "light" | "mark-only";
  /** Affiche uniquement l’icône papillon officielle. */
  iconOnly?: boolean;
  /** Largeur de référence de l’icône ou du logo horizontal. */
  markSize?: number;
  className?: string;
}

const OFFICIAL_ICON = "/brand/monarque-group-icon.svg";
const OFFICIAL_HORIZONTAL = "/brand/monarque-group-horizontal.svg";
const OFFICIAL_DARK_HORIZONTAL = "/brand/logo-footer.svg";

/** Logo MonarQue Group basé exclusivement sur les SVG validés. */
export function MonarqueLogo({
  officialAssetSrc,
  variant = "dark",
  iconOnly = false,
  markSize = 36,
  className,
}: MonarqueLogoProps) {
  const onlyIcon = iconOnly || variant === "mark-only";
  const src =
    officialAssetSrc ??
    (onlyIcon
      ? OFFICIAL_ICON
      : variant === "light"
        ? OFFICIAL_DARK_HORIZONTAL
        : OFFICIAL_HORIZONTAL);
  const width = onlyIcon ? markSize : Math.round(markSize * 4.4);
  const height = onlyIcon ? markSize : Math.round(width / 5.76);

  return (
    <span className={cn("inline-flex shrink-0 items-center", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="MonarQue Group"
        width={width}
        height={height}
        className="block h-auto object-contain"
        style={{ width, height: "auto" }}
      />
      <span className="sr-only">MonarQue Group</span>
    </span>
  );
}
