import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface FeedbackCardProps {
  emoji: string;
  label: string;
  colorClass: string;
  onClick: () => void;
  disabled?: boolean;
}

export function FeedbackCard({ emoji, label, colorClass, onClick, disabled }: FeedbackCardProps) {
  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.05, y: -5 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex flex-col items-center justify-center p-8 md:p-12 rounded-3xl",
        "bg-white border-2 shadow-xl shadow-black/5 transition-all duration-300",
        "focus:outline-none focus:ring-4",
        disabled ? "opacity-50 cursor-not-allowed grayscale" : "cursor-pointer hover:shadow-2xl",
        colorClass
      )}
    >
      <span className="text-6xl md:text-8xl lg:text-9xl mb-6 filter drop-shadow-sm select-none">
        {emoji}
      </span>
      <span className="text-xl md:text-2xl font-bold tracking-tight text-foreground/80">
        {label}
      </span>
    </motion.button>
  );
}
