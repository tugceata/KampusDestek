import { useState } from "react";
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

const weeklyMoodData = [
  { day: "Pzt", mood: 3 },
  { day: "Sal", mood: 4 },
  { day: "Çar", mood: 2 },
  { day: "Per", mood: 4 },
  { day: "Cum", mood: 5 },
  { day: "Cmt", mood: 4 },
  { day: "Paz", mood: 3 },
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

export default function DashboardHome() {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [moodNote, setMoodNote] = useState("");
  const [habitState, setHabitState] = useState(habits.map((h) => h.done));
  const completedHabits = habitState.filter(Boolean).length;

  const today = new Date().toLocaleDateString("tr-TR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold text-foreground">Merhaba! 👋</h1>
        <p className="text-muted-foreground text-sm">{today}</p>
      </motion.div>

      {/* Daily Quote */}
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
        {/* Mood Tracker */}
        <motion.div
          className="glass-card rounded-2xl p-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="font-display font-bold text-lg text-foreground mb-4">Bugün Nasıl Hissediyorsun?</h2>
          <div className="flex justify-between mb-4">
            {moodEmojis.map((m) => (
              <button
                key={m.value}
                onClick={() => setSelectedMood(m.value)}
                className={`text-3xl p-2 rounded-xl transition-all ${
                  selectedMood === m.value
                    ? "bg-primary/15 scale-110 ring-2 ring-primary/30"
                    : "hover:bg-muted hover:scale-105"
                }`}
                title={m.label}
              >
                {m.emoji}
              </button>
            ))}
          </div>
          <textarea
            placeholder="Notun varsa yaz... (isteğe bağlı)"
            className="w-full rounded-xl border border-input bg-background p-3 text-sm resize-none h-20 focus:outline-none focus:ring-2 focus:ring-ring"
            value={moodNote}
            onChange={(e) => setMoodNote(e.target.value)}
          />
          <Button
            variant="hero"
            className="w-full mt-3"
            disabled={!selectedMood}
            onClick={() => {
              setSelectedMood(null);
              setMoodNote("");
            }}
          >
            Kaydet
          </Button>
        </motion.div>

        {/* Weekly Mood Chart */}
        <motion.div
          className="glass-card rounded-2xl p-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="font-display font-bold text-lg text-foreground mb-4">Haftalık Mood</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={weeklyMoodData}>
              <XAxis dataKey="day" axisLine={false} tickLine={false} className="text-xs" />
              <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} axisLine={false} tickLine={false} className="text-xs" tickFormatter={(v) => moodEmojis[v - 1]?.emoji || ""} />
              <Tooltip formatter={(v: any) => [moodEmojis[v - 1]?.label, "Mood"]} />
              <Line type="monotone" dataKey="mood" stroke="hsl(253, 75%, 60%)" strokeWidth={3} dot={{ fill: "hsl(253, 75%, 60%)", r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-xs text-muted-foreground mt-2">💡 Egzersiz yaptığın günlerde mood ortalaması 4.2</p>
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
          <span className="text-sm text-muted-foreground">{completedHabits}/{habits.length}</span>
        </div>
        <div className="w-full bg-muted rounded-full h-2 mb-4">
          <div
            className="bg-secondary h-2 rounded-full transition-all duration-500"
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
              className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all ${
                habitState[i]
                  ? "bg-secondary/15 text-secondary ring-1 ring-secondary/30"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              }`}
            >
              <h.icon className="w-5 h-5" />
              <span className="text-xs font-medium">{h.label}</span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quickActions.map((a) => (
          <Button key={a.label} variant={a.variant} className="rounded-xl py-6 flex-col gap-2 h-auto" asChild>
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
