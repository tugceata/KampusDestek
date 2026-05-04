import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { User, BarChart3, MessageSquare, Flame, Settings, LogOut, Shield, HelpCircle, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import axios from "axios";

const moodEmojis = [
  { emoji: "😢", label: "Çok Kötü", value: 1 },
  { emoji: "😔", label: "Kötü", value: 2 },
  { emoji: "😐", label: "Normal", value: 3 },
  { emoji: "😊", label: "İyi", value: 4 },
  { emoji: "🤩", label: "Harika", value: 5 },
];

const stats = [
  { icon: BarChart3, label: "Mood Kaydı", value: "45" },
  { icon: MessageSquare, label: "Paylaşım", value: "12" },
  { icon: Flame, label: "Seri Gün", value: "7" },
];

const settingsItems = [
  { icon: Settings, label: "Profili Düzenle" },
  { icon: Shield, label: "Gizlilik" },
  { icon: HelpCircle, label: "Yardım" },
  { icon: Info, label: "Hakkında" },
];

const extractDate = (dateVal: any) => {
  if (!dateVal) return "";
  return String(dateVal).split("T")[0].split(" ")[0];
};

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ProfilePage() {
  const navigate = useNavigate();
  const [weeklyData, setWeeklyData] = useState<any[]>([]);

  // BACKEND'DEN GERÇEK VERİLERİ ÇEKİYORUZ
  useEffect(() => {
    const fetchMoodData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const config = { headers: { Authorization: `Bearer ${token}` } };
        const response = await axios.get(`${apiUrl}/api/mood/weekly`, config);
        
        setWeeklyData(response.data.entries);
      } catch (error) {
        console.error("Profil verileri çekilirken hata:", error);
      }
    };

    fetchMoodData();
  }, []);

  // PAZARTESİ'DEN BAŞLAYAN SABİT GÜNLER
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

  {/* Mock Kullanıcı adı */}
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <motion.div
        className="glass-card rounded-2xl p-6 text-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <User className="w-10 h-10 text-primary" />
        </div>
        <h2 className="font-display font-bold text-xl text-foreground">Kullanıcı3415</h2>
        <p className="text-sm text-muted-foreground">Psikoloji · 3. Sınıf</p>
      </motion.div>

      {/* Stats (Şimdilik Sahte Veriler) */}
      <div className="grid grid-cols-3 gap-3">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            className="glass-card rounded-2xl p-4 text-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <s.icon className="w-5 h-5 text-primary mx-auto mb-1" />
            <p className="font-bold text-foreground text-lg">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* GERÇEK VERİLERLE ÇALIŞAN BAR GRAFİĞİ */}
      <motion.div
        className="glass-card rounded-2xl p-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h3 className="font-display font-bold text-foreground mb-4">Haftalık Mood</h3>
        <div className="flex-1 min-h-[200px] outline-none [&_.recharts-wrapper]:!outline-none [&_.recharts-surface]:!outline-none [&_svg]:!outline-none">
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
      </motion.div>
        
      {/* Settings */}
      <div className="glass-card rounded-2xl p-4 space-y-1">
        {settingsItems.map((s) => (
          <button
            key={s.label}
            className="w-full flex items-center gap-3 p-3 rounded-xl text-foreground hover:bg-muted transition-colors text-sm font-medium"
          >
            <s.icon className="w-4 h-4 text-muted-foreground" />
            {s.label}
          </button>
        ))}
        <button
          onClick={() => {
            localStorage.removeItem("token");
            navigate("/");
          }}
          className="w-full flex items-center gap-3 p-3 rounded-xl text-emergency hover:bg-emergency/10 transition-colors text-sm font-medium"
        >
          <LogOut className="w-4 h-4" />
          Çıkış Yap
        </button>
      </div>
    </div>
  );
}