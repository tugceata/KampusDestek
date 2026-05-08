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
  BarChart, 
  Bar,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  Legend,
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis
} from "recharts";
import { useToast } from "@/hooks/use-toast";

// API URL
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
  1: "#ef4444", 
  2: "#f97316", 
  3: "#eab308", 
  4: "#84cc16", 
  5: "#22c55e"  
};

// Backend'den gelen alt tireli kategori isimlerini Türkçe ve şık bir görünüme çevirir
const categoryLabels: Record<string, string> = {
  "sinav_stresi": "Sınav Stresi",
  "kariyer_kaygisi": "Kariyer Kaygısı",
  "uyum": "Uyum Sorunu",
  "motivasyon": "Motivasyon",
  "iliskiler": "İlişkiler",
  "akademik_destek": "Akademik Destek",
  "duyuru": "Duyurular"
};

export default function PdrDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  // Bugünün tarihini formatlıyoruz
  const todayStr = new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "short" });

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
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 w-full">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">Veriler analiz ediliyor...</p>
      </div>
    );
  }

  if (!stats) return null;

  // 1. GRAFİK VERİSİ: Mood Dağılımı
  const moodData = stats.mood_distribution_percent || {};
  const moodChartData = Object.entries(moodData).map(([key, value]) => ({
    name: `${moodLabels[Number(key)] || "Bilinmeyen"} (%${value})`,
    value: Number(value),
    color: moodColors[Number(key)] || "#8884d8"
  })).filter(item => item.value > 0);

  // 2. GRAFİK VERİSİ: Haftalık Trend 
  const trendData = stats.weekly_post_trend || {};
  const trendChartData = Object.entries(trendData)
    .map(([dateString, count]) => ({
      rawDate: new Date(dateString),
      count: Number(count)
    }))
    .sort((a, b) => a.rawDate.getTime() - b.rawDate.getTime())
    .map(item => ({
      date: item.rawDate.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }),
      count: item.count
    }));

  const maxPostCount = trendChartData.length > 0 ? Math.max(...trendChartData.map(d => d.count)) : 0;
  const yAxisMax = maxPostCount < 20 ? 20 : maxPostCount + 5;

  // 3. BAR VE RADAR GRAFİK VERİLERİ (Bölüm ve Sınıf)
  const departmentMoods = stats.department_moods || [];
  const gradeMoods = stats.grade_moods || [];

  const rawCategory = stats.top_forum_category;
  const displayCategory = rawCategory ? (categoryLabels[rawCategory] || rawCategory) : "Henüz veri yok";

  // --- Özel Çizim Fonksiyonları ---
  const renderCustomAxisTick = ({ x, y, payload }: any) => {
    const isToday = payload.value === todayStr;
    return (
      <text 
        x={x} 
        y={y + 15} 
        textAnchor="middle" 
        fill={isToday ? "#7c3aed" : "#64748b"} 
        fontWeight={isToday ? "bold" : "normal"} 
        fontSize={isToday ? 14 : 12} 
        style={{ userSelect: "none" }}
      >
        {payload.value}
      </text>
    );
  };

  const renderCustomDot = (props: any) => {
    const { cx, cy, payload } = props;
    const isToday = payload.date === todayStr;
    return (
      <circle
        key={`dot-${payload.date}`}
        cx={cx}
        cy={cy}
        r={isToday ? 6 : 4} 
        fill="#7c3aed" 
        stroke="none"
      />
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 px-4 md:px-8 pb-12 outline-none min-w-0 relative">
      
      {/* BAŞLIK */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold text-foreground">Genel İstatistikler</h1>
        <p className="text-muted-foreground mt-1 text-sm">Öğrencilerin genel psikolojik durumu ve platform aktivitesi</p>
      </motion.div>

      {/* KPI KARTLARI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-5 border-l-4 border-l-emergency relative overflow-hidden group hover:border-l-emergency/80 transition-colors flex flex-col justify-center min-h-[110px]">
          <div className="absolute -right-4 -top-4 bg-emergency/10 w-24 h-24 rounded-full blur-xl group-hover:bg-emergency/20 transition-all"></div>
          <div className="flex justify-between items-center relative z-10 w-full">
            <div className="flex-1 min-w-0 pr-2">
              <p className="text-xs font-bold text-emergency mb-1 truncate">7+ Gün Olumsuz</p>
              <h3 className="text-3xl font-bold text-foreground">{stats.active_crisis_alerts || 0}</h3>
            </div>
            <div className="p-3 bg-emergency/10 rounded-xl shadow-sm shrink-0">
              <AlertTriangle className="w-6 h-6 text-emergency" />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card rounded-2xl p-5 hover:border-primary/50 transition-colors flex flex-col justify-center min-h-[110px]">
          <div className="flex justify-between items-center w-full">
            <div className="flex-1 min-w-0 pr-2">
              <p className="text-xs font-medium text-muted-foreground mb-1 truncate">Kayıtlı Öğrenci</p>
              <h3 className="text-3xl font-bold text-foreground">{stats.total_students || 0}</h3>
            </div>
            <div className="p-3 bg-primary/10 rounded-xl shrink-0">
              <Users className="w-6 h-6 text-primary" />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card rounded-2xl p-5 hover:border-primary/50 transition-colors flex flex-col justify-center min-h-[110px]">
          <div className="flex justify-between items-center w-full">
            <div className="flex-1 min-w-0 pr-2">
              <p className="text-xs font-medium text-muted-foreground mb-1 truncate">Aktif (7 Gün)</p>
              <h3 className="text-3xl font-bold text-foreground">{stats.active_users_last_7_days || 0}</h3>
            </div>
            <div className="p-3 bg-primary/10 rounded-xl shrink-0">
              <Activity className="w-6 h-6 text-primary" />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card rounded-2xl p-5 hover:border-primary/50 transition-colors flex flex-col justify-center min-h-[110px]">
          <div className="flex justify-between items-center w-full">
            <div className="flex-1 min-w-0 pr-2">
              <p className="text-xs font-medium text-muted-foreground mb-1 truncate">En Popüler Kategori</p>
              {/* SİHİRLİ KOD BURASI: line-clamp-2 ile sığmayan metin alt satıra geçer, asla 3 nokta ile erken kesilmez */}
              <h3 className="text-lg font-bold text-foreground line-clamp-2 mt-1 leading-tight" title={displayCategory}>
                {displayCategory}
              </h3>
            </div>
            <div className="p-3 bg-primary/10 rounded-xl shrink-0">
              <MessageSquare className="w-6 h-6 text-primary" />
            </div>
          </div>
        </motion.div>
        
      </div>

      {/* GRAFİKLER BÖLÜMÜ - SATIR 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0">
        
        {/* Sol Grafik: Pasta Grafik */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }} className="glass-card rounded-2xl p-4 sm:p-6 select-none min-w-0">
          <h3 className="text-base sm:text-lg font-display font-bold mb-6 text-foreground">Genel Ruh Hali Dağılımı (%)</h3>
          {moodChartData.length > 0 ? (
            <div className="h-[280px] sm:h-[320px] w-full min-w-0 outline-none [&_.recharts-wrapper]:!outline-none [&_.recharts-surface]:!outline-none [&_svg]:!outline-none">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart style={{ userSelect: 'none' }}>
                  <Pie
                    data={moodChartData}
                    cx="50%"
                    cy="45%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={0} 
                    dataKey="value"
                    stroke="none"
                    startAngle={90} 
                    endAngle={-270} 
                  >
                    {moodChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle" 
                    wrapperStyle={{ fontSize: '12px', userSelect: 'none' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">Yeterli veri bulunamadı.</div>
          )}
        </motion.div>

        {/* Sağ Grafik: Çizgi Grafik */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }} className="glass-card rounded-2xl p-4 sm:p-6 select-none min-w-0">
          <h3 className="text-base sm:text-lg font-display font-bold mb-6 text-foreground">Haftalık Forum Gönderi Trendi</h3>
          {trendChartData.length > 0 ? (
            <div className="h-[280px] sm:h-[320px] w-full min-w-0 outline-none [&_.recharts-wrapper]:!outline-none [&_.recharts-surface]:!outline-none [&_svg]:!outline-none">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendChartData} margin={{ top: 20, right: 10, bottom: 20, left: -20 }} style={{ userSelect: 'none' }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#7c3aed" strokeOpacity={0.15} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#64748b" 
                    tickLine={false} 
                    axisLine={false} 
                    tick={renderCustomAxisTick} 
                  />
                  <YAxis 
                    domain={[0, yAxisMax]} 
                    stroke="#64748b" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                    allowDecimals={false} 
                    width={50} 
                    tickMargin={10} 
                  />
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '12px', backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a' }}
                    cursor={{ stroke: '#7c3aed', strokeOpacity: 0.3, strokeWidth: 2, strokeDasharray: '5 5' }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    name="Gönderi Sayısı" 
                    stroke="#7c3aed" 
                    strokeWidth={3}
                    dot={renderCustomDot} 
                    activeDot={{ r: 8, strokeWidth: 0, fill: "#7c3aed" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">Yeterli veri bulunamadı.</div>
          )}
        </motion.div>
      </div>

      {/* İKİ FARKLI GRAFİK TÜRÜ - SATIR 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0">
        
        {/* Sol Grafik: Bölümlere Göre Ruh Hali (BAR CHART) */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6 }} className="glass-card rounded-2xl p-4 sm:p-6 select-none min-w-0">
          <h3 className="text-base sm:text-lg font-display font-bold mb-6 text-foreground">Bölüm Bazlı Ruh Hali (Ortalama)</h3>
          {departmentMoods.length > 0 ? (
            <div className="h-[280px] sm:h-[320px] w-full min-w-0 outline-none [&_.recharts-wrapper]:!outline-none [&_.recharts-surface]:!outline-none [&_svg]:!outline-none">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentMoods} margin={{ top: 20, right: 30, bottom: 20, left: 0 }} style={{ userSelect: 'none' }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#7c3aed" strokeOpacity={0.15} />
                  <XAxis dataKey="name" stroke="#64748b" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                  <YAxis domain={[0, 5]} stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} width={40} tickMargin={10} />
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '12px', backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a' }}
                    cursor={{ fill: '#7c3aed', opacity: 0.1 }} 
                  />
                  <Bar dataKey="average_mood" name="Ortalama Mood" fill="#7c3aed" radius={[6, 6, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground text-center px-4">
              Henüz bölümlerden yeterli ruh hali verisi toplanmadı.
            </div>
          )}
        </motion.div>

        {/* Sağ Grafik: Sınıflara Göre Ruh Hali (RADAR CHART) */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.7 }} className="glass-card rounded-2xl p-4 sm:p-6 select-none min-w-0">
          <h3 className="text-base sm:text-lg font-display font-bold mb-6 text-foreground">Sınıf Bazlı Ruh Hali (Ortalama)</h3>
          {gradeMoods.length > 0 ? (
            <div className="h-[280px] sm:h-[320px] w-full min-w-0 outline-none [&_.recharts-wrapper]:!outline-none [&_.recharts-surface]:!outline-none [&_svg]:!outline-none">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="65%" data={gradeMoods} style={{ userSelect: 'none' }}>
                  <PolarGrid stroke="#7c3aed" strokeOpacity={0.2} />
                  <PolarAngleAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 5]} tick={false} axisLine={false} />
                  <Radar 
                    name="Ortalama Mood" 
                    dataKey="average_mood" 
                    stroke="#7c3aed" 
                    strokeWidth={2} 
                    fill="#7c3aed" 
                    fillOpacity={0.4} 
                  />
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '12px', backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a' }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground text-center px-4">
              Henüz sınıflardan yeterli ruh hali verisi toplanmadı.
            </div>
          )}
        </motion.div>

      </div>
    </div>
  );
}