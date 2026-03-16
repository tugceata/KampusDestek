import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Clock } from "lucide-react";

const categoryColors: Record<string, string> = {
  Psikoloji: "bg-primary/15 text-primary",
  Kariyer: "bg-secondary/15 text-secondary",
  "Okul Hayatı": "bg-warning/15 text-warning",
  Motivasyon: "bg-primary/15 text-primary",
  Sağlık: "bg-secondary/15 text-secondary",
};

const blogPosts = [
  { id: 1, emoji: "🧠", category: "Psikoloji", title: "Sınav Kaygısıyla Baş Etmenin 5 Etkili Yolu", desc: "Sınav dönemlerinde yaşanan kaygıyı azaltmak için uzman önerileri...", date: "12 Mart 2026", readTime: "5 dk" },
  { id: 2, emoji: "💼", category: "Kariyer", title: "Üniversitede Staj Bulmanın Püf Noktaları", desc: "CV hazırlama, mülakat teknikleri ve networking ipuçları...", date: "10 Mart 2026", readTime: "7 dk" },
  { id: 3, emoji: "🏫", category: "Okul Hayatı", title: "Yurt Hayatına Uyum Sağlama Rehberi", desc: "İlk kez yurtta yaşayacak öğrenciler için pratik öneriler...", date: "8 Mart 2026", readTime: "4 dk" },
  { id: 4, emoji: "💪", category: "Motivasyon", title: "Erteleme Alışkanlığını Yenmenin Yolları", desc: "Prokrastinasyonla mücadele için bilimsel yöntemler...", date: "5 Mart 2026", readTime: "6 dk" },
  { id: 5, emoji: "🍎", category: "Sağlık", title: "Öğrenciler İçin Sağlıklı Beslenme Rehberi", desc: "Bütçe dostu ve pratik sağlıklı yemek önerileri...", date: "3 Mart 2026", readTime: "5 dk" },
  { id: 6, emoji: "🧘", category: "Psikoloji", title: "Mindfulness: Farkındalık Meditasyonuna Giriş", desc: "Günlük hayatta uygulayabileceğin basit meditasyon teknikleri...", date: "1 Mart 2026", readTime: "8 dk" },
];

export default function BlogPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Blog</h1>
        <p className="text-muted-foreground text-sm">PDR uzmanlarının hazırladığı yazılar</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {blogPosts.map((post, i) => (
          <motion.div
            key={post.id}
            className="glass-card rounded-2xl p-5 hover:shadow-hover transition-all cursor-pointer group"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <div className="text-3xl mb-3">{post.emoji}</div>
            <Badge className={`${categoryColors[post.category] || "bg-muted text-muted-foreground"} text-xs rounded-full mb-3`}>
              {post.category}
            </Badge>
            <h3 className="font-display font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
              {post.title}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">{post.desc}</p>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span>{post.date}</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" /> {post.readTime}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
