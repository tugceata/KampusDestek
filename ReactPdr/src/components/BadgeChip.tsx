import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";
import { getBadgeConfig } from "@/config/badges";

interface BadgeChipProps {
  badgeId: string;
  size?: "sm" | "md" | "lg";
  onClick?: () => void;       // Tiklanabilir mi (envanter modalinda kullanilir)
  selected?: boolean;          // Envanterde secili mi
  showTooltip?: boolean;
}

const sizeClasses = {
  sm: "w-12 h-12",
  md: "w-16 h-16",
  lg: "w-20 h-20",
};

export default function BadgeChip({
  badgeId,
  size = "md",
  onClick,
  selected = false,
  showTooltip = true,
}: BadgeChipProps) {
  const config = getBadgeConfig(badgeId);
  const [imgError, setImgError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => { setImgError(false); }, [badgeId]);

  if (!config) return null;

  const clickable = !!onClick;

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        disabled={!clickable}
        className={`
          ${sizeClasses[size]}
          relative rounded-2xl overflow-hidden flex items-center justify-center
          transition-all duration-200
          ${clickable ? "cursor-pointer hover:scale-110 active:scale-95" : ""}
          ${selected ? "ring-4 ring-primary ring-offset-2 ring-offset-background" : ""}
          ${clickable && !selected ? "opacity-60 hover:opacity-100" : ""}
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
      </button>

      {/* Secili checkmark (Butonun DIŞINA alındı ki overflow-hidden onu kesmesin) */}
      {selected && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-2 -right-2 z-10 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md border-2 border-background pointer-events-none"
        >
          <Check className="w-3 h-3" strokeWidth={3} />
        </motion.span>
      )}

      {/* Tooltip (Aşağı açılacak şekilde güncellendi) */}
      {showTooltip && (
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, y: -5, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -5, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              // top-full ve mt-2 ile aşağıya alındı, z-[100] ile en öne getirildi
              className="absolute z-[100] top-full left-1/2 -translate-x-1/2 mt-2 pointer-events-none"
            >
              <div className="bg-foreground text-background text-xs font-medium px-3 py-2 rounded-lg shadow-xl whitespace-nowrap min-w-[120px] text-center">
                <div className="font-bold">{config.title}</div>
                <div className="opacity-75 text-[10px] mt-0.5">{config.description}</div>
                {/* Ok işareti (üçgen) yukarı bakacak şekilde (border-b) çevrildi */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-r-[5px] border-b-[5px] border-l-transparent border-r-transparent border-b-foreground"></div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}