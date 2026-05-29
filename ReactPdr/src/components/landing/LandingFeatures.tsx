import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { SmilePlus, MessageSquare, AlertTriangle, BookOpen, ArrowRight } from "lucide-react";

const features = [
  { icon: SmilePlus, title: "Mood Tracker", desc: "Günlük ruh halini takip et, kendini tanı.", color: "text-warning", bg: "bg-warning/10" },
  { icon: MessageSquare, title: "Anonim Forum", desc: "Kimliğin gizli kalarak özgürce paylaş.", color: "text-success", bg: "bg-success/10" },
  { icon: AlertTriangle, title: "Acil Destek", desc: "Kriz anlarında nefes al ve yardım al.", color: "text-emergency", bg: "bg-emergency/10" },
  { icon: BookOpen, title: "PDR Kaynakları", desc: "Uzmanlardan bilimsel makaleler oku.", color: "text-primary", bg: "bg-primary/10" },
];

export function LandingFeatures() {
  return (
    <section className="py-24 md:py-32 px-4 md:px-6 relative overflow-hidden bg-background">
      <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-primary/30 dark:via-primary/40 to-transparent" />
      <div className="container mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-16 gap-6">
          <motion.div 
            initial={{ opacity: 0, x: -30 }} 
            whileInView={{ opacity: 1, x: 0 }} 
            viewport={{ once: true, margin: "-100px" }}
            className="max-w-2xl"
          >
            <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-4 text-foreground font-display">
              Sana Nasıl Yardımcı <br className="hidden md:block" /> Olabiliriz?
            </h2>
            <p className="text-base md:text-lg text-muted-foreground">KampüsDestek, üniversite hayatının her anında yanında olan dijital bir yol arkadaşıdır.</p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="glass-card p-6 md:p-8 rounded-[24px] md:rounded-[32px] group hover:shadow-hover hover:-translate-y-2 transition-all duration-500 cursor-default"
            >
              <div className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl ${f.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <f.icon className={`w-6 h-6 md:w-7 md:h-7 ${f.color}`} />
              </div>
              <h3 className="text-lg md:text-xl font-bold mb-3 text-foreground font-display">{f.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed mb-6">{f.desc}</p>
              <div className="w-8 h-1 bg-border rounded-full group-hover:w-full group-hover:bg-primary transition-all duration-500" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}