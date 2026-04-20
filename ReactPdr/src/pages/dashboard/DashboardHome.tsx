import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, MessageSquare, TrendingUp, Droplets, Moon, Users, GraduationCap, TreePine, Loader2, AlertCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import axios from "axios";
import { useToast } from "@/hooks/use-toast";

const moodEmojis = [
  { emoji: "😢", label: "Çok Kötü", value: 1 },
  { emoji: "😔", label: "Kötü", value: 2 },
  { emoji: "😐", label: "Normal", value: 3 },
  { emoji: "😊", label: "İyi", value: 4 },
  { emoji: "🤩", label: "Harika", value: 5 },
];

const habits = [
  { icon: TrendingUp, label: "Egzersiz", done: false },
  { icon: Droplets, label: "Su", done: false },
  { icon: Moon, label: "Uyku", done: false },
  { icon: Users, label: "Sosyal", done: false },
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

const extractDate = (dateVal: any) => {
  if (!dateVal) return "";
  return String(dateVal).split("T")[0].split(" ")[0];
};

const getTodayStr = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function DashboardHome() {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [moodNote, setMoodNote] = useState("");
  
  // 1. ALIŞKANLIKLAR: LocalStorage ve Gece 12 Sıfırlaması
  const [habitState, setHabitState] = useState<boolean[]>(() => {
    const savedHabits = localStorage.getItem("kampus_habits_data");
    const today = getTodayStr();

    if (savedHabits) {
      const parsed = JSON.parse(savedHabits);
      // Eğer tarih bugünse kaldığı yerden devam et
      if (parsed.date === today) {
        return parsed.states;
      }
    }
    // Gece 12'yi geçmişse veya hiç veri yoksa sıfırla
    return habits.map(() => false);
  });
  
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [isVotedToday, setIsVotedToday] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true); 

  // 2. PDR UYARISI İÇİN YENİ STATE (Ekranda devasa banner göstermek için)
  const [moodAlertData, setMoodAlertData] = useState<any>(null);
  
  const { toast } = useToast();

  // ALIŞKANLIKLARI OTOMATİK KAYDET (Her değişimde)
  useEffect(() => {
    const today = getTodayStr();
    localStorage.setItem(
      "kampus_habits_data",
      JSON.stringify({ date: today, states: habitState })
    );
  }, [habitState]);

  useEffect(() => {
    const fetchMoodData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setIsFetching(false);
          return;
        }

        const config = { headers: { Authorization: `Bearer ${token}` } };

        const [weeklyRes, alertRes] = await Promise.all([
          axios.get(`${apiUrl}/api/mood/weekly`, config),
          axios.get(`${apiUrl}/api/mood/alert`, config)
        ]);

        const entries = weeklyRes.data.entries;
        setWeeklyData(entries);

        const todayStr = getTodayStr();
        const todayRecord = [...entries].reverse().find((m: any) => extractDate(m.entry_date) === todayStr);
        
        if (todayRecord) {
          setSelectedMood(todayRecord.mood_value);
          setMoodNote(todayRecord.note || "");
          setIsVotedToday(true);
        }

        if (alertRes.data.warning) {
          setMoodAlertData(alertRes.data);
        } else {
          setMoodAlertData(null); // Uyarı yoksa banner'ı kapat
        }

      } catch (error) {
        console.error("Veriler çekilirken hata:", error);
      } finally {
        setIsFetching(false);
      }
    };

    fetchMoodData();
  }, [toast]); 

const handleSaveMood = async () => {
    if (!selectedMood) return;
    setIsLoading(true);

    try {
      const token = localStorage.getItem("token");
      
      // 1. Veriyi veritabanına yazıyoruz
      const response = await axios.post(
        `${apiUrl}/api/mood`,
        { mood_value: selectedMood, note: moodNote },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast({ 
        description: response.data.message, 
        variant: "default" 
      });

      setIsVotedToday(true);
      
      // 2. Grafiği sayfayı yenilemeden güncelliyoruz
      const newEntry = response.data.entry;
      setWeeklyData(prevData => {
        const existingIndex = prevData.findIndex(p => extractDate(p.entry_date) === extractDate(newEntry.entry_date));
        if (existingIndex >= 0) {
          const updatedData = [...prevData];
          updatedData[existingIndex] = newEntry; 
          return updatedData;
        } else {
          return [...prevData, newEntry];
        }
      });

      // 3. İŞTE SİHİRLİ DOKUNUŞ: F5 atmadan Alarm durumunu anında arka planda tekrar soruyoruz!
      const alertRes = await axios.get(`${apiUrl}/api/mood/alert`, { headers: { Authorization: `Bearer ${token}` } });
      if (alertRes.data.warning) {
        setMoodAlertData(alertRes.data); // Eğer alarm tetiklendiyse anında banner'ı aç
      } else {
        setMoodAlertData(null); // Eğer adam fikrini değiştirip "İyi" yaparsa banner'ı anında kapat
      }

    } catch (error: any) {
      toast({ 
        title: "Hata", 
        description: error.response?.data?.error || "Kaydedilemedi", 
        variant: "destructive" 
      });
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
      }
    } finally {
      setIsLoading(false);
    }
  };

const generateChartData = () => {
    const data = [];
    const curr = new Date(); 
    
    let dayOfWeek = curr.getDay(); 
    let diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; 
    
    const monday = new Date(curr);
    monday.setDate(curr.getDate() - diffToMonday);

    const daysTr = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      const dateStr = `${year}-${month}-${day}`;
      
      const record = [...weeklyData].reverse().find((m) => extractDate(m.entry_date) === dateStr);
      
      data.push({
        day: daysTr[i], 
        mood: record ? record.mood_value : null, 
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

  if (isFetching) {
    return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold text-foreground">Merhaba! 👋</h1>
        <p className="text-muted-foreground text-sm">{today}</p>
      </motion.div>

      <AnimatePresence>
        {moodAlertData && (
          <motion.div
            className="relative border-emergency/50 bg-emergency/15 border-l-4 border-destructive rounded-r-2xl p-5 pr-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm group hover:border-warning/50 hover:shadow-lg hover:shadow-warning/20 hover:-translate-y-1"
            initial={{ opacity: 0, height: 0, y: -20 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -20 }}
          >
            {/* KAPATMA BUTONU (Erteleme Mantığı: Sayfa yenilenince geri gelir) */}
            <button 
              onClick={() => setMoodAlertData(null)}
              className="absolute top-3 right-3 text-destructive/60 hover:text-destructive hover:bg-destructive/10 rounded-full p-1 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-start gap-4">
              <AlertCircle className="w-8 h-8 text-warning text-destructivem flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-destructive text-lg">Önemli Bir Mesajın Var</h3>
                <p className="text-foreground text-sm mt-1">{moodAlertData.message}</p>
                <div className="text-sm font-semibold mt-2 text-foreground/80">
                  PDR Destek Hattı: <span className="text-destructive tracking-wide">{moodAlertData.pdr_phone}</span>
                </div>
              </div>
            </div>
            <Button variant="destructive" className="w-full bg-warning sm:w-auto flex-shrink-0 font-bold shadow-lg group hover:border-emergency/50 hover:shadow-lg hover:shadow-emergency/20 hover:-translate-y-1" asChild>
              <Link to={moodAlertData.emergency_url}>Hemen Destek Al</Link>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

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
        
        <motion.div
          className="glass-card rounded-2xl p-6 group hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-1"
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
                    : "hover:bg-muted hover:scale-105 opacity-50 hover:opacity-100"
                }`}
                title={m.label}
                disabled={isLoading}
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
            disabled={isLoading}
          />
          <Button
            variant="hero-outline" 
            className={`w-full mt-4 font-bold transition-all ${isVotedToday ? "border-muted bg-secondary text-secondary-foreground hover:bg-secondary/90 group hover:border-secondary/50 hover:shadow-lg hover:shadow-secondary/20 hover:-translate-y-0.5" : ""}`}
            disabled={!selectedMood || isLoading}
            onClick={handleSaveMood}
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isVotedToday ? "Güncelle" : "Kaydet")}
          </Button>
        </motion.div>

        <motion.div
          className="glass-card rounded-2xl p-6 flex flex-col group hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-1"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="font-display font-bold text-lg text-foreground mb-4">Haftalık Mood</h2>
          <div className="flex-1 min-h-[200px]">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={weeklyChartData} margin={{ top: 20, right: 10, left: 0, bottom: 0 }}>
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tickMargin={10}
                  tick={{ fontSize: 13, fill: "hsl(var(--muted-foreground))" }} 
                />
                <YAxis 
                  domain={[0, 5]} 
                  ticks={[1, 2, 3, 4, 5]} 
                  interval={0} 
                  axisLine={false} 
                  tickLine={false} 
                  width={40} 
                  tickMargin={5}
                  tick={{ fontSize: 24, dy: 7 }} 
                  tickFormatter={(v) => moodEmojis[v - 1]?.emoji || ""} 
                />
                <Tooltip 
                  cursor={{ fill: "hsl(var(--muted))", opacity: 0.4 }}
                  formatter={(v: any) => [moodEmojis[v - 1]?.label, "Mood"]} 
                  labelStyle={{ color: 'black' }} 
                />
                <Bar 
                  dataKey="mood" 
                  fill="hsl(253 75% 65%)" 
                  radius={[6, 6, 6, 6]} 
                  barSize={30}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-muted-foreground mt-4 text-center">💡 Geçmiş 7 günün verileri gösterilmektedir.</p>
        </motion.div>
      </div>

      <motion.div
        className="glass-card rounded-2xl p-6 group hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-1"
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

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {habits.map((h, i) => (
            <button
              key={h.label}
              onClick={() => {
                const next = [...habitState];
                next[i] = !next[i];
                setHabitState(next);
              }}
              // w-full vererek kutunun içine tam oturmasını sağladık
              className={`w-full flex flex-col items-center justify-center gap-2 p-3 rounded-xl transition-all duration-300 ${
                habitState[i]
                  ? "bg-primary/20 text-primary ring-2 ring-primary/30 scale-105 shadow-sm group hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-1"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted group hover:ring-2 hover:ring-primary/30 hover:shadow-lg hover:text-primary/100 hover:shadow-primary/30 hover:-translate-y-1"
              }`}
            >
              <h.icon className="w-5 h-5" />
              <span className="text-xs font-semibold">{h.label}</span>
            </button>
          ))}
        </div>

      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quickActions.map((a) => (
          <Button key={a.label} variant={a.variant} className="rounded-xl py-6 flex-col gap-2 h-auto bg-muted/50 text-muted-foreground hover:bg-primary/20 hover:border-primary/50 hover:text-primary-foreground transition-all group hover:border-primary/50 hover:shadow-lg hover:text-primary/100 hover:shadow-primary/20 hover:-translate-y-1" asChild>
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