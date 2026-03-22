import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BookOpen, MessageSquare, TrendingUp, Droplets, Moon, Users, GraduationCap, TreePine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const moodEmojis = [
  { emoji: "😢", label: "Çok Kötü", value: 1 },
  { emoji: "😔", label: "Kötü", value: 2 },
  { emoji: "😐", label: "Normal", value: 3 },
  { emoji: "😊", label: "İyi", value: 4 },
  { emoji: "🤩", label: "Harika", value: 5 },
];

const habits = [
  { icon: TrendingUp, label: "Egzersiz", done: true },
  { icon: Droplets, label: "Su", done: true },
  { icon: Moon, label: "Uyku", done: false },
  { icon: Users, label: "Sosyal", done: true },
  { icon: GraduationCap, label: "Ders", done: false },
  { icon: TreePine, label: "Dışarı", done: false },
];

const dailyQuote = {
  text: "Bugün zor gelebilir, ama yarın bugünün gücüyle başlayacaksın.",
  author: "Anonim",
};

const quickActions = [
  { label: "Blog Oku", icon: BookOpen, url: "/dashboard/blog", variant: "outline" as const },
  { label: "Soru Sor", icon: MessageSquare, url: "/dashboard/forum", variant: "outline" as const },
];

// Tarihi YYYY-MM-DD formatında almak için yardımcı fonksiyon
const getTodayStr = () => {
  const d = new Date();
  // Saat farklarından dolayı tarihin kaymamasını garantiye alıyoruz
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().split("T")[0]; 
};

export default function DashboardHome() {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [moodNote, setMoodNote] = useState("");
  const [habitState, setHabitState] = useState(habits.map((h) => h.done));
  
  // Veritabanı (LocalStorage) simülasyonu için State
  const [moodHistory, setMoodHistory] = useState<any[]>([]);
  const [isVotedToday, setIsVotedToday] = useState(false);

  // 1. SAYFA YÜKLENDİĞİNDE VERİLERİ ÇEK
  useEffect(() => {
    const savedHistory = localStorage.getItem("kampus_mood_history");
    if (savedHistory) {
      const parsedHistory = JSON.parse(savedHistory);
      setMoodHistory(parsedHistory);

      // Bugünün kaydı var mı diye kontrol et
      const todayStr = getTodayStr();
      const todayRecord = parsedHistory.find((m: any) => m.date === todayStr);
      
      if (todayRecord) {
        setSelectedMood(todayRecord.mood);
        setMoodNote(todayRecord.note || "");
        setIsVotedToday(true);
      }
    }
  }, []);

  // 2. KAYDET VEYA GÜNCELLE BUTONU FONKSİYONU
  const handleSaveMood = () => {
    if (!selectedMood) return;

    const todayStr = getTodayStr();
    const newRecord = { date: todayStr, mood: selectedMood, note: moodNote };

    // Eski günleri tut, bugünün kaydı varsa ez (üzerine yaz)
    const updatedHistory = [
      ...moodHistory.filter((m) => m.date !== todayStr),
      newRecord,
    ];

    setMoodHistory(updatedHistory);
    localStorage.setItem("kampus_mood_history", JSON.stringify(updatedHistory));
    setIsVotedToday(true);
  };

  // 3. GRAFİK İÇİN SON 7 GÜNÜ HESAPLAMA SİHRİ
  const generateChartData = () => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const dayName = d.toLocaleDateString("tr-TR", { weekday: "short" }); // Pzt, Sal vb.
      
      // O güne ait kayıt var mı bak
      const record = moodHistory.find((m) => m.date === dateStr);
      
      data.push({
        day: dayName,
        mood: record ? record.mood : null, // Veri yoksa null döner, çizgi atlar
      });
    }
    return data;
  };

  const weeklyChartData = generateChartData();
  const completedHabits = habitState.filter(Boolean).length;

  const today = new Date().toLocaleDateString("tr-TR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Karşılama */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold text-foreground">Merhaba! 👋</h1>
        <p className="text-muted-foreground text-sm">{today}</p>
      </motion.div>

      {/* Günlük Söz */}
      <motion.div
        className="bg-primary/5 border border-primary/10 rounded-2xl p-5"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <p className="text-foreground italic font-medium">"{dailyQuote.text}"</p>
        <p className="text-muted-foreground text-sm mt-1">— {dailyQuote.author}</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* MOOD TRACKER BÖLÜMÜ */}
        <motion.div
          className="glass-card rounded-2xl p-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="font-display font-bold text-lg text-foreground mb-4">
            Bugün Nasıl Hissediyorsun?
          </h2>
          <div className="flex justify-between mb-4">
            {moodEmojis.map((m) => (
              <button
                key={m.value}
                onClick={() => setSelectedMood(m.value)}
                className={`text-3xl p-2 rounded-xl transition-all ${
                  selectedMood === m.value
                    ? "bg-primary/15 scale-110 ring-2 ring-primary/30"
                    : "hover:bg-muted hover:scale-105 opacity-50 hover:opacity-100" // Seçili olmayanları biraz soluk yaptık ki seçilen patlasın
                }`}
                title={m.label}
              >
                {m.emoji}
              </button>
            ))}
          </div>
          <textarea
            placeholder="Notun varsa yaz... (isteğe bağlı)"
            className="w-full rounded-xl border border-input bg-background p-3 text-sm resize-none h-20 focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            value={moodNote}
            onChange={(e) => setMoodNote(e.target.value)}
          />
          <Button
            variant="default" // "hero" variantın yoksa hata verebilir, default'a çektim. Varsa geri hero yaparsın.
            className={`w-full mt-3 font-bold transition-all ${isVotedToday ? "bg-secondary text-secondary-foreground hover:bg-secondary/90" : ""}`}
            disabled={!selectedMood}
            onClick={handleSaveMood}
          >
            {isVotedToday ? "Güncelle" : "Kaydet"}
          </Button>
        </motion.div>

        {/* HAFTALIK MOOD GRAFİĞİ BÖLÜMÜ */}
        <motion.div
          className="glass-card rounded-2xl p-6 flex flex-col"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="font-display font-bold text-lg text-foreground mb-4">Haftalık Mood</h2>
          <div className="flex-1 min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyChartData}>
                <XAxis dataKey="day" axisLine={false} tickLine={false} className="text-xs" />
                <YAxis 
                  domain={[1, 5]} 
                  ticks={[1, 2, 3, 4, 5]} 
                  axisLine={false} 
                  tickLine={false} 
                  className="text-xs" 
                  tickFormatter={(v) => moodEmojis[v - 1]?.emoji || ""} 
                />
                <Tooltip 
                  formatter={(v: any) => [moodEmojis[v - 1]?.label, "Mood"]} 
                  labelStyle={{ color: 'black' }} // Koyu temada tooltip bozulmasın diye minik ayar
                />
                <Line 
                  type="monotone" 
                  dataKey="mood" 
                  stroke="hsl(var(--primary))" // Rengi senin ana temana bağladım!
                  strokeWidth={4} 
                  connectNulls={true} // Eğer 1 gün girmeyi unutursa, grafikteki çizgi kopmasın diye
                  dot={{ fill: "hsl(var(--primary))", r: 6, strokeWidth: 2, stroke: "var(--background)" }} 
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-muted-foreground mt-4 text-center">💡 Geçmiş 7 günün verileri gösterilmektedir.</p>
        </motion.div>
      </div>

      {/* Daily Habits */}
      <motion.div
        className="glass-card rounded-2xl p-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-lg text-foreground">Günlük Alışkanlıklar</h2>
          <span className="text-sm font-bold text-muted-foreground">{completedHabits}/{habits.length}</span>
        </div>
        <div className="w-full bg-muted rounded-full h-3 mb-4 overflow-hidden">
          <div
            className="bg-primary h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${(completedHabits / habits.length) * 100}%` }}
          />
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {habits.map((h, i) => (
            <button
              key={h.label}
              onClick={() => {
                const next = [...habitState];
                next[i] = !next[i];
                setHabitState(next);
              }}
              className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-300 ${
                habitState[i]
                  ? "bg-primary/10 text-primary ring-2 ring-primary/30 scale-105"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              }`}
            >
              <h.icon className="w-5 h-5" />
              <span className="text-xs font-semibold">{h.label}</span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quickActions.map((a) => (
          <Button key={a.label} variant={a.variant} className="rounded-xl py-6 flex-col gap-2 h-auto hover:bg-primary/5 hover:border-primary/50 transition-all" asChild>
            <Link to={a.url}>
              <a.icon className="w-5 h-5" />
              <span className="text-xs font-semibold">{a.label}</span>
            </Link>
          </Button>
        ))}
      </div>
    </div>
  );
}