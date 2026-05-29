import { useState, useEffect } from "react";
import axios from "axios";
import { Quote, Loader2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

export function MotivationCard() {
  const [data, setData] = useState<{ message: string; sort_order: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMotivation = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(`${apiUrl}/api/motivation/today`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(response.data);
      } catch (error) {
        console.error("Motivasyon mesajı yüklenemedi", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMotivation();
  }, []);

  if (loading) return (
    <div className="h-32 flex items-center justify-center glass-card rounded-3xl">
      <Loader2 className="w-6 h-6 animate-spin text-primary/50" />
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden glass-card rounded-3xl p-8 border-primary/10 shadow-xl shadow-primary/5 group"
    >
      {/* Dekoratif Arka Plan İkonları */}
      <Sparkles className="absolute -top-2 -right-2 w-20 h-20 text-primary/5 opacity-20 group-hover:rotate-12 transition-transform duration-700" />
      
      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6">
        <div className="bg-primary/10 p-4 rounded-2xl">
          <Quote className="w-8 h-8 text-primary animate-pulse" />
        </div>
        
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-widest text-primary/60">Günün Motivasyonu</h4>
          <p className="text-xl md:text-2xl font-medium text-foreground leading-relaxed italic">
            "{data?.message || "Yolculuk, bin millik olsa bile tek bir adımla başlar."}"
          </p>
        </div>
      </div>
      
      {/* Alt bilgi: Döngü Sırası */}
      <div className="absolute bottom-4 right-6 opacity-30 text-[10px] font-mono">
        M-REF: {data?.sort_order || 0}/30
      </div>
    </motion.div>
  );
}