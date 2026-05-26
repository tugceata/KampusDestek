import { useState, useEffect } from "react";
import { getBadgeConfig } from "@/config/badges";
import { X } from "lucide-react";

interface BadgeChipProps {
  badgeId: string;
  onRemove?: () => void;
  size?: "sm" | "md";
}

export default function BadgeChip({ badgeId, onRemove, size = "md" }: BadgeChipProps) {
  const config = getBadgeConfig(badgeId);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [badgeId]);

  if (!config) return null;

  const isSmall = size === "sm";
  const iconSize = isSmall ? "w-4 h-4" : "w-5 h-5";

  return (
    <div
      className={`
        relative group inline-flex items-center gap-2
        rounded-full bg-gradient-to-r ${config.gradient}
        text-white font-bold shadow-md
        ${isSmall ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm"}
      `}
      title={config.description}
    >
      {!imgError ? (
        <img
          src={config.image}
          alt={config.title}
          className={`${iconSize} object-contain`}
          onError={() => setImgError(true)}
          draggable={false}
        />
      ) : null}

      <span className="tracking-wide">{config.title}</span>

      {onRemove && (
        <button
          onClick={onRemove}
          className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
          aria-label="Rozeti kaldir"
        >
          <X className={isSmall ? "w-3 h-3" : "w-3.5 h-3.5"} />
        </button>
      )}
    </div>
  );
}