import { useState, useEffect } from "react";
import { getAvatarConfig, getInitials } from "@/config/avatars";

interface AvatarProps {
  avatarId: string | null | undefined;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  ringed?: boolean;
}

const sizeClasses: Record<NonNullable<AvatarProps["size"]>, string> = {
  xs: "w-7 h-7 text-[10px]",
  sm: "w-9 h-9 text-xs",
  md: "w-12 h-12 text-sm",
  lg: "w-20 h-20 text-xl",
  xl: "w-28 h-28 text-3xl",
};

export default function Avatar({ avatarId, size = "md", className = "", ringed = false }: AvatarProps) {
  const config = getAvatarConfig(avatarId);
  const [imgError, setImgError] = useState(false);

  // avatarId degisirse error state'i sifirla (yeni avatar denensin)
  useEffect(() => {
    setImgError(false);
  }, [avatarId]);

  const initials = getInitials(config.name);

  return (
    <div
      className={`
        ${sizeClasses[size]}
        relative overflow-hidden
        rounded-full
        bg-gradient-to-br ${config.gradient}
        flex items-center justify-center
        shadow-md flex-shrink-0
        ${ringed ? "ring-4 ring-background ring-offset-2 ring-offset-primary/30" : ""}
        ${className}
      `}
      title={config.name}
    >
      {!imgError ? (
        <img
          src={config.image}
          alt={config.name}
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
          draggable={false}
        />
      ) : (
        <span className="font-bold text-white tracking-tight select-none drop-shadow">
          {initials}
        </span>
      )}
    </div>
  );
}