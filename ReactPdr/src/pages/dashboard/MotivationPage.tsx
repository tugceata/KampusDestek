import { useState } from "react";
import { motion } from "framer-motion";
import { Copy, Check } from "lucide-react";

const dailyQuote = {
  text: "Bugün zor gelebilir, ama yarın bugünün gücüyle başlayacaksın. Her adım seni daha güçlü yapıyor.",
  author: "Anonim",
};

const quotes = [
  { text: "Başarısızlık, başarıya giden yolda bir duraktır.", author: "Denise Waitley" },
  { text: "Kendine inan, yarısı zaten tamam.", author: "Theodore Roosevelt" },
  { text: "En karanlık gece bile bir gün sona erer ve güneş doğar.", author: "Victor Hugo" },
  { text: "Düşmek ayıp değil, düştüğün yerde kalmak ayıp.", author: "Atasözü" },
  { text: "Hayatta en hakiki mürşit ilimdir.", author: "Atatürk" },
  { text: "Cesaret korkunun yokluğu değil, korkuya rağmen harekete geçmektir.", author: "Nelson Mandela" },
];

export default function MotivationPage() {
  const [copied, setCopied] = useState(false);

  const copyQuote = () => {
    navigator.clipboard.writeText(`"${dailyQuote.text}" — ${dailyQuote.author}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Motivasyon</h1>
        <p className="text-muted-foreground text-sm">Günlük ilham dozun</p>
      </div>

      {/* Daily Quote */}
      <motion.div
        className="bg-primary/5 border border-primary/10 rounded-2xl p-8 text-center relative"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <p className="text-2xl font-display font-bold text-foreground leading-relaxed mb-4">
          "{dailyQuote.text}"
        </p>
        <p className="text-muted-foreground">— {dailyQuote.author}</p>
        <button
          onClick={copyQuote}
          className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:underline"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? "Kopyalandı!" : "Paylaş"}
        </button>
      </motion.div>

      {/* Quote Archive */}
      <div>
        <h2 className="font-display font-bold text-lg text-foreground mb-4">Motivasyon Arşivi</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quotes.map((q, i) => (
            <motion.div
              key={i}
              className="glass-card rounded-2xl p-5"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <p className="text-foreground italic mb-2">"{q.text}"</p>
              <p className="text-sm text-muted-foreground">— {q.author}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
