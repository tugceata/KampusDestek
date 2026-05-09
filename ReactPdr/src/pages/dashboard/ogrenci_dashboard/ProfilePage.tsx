import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { 
  User, BarChart3, MessageSquare, Flame, Settings, 
  LogOut, Shield, HelpCircle, Info, Loader2, Calendar, ArrowUp 
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import axios from "axios";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

/* --- Sabit Veriler ve Formatlayıcılar --- */
const moodEmojis = [
  { emoji: "😢", label: "Çok Kötü", value: 1 },
  { emoji: "😔", label: "Kötü", value: 2 },
  { emoji: "😐", label: "Normal", value: 3 },
  { emoji: "😊", label: "İyi", value: 4 },
  { emoji: "🤩", label: "Harika", value: 5 },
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

const formatDate = (isoString: string) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  return date.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
};

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ProfilePage() {
  const navigate = useNavigate();
  
  /* --- State Yonetimi --- */
  const [profileData, setProfileData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPostsModalOpen, setIsPostsModalOpen] = useState(false);
  const [isCommentsModalOpen, setIsCommentsModalOpen] = useState(false);

  /* --- Profil Verilerinin Cekilmesi --- */
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const config = { headers: { Authorization: `Bearer ${token}` } };
        const response = await axios.get(`${apiUrl}/api/auth/profile-summary`, config);
        
        setProfileData(response.data);
      } catch (error) {
        console.error("Profil verileri çekilirken hata:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  /* --- Grafik Icin Veri Formatlanmasi --- */
  const generateChartData = (weeklyData: any[]) => {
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

  /* --- Ozet Kartlarina Tiklanma Islemi --- */
  const handleStatClick = (label: string) => {
    if (label === "Forum Postu" && profileData.stats.total_posts > 0) {
      setIsPostsModalOpen(true);
    }
    if (label === "Forum Yorumu" && profileData.stats.total_comments > 0) {
      setIsCommentsModalOpen(true);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!profileData) return null;

  const weeklyChartData = generateChartData(profileData.weekly_moods);

  const dynamicStats = [
    { icon: Flame, label: "Seri Gün", value: profileData.stats.mood_streak, clickable: false },
    { icon: BarChart3, label: "Mood Kaydı", value: profileData.stats.total_moods, clickable: false },
    { icon: MessageSquare, label: "Forum Postu", value: profileData.stats.total_posts, clickable: true },
    { icon: MessageSquare, label: "Forum Yorumu", value: profileData.stats.total_comments, clickable: true },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20">
      
      {/* Kullanici Profil Bilgileri */}
      <motion.div
        className="glass-card rounded-2xl p-6 text-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <User className="w-10 h-10 text-primary" />
        </div>
        <h2 className="font-display font-bold text-xl text-foreground">
          {profileData.user_info.anonymous_name}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          {profileData.user_info.department} · {profileData.user_info.grade}. Sınıf
        </p>
      </motion.div>

      {/* Profil Istatistik Kartlari */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {dynamicStats.map((s, i) => (
          <motion.div
            key={s.label}
            onClick={() => handleStatClick(s.label)}
            className={`glass-card rounded-2xl p-4 text-center border border-border transition-all ${
              s.clickable && s.value > 0 ? "cursor-pointer hover:bg-primary/5 hover:border-primary/50 hover:-translate-y-0.5 shadow-sm" : ""
            }`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <s.icon className={`w-5 h-5 mx-auto mb-2 ${s.label === "Seri Gün" && s.value > 0 ? 'text-orange-500' : 'text-primary'}`} />
            <p className="font-bold text-foreground text-xl">{s.value}</p>
            <p className="text-[10px] uppercase font-bold text-muted-foreground mt-1 tracking-wider">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Haftalik Mood Grafigi */}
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
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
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
        
      {/* Ayarlar ve Islemler */}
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

      {/* --- KULLANICI FORUM GONDERILERI MODALI --- */}
      <Dialog open={isPostsModalOpen} onOpenChange={setIsPostsModalOpen}>
        <DialogContent className="rounded-3xl max-w-lg max-h-[85vh] flex flex-col p-6 overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-display">
              <MessageSquare className="w-5 h-5 text-primary" /> Forum Gönderilerim
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar mt-4">
            {profileData.posts && profileData.posts.map((post: any) => (
              <div key={post.id} className="p-4 rounded-2xl border border-border bg-muted/30">
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="secondary" className="uppercase text-[10px] tracking-wider">{post.category.replace("_", " ")}</Badge>
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
                    <Calendar className="w-3 h-3" /> {formatDate(post.created_at)}
                  </span>
                </div>
                <p className="text-sm text-foreground/90 font-medium leading-relaxed mb-3">"{post.content}"</p>
                <div className="flex items-center gap-4 text-xs font-bold text-muted-foreground border-t border-border pt-3">
                  <span className="flex items-center gap-1.5"><ArrowUp className="w-4 h-4 text-primary" /> {post.upvote_count}</span>
                  <span className="flex items-center gap-1.5"><MessageSquare className="w-3.5 h-3.5" /> {post.comment_count}</span>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* --- KULLANICI FORUM YORUMLARI MODALI --- */}
      <Dialog open={isCommentsModalOpen} onOpenChange={setIsCommentsModalOpen}>
        <DialogContent className="rounded-3xl max-w-lg max-h-[85vh] flex flex-col p-6 overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-display">
              <MessageSquare className="w-5 h-5 text-primary" /> Forum Yorumlarım
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar mt-4">
            {profileData.comments && profileData.comments.map((comment: any) => (
              <div key={comment.id} className="p-4 rounded-2xl border border-border bg-muted/30">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] text-primary font-bold uppercase tracking-wider bg-primary/10 px-2 py-1 rounded">Post #{comment.post_id}'e Yanıt</span>
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
                    <Calendar className="w-3 h-3" /> {formatDate(comment.created_at)}
                  </span>
                </div>
                <p className="text-sm text-foreground/90 italic leading-relaxed">"{comment.content}"</p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}