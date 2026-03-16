import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { User, BarChart3, MessageSquare, Flame, Settings, LogOut, Bell, Shield, HelpCircle, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const moodHistory = [
  { day: "Pzt", mood: 3 },
  { day: "Sal", mood: 4 },
  { day: "Çar", mood: 2 },
  { day: "Per", mood: 4 },
  { day: "Cum", mood: 5 },
  { day: "Cmt", mood: 4 },
  { day: "Paz", mood: 3 },
];

const stats = [
  { icon: BarChart3, label: "Mood Kaydı", value: "45" },
  { icon: MessageSquare, label: "Paylaşım", value: "12" },
  { icon: Flame, label: "Seri Gün", value: "7" },
];

const settingsItems = [
  { icon: Settings, label: "Profili Düzenle" },
  { icon: Bell, label: "Bildirim Tercihleri" },
  { icon: Shield, label: "Gizlilik" },
  { icon: HelpCircle, label: "Yardım" },
  { icon: Info, label: "Hakkında" },
];

export default function ProfilePage() {
  const navigate = useNavigate();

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
        <h2 className="font-display font-bold text-xl text-foreground">sessiz_deniz</h2>
        <p className="text-sm text-muted-foreground">Psikoloji · 3. Sınıf</p>
      </motion.div>

      {/* Stats */}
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

      {/* Mood History */}
      <motion.div
        className="glass-card rounded-2xl p-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h3 className="font-display font-bold text-foreground mb-4">Haftalık Mood</h3>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={moodHistory}>
            <XAxis dataKey="day" axisLine={false} tickLine={false} className="text-xs" />
            <YAxis domain={[1, 5]} axisLine={false} tickLine={false} hide />
            <Tooltip />
            <Line type="monotone" dataKey="mood" stroke="hsl(253, 75%, 60%)" strokeWidth={2} dot={{ r: 4, fill: "hsl(253, 75%, 60%)" }} />
          </LineChart>
        </ResponsiveContainer>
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
          onClick={() => navigate("/")}
          className="w-full flex items-center gap-3 p-3 rounded-xl text-emergency hover:bg-emergency/10 transition-colors text-sm font-medium"
        >
          <LogOut className="w-4 h-4" />
          Çıkış Yap
        </button>
      </div>
    </div>
  );
}
