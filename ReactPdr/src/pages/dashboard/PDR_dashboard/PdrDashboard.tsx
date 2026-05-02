import { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { 
  Users, 
  Activity, 
  AlertTriangle, 
  MessageSquare, 
  Loader2 
} from "lucide-react";
import { 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer 
} from "recharts";
import { useToast } from "@/hooks/use-toast";

// API URL'imiz
const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Mood (Ruh Hali) değerlerini Türkçe ve renklere çeviren yardımcılar
const moodLabels: Record<number, string> = {
  1: "Çok Kötü",
  2: "Kötü",
  3: "Normal",
  4: "İyi",
  5: "Çok İyi"
};

const moodColors: Record<number, string> = {
  1: "#ef4444", // Kırmızı (Emergency)
  2: "#f97316", // Turuncu
  3: "#eab308", // Sarı
  4: "#84cc16", // Açık Yeşil
  5: "#22c55e"  // Yeşil (Primary)
};

export default function PdrDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const config = { headers: { Authorization: `Bearer ${token}` } };
        
        const response = await axios.get(`${apiUrl}/api/pdr/stats`, config);
        setStats(response.data);
      } catch (error: any) {
        console.error("İstatistikler çekilemedi:", error);
        toast({
          title: "Veri Hatası",
          description: "İstatistikler yüklenirken bir sorun oluştu.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [toast]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">Veriler analiz ediliyor...</p>
      </div>
    );
  }

  if (!stats) return null;

  // 1. GRAFİK VERİSİ HAZIRLIĞI: Mood Dağılımı (Pie Chart İçin)
  const moodChartData = Object.entries(stats.mood_distribution_percent).map(([key, value]) => ({
    name: moodLabels[Number(key)],
    value: Number(value),
    color: moodColors[Number(key)]
  })).filter(item => item.value > 0); // Sadece verisi olanları göster

  // 2. GRAFİK VERİSİ HAZIRLIĞI: Haftalık Trend (Line Chart İçin)
  // Backend'den gelen objeyi diziye çevirip tarihe göre sıralıyoruz
  const trendChartData = Object.entries(stats.weekly_post_trend)
    .map(([date, count]) => ({
      date: new Date(date).toLocaleDateString("tr-TR", { day: "numeric", month: "short" }),
      count: Number(count)
    }))
    .reverse(); // Tarihleri eskiden yeniye doğru sıralamak için

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* BAŞLIK */}
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">Genel İstatistikler</h1>
        <p className="text-muted-foreground mt-1">Öğrencilerin genel psikolojik durumu ve platform aktivitesi (Anonim Veri)</p>
      </div>

      {/* KPI KARTLARI (ÖZET) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Kriz Uyarısı Kartı - Dikkat Çekici (Kırmızı) */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6 border-l-4 border-l-emergency relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 bg-emergency/10 w-24 h-24 rounded-full blur-xl group-hover:bg-emergency/20 transition-all"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Aktif Kriz Uyarıları</p>
              <h3 className="text-3xl font-bold text-emergency">{stats.active_crisis_alerts}</h3>
            </div>
            <div className="p-3 bg-emergency/10 rounded-xl">
              <AlertTriangle className="w-6 h-6 text-emergency" />
            </div>
          </div>
        </motion.div>

        {/* Diğer Kartlar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card rounded-2xl p-6 hover:border-primary/50 transition-colors">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Toplam Öğrenci</p>
              <h3 className="text-3xl font-bold text-foreground">{stats.total_students}</h3>
            </div>
            <div className="p-3 bg-primary/10 rounded-xl">
              <Users className="w-6 h-6 text-primary" />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card rounded-2xl p-6 hover:border-primary/50 transition-colors">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Aktif Kullanıcı (7 Gün)</p>
              <h3 className="text-3xl font-bold text-foreground">{stats.active_users_last_7_days}</h3>
            </div>
            <div className="p-3 bg-primary/10 rounded-xl">
              <Activity className="w-6 h-6 text-primary" />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card rounded-2xl p-6 hover:border-primary/50 transition-colors">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Trend Kategori</p>
              <h3 className="text-lg font-bold text-foreground mt-2 truncate w-32" title={stats.top_forum_category}>
                {stats.top_forum_category}
              </h3>
            </div>
            <div className="p-3 bg-primary/10 rounded-xl">
              <MessageSquare className="w-6 h-6 text-primary" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* GRAFİKLER BÖLÜMÜ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Sol Grafik: Pasta Grafik (Mood Dağılımı) */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }} className="glass-card rounded-2xl p-6">
          <h3 className="text-lg font-display font-bold mb-6">Genel Ruh Hali Dağılımı (%)</h3>
          {moodChartData.length > 0 ? (
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={moodChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {moodChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    formatter={(value: any) => [`%${value}`, 'Oran']}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">Yeterli veri yok</div>
          )}
        </motion.div>

        {/* Sağ Grafik: Çizgi Grafik (Forum Aktivitesi) */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }} className="glass-card rounded-2xl p-6">
          <h3 className="text-lg font-display font-bold mb-6">Haftalık Forum Aktivitesi</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendChartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '12px', backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="count" 
                  name="Gönderi Sayısı" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

      </div>
    </div>
  );
}