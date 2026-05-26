import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import { getBadgeConfig } from "@/config/badges";

interface BadgeChipProps {
  badgeId: string;
  isVisible?: boolean;
  onToggleVisibility?: () => void;
  size?: "sm" | "md" | "lg";
  showStatusIndicator?: boolean;  // Profilde true, baska yerlerde false
}

const sizeClasses = {
  sm: "w-12 h-12",
  md: "w-16 h-16",
  lg: "w-20 h-20",
};

export default function BadgeChip({
  badgeId,
  isVisible = true,
  onToggleVisibility,
  size = "md",
  showStatusIndicator = false,
}: BadgeChipProps) {
  const config = getBadgeConfig(badgeId);
  const [imgError, setImgError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => { setImgError(false); }, [badgeId]);

  if (!config) return null;

  const clickable = !!onToggleVisibility;

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={onToggleVisibility}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        disabled={!clickable}
        className={`
          ${sizeClasses[size]}
          relative rounded-2xl overflow-hidden flex items-center justify-center
          transition-all duration-200
          ${clickable ? "cursor-pointer hover:scale-110 active:scale-95" : ""}
          ${!isVisible ? "opacity-40 grayscale" : ""}
        `}
      >
        {!imgError ? (
          <img
            src={config.image}
            alt={config.title}
            className="w-full h-full object-contain"
            onError={() => setImgError(true)}
            draggable={false}
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${config.gradient} flex items-center justify-center text-white font-bold text-[10px] p-1 text-center leading-tight`}>
            {config.title}
          </div>
        )}

        {/* Gorunurluk gostergesi (sadece showStatusIndicator true ise) */}
        {showStatusIndicator && clickable && (
          <span className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center shadow-md border-2 border-background ${
            isVisible
              ? "bg-green-500 text-white"
              : "bg-muted-foreground text-background"
          }`}>
            {isVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
          </span>
        )}
      </button>

      {/* Tooltip */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 pointer-events-none"
          >
            <div className="bg-foreground text-background text-xs font-medium px-3 py-2 rounded-lg shadow-xl whitespace-nowrap min-w-[120px] text-center">
              <div className="font-bold">{config.title}</div>
              <div className="opacity-75 text-[10px] mt-0.5">{config.description}</div>
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-r-[5px] border-t-[5px] border-l-transparent border-r-transparent border-t-foreground"></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}