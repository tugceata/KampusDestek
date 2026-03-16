import { motion } from "framer-motion";
import {
  SmilePlus,
  MessageSquare,
  AlertTriangle,
  BookOpen,
} from "lucide-react";

const features = [
  {
    icon: SmilePlus,
    title: "Mood Tracker",
    description: "Günlük ruh halini takip et, haftalık grafiklerle kendini daha iyi tanı.",
    color: "text-yellow-500",
    bg: "bg-yellow-50", 
  },
  {
    icon: MessageSquare,
    title: "Anonim Forum",
    description: "Kimliğin gizli kalarak sorularını sor, deneyimlerini paylaş.",
    color: "text-purple-500",
    bg: "bg-purple-50",
  },
  {
    icon: AlertTriangle,
    title: "Acil Destek",
    description: "Kriz anlarında nefes egzersizleri ve yardım hatlarına anında ulaş.",
    color: "text-red-500",
    bg: "bg-red-50",
  },
  {
    icon: BookOpen,
    title: "Blog & Kaynaklar",
    description: "PDR uzmanlarının hazırladığı blog yazılarını oku, bilgilen.",
    color: "text-purple-500",
    bg: "bg-purple-50",
  },
];

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export function LandingFeatures() {
  return (
    <section className="py-24 px-4">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Sana Nasıl Yardımcı Olabiliriz?
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            KampüsDestek, üniversite hayatının her anında yanında.
          </p>
        </div>

        <motion.div

          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
        >
          {features.map((f) => (
            <motion.div
              key={f.title}
              variants={item}

              className="group glass-card rounded-2xl p-6 hover:shadow-hover hover:-translate-y-2 transition-all duration-300 cursor-default"
            >
              <div className={`w-12 h-12 rounded-xl ${f.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <f.icon className={`w-6 h-6 ${f.color}`} />
              </div>
              <h3 className="font-display font-bold text-lg text-foreground mb-2">
                {f.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {f.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}