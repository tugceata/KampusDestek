import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface QuizCardProps {
  id: string;
  title: string;
  description: string;
  emoji: string;
  questionCount: number;
}

export default function QuizCard({ id, title, description, emoji, questionCount }: QuizCardProps) {
  const navigate = useNavigate();

  return (
    <motion.div
      onClick={() => navigate(`/testler/${id}`)}
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="glass-card rounded-2xl p-5 cursor-pointer border border-border hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 transition-all"
    >
      <div className="text-6xl text-center mb-3 select-none">{emoji}</div>

      <h3 className="font-display font-bold text-foreground text-lg leading-tight mb-2 line-clamp-2">
        {title}
      </h3>

      <p className="text-xs text-muted-foreground line-clamp-2 mb-4 min-h-[2rem]">
        {description}
      </p>

      <div className="flex items-center justify-between pt-3 border-t border-border">
        <span className="flex items-center gap-1 text-xs font-bold text-muted-foreground">
          <Sparkles className="w-3 h-3" />
          {questionCount} soru
        </span>
        <span className="flex items-center gap-1 text-xs font-bold text-primary">
          Çöz
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </motion.div>
  );
}