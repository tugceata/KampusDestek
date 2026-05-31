import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Phone, RefreshCw, Mail } from "lucide-react";
import { Link } from "react-router-dom";

const steps5421 = [
  {
    count: 5,
    sense: "gör",
    desc: "Etrafında gördüğün 5 şey",
    detail: "Etrafına bakın ve gözüne çarpan 5 farklı nesneyi fark et. Örneğin: masa, lamba, kalem, kitap, tavan."
  },
  {
    count: 4,
    sense: "dokun",
    desc: "Dokunabildiğin 4 şey",
    detail: "Dokunabildiğin 4 farklı yüzeyi hisset. Örneğin: oturduğun koltuk, kıyafetinin kumaşı, masa yüzeyi, saçın."
  },
  {
    count: 3,
    sense: "duy",
    desc: "Duyduğun 3 ses",
    detail: "Çevrendeki 3 farklı sesi duymaya odaklan. Örneğin: kuş sesi, trafik gürültüsü, kendi nefesin."
  },
  {
    count: 2,
    sense: "kokla",
    desc: "Koklayabildiğin 2 şey",
    detail: "Burnuna gelen 2 farklı kokuyu fark et. Örneğin: kahve kokusu, temizlik malzemesi, parfüm."
  },
  {
    count: 1,
    sense: "tat",
    desc: "Tattığın 1 şey",
    detail: "Ağzındaki 1 tadı fark et. Örneğin: suyun tadı, en son içtiğin çay veya sadece dişlerinin birbirine teması."
  },
];

// Her faz için süre (ms) ve sıradaki faz
const PHASES = {
  inhale: { duration: 4000, next: "hold",   label: "Nefes Al" },
  hold:   { duration: 4000, next: "exhale", label: "Tut" },
  exhale: { duration: 4000, next: "inhale", label: "Nefes Ver" },
} as const;

type BreathPhase = "idle" | "inhale" | "hold" | "exhale";

export default function EmergencyPage() {
  const [groundingStep, setGroundingStep] = useState(0);
  const [breathPhase, setBreathPhase] = useState<BreathPhase>("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Faz değişince bir sonraki fazı zamanlayıcıyla kur
  useEffect(() => {
    if (breathPhase === "idle") return;

    const { duration, next } = PHASES[breathPhase];
    timerRef.current = setTimeout(() => {
      setBreathPhase(next as BreathPhase);
    }, duration);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [breathPhase]);

  const handleBreathToggle = () => {
    if (breathPhase === "idle") {
      setBreathPhase("inhale");
    } else {
      if (timerRef.current) clearTimeout(timerRef.current);
      setBreathPhase("idle");
    }
  };

  // Balonu faza göre büyüt/küçült
  const balloonScale =
    breathPhase === "idle"    ? 1 :
    breathPhase === "inhale"  ? 1.35 :
    breathPhase === "hold"    ? 1.35 :
    /* exhale */                1;

  const phaseLabel =
    breathPhase === "idle" ? "Başla" : PHASES[breathPhase].label;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="font-display text-2xl font-bold text-foreground text-primary mb-2">
          Destek Sayfası
        </h1>
        <p className="text-muted-foreground">
          Sakin ol, yalnız değilsin. Senin için hazırladığımız araçları kullanabilirsin.
        </p>
      </motion.div>

      {/* Breathing Exercise */}
      <motion.div
        className="bg-gradient-emergency rounded-2xl p-8 text-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h2 className="font-display font-bold text-lg text-foreground mb-6">
          Nefes Egzersizi
        </h2>
        <div className="flex justify-center mb-6">
          <motion.div
            className="w-32 h-32 rounded-full bg-secondary/30 border-4 border-secondary flex items-center justify-center"
            animate={{ scale: balloonScale }}
            transition={{ duration: 4, ease: "easeInOut" }}
          >
            <span className="text-foreground font-display font-bold text-sm">
              {phaseLabel}
            </span>
          </motion.div>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          4 sn nefes al → 4 sn tut → 4 sn nefes ver
        </p>
        <Button variant="secondary" className="bg-secondary/10 hover:bg-secondary/20 font-bold full-rounded transition-all ring-3 ring-secondary/50 hover:ring-secondary/100 hover:shadow-lg hover:shadow-secondary/20 hover:-translate-y-0.5 group" onClick={handleBreathToggle}>
          {breathPhase === "idle" ? "Başlat" : "Durdur"}
        </Button>
      </motion.div>

      {/* Grounding 5-4-3-2-1 */}
      <motion.div
        className="glass-card rounded-2xl p-6 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-lg text-foreground">
            Topraklama Tekniği (5-4-3-2-1)
          </h2>
          {groundingStep > 0 && (
            <button
              onClick={() => setGroundingStep(0)}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <RefreshCw className="relative flex items-center justify-center w-5 h-5 transition-transform duration-300 hover:text-primary hover:-translate-y-1 transition-all duration-500 hover:rotate-360 group-hover:scale-115" />
            </button>
          )}
        </div>
        <div className="space-y-3">
          {steps5421.map((s, i) => (
            <button
              key={s.count}
              onClick={() => setGroundingStep(Math.max(groundingStep, i + 1))}
              className={`w-full text-left p-4 rounded-xl transition-all hover:border-primary hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-1 ${
                i < groundingStep
                  ? "bg-secondary/15 text-secondary"
                  : i === groundingStep
                  ? "bg-primary/10 text-primary ring-1 ring-primary/30"
                  : "bg-muted/50 text-muted-foreground"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-lg">{s.count}</span>
                <span className="font-medium flex-1 ml-3">{s.desc}</span>
                {i < groundingStep && <span>✓</span>}
              </div>
              <p className="text-xs mt-2 opacity-75 ml-8">{s.detail}</p>
            </button>
          ))}
        </div>
        {groundingStep >= 5 && (
          <p className="text-center text-secondary font-semibold mt-4">
            Harika! Tüm adımları tamamladın.
          </p>
        )}
      </motion.div>

      {/* Crisis Hotlines */}
      <motion.div
        className="glass-card rounded-2xl p-6 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="font-display font-bold text-lg text-foreground mb-4">Kriz Hatları</h2>
        <div className="space-y-3">
          
          <Link
            to="/dashboard/iletisim"
            className="flex items-center justify-between p-4 bg-emergency/10 rounded-xl hover:bg-emergency/20 transition-colors hover:border-emergency/50 hover:shadow-lg hover:shadow-emergency/20 hover:-translate-y-1"
          >
            <div>
              <p className="font-bold text-foreground">112 ALO Acil Destek</p>
              <p className="text-sm text-muted-foreground">7/24 Hizmet</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-emergency flex items-center justify-center">
              <Phone className="w-5 h-5 text-emergency-foreground" />
            </div>
          </Link>

          <Link
            to="/dashboard/iletisim"
            className="flex items-center justify-between p-4 bg-primary/10 rounded-xl hover:bg-primary/20 transition-colors hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-1"
          >
            <div>
              <p className="font-bold text-foreground">Arel PDR Birimi</p>
              <p className="text-sm text-muted-foreground">Mesai saatlerinde</p>
            </div>
            <div className="w-16 h-12 rounded-2xl bg-primary flex items-center justify-center gap-1">
              <Phone className="w-4 h-4 text-primary-foreground" />
              <Mail className="w-4 h-4 text-primary-foreground" />
            </div>
          </Link>
          
        </div>
      </motion.div>

      <p className="text-xs text-muted-foreground text-center">
        ⚠️ Bu sayfa profesyonel destek yerine geçmez. Acil durumlarda 112'yi arayın.
      </p>
    </div>
  );
}
