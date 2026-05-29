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

// Sınıflar için özel renkler (Detaylı Mod)
const GRADE_COLORS: Record<number, string> = {
  1: "#06b6d4", // cyan
  2: "#8b5cf6", // violet
  3: "#f59e0b", // amber
  4: "#10b981", // emerald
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
  
  // 🆕 State Güncellemeleri
  const [chartView, setChartView] = useState<"department" | "grade" | "detailed">("department");
  const [matrixData, setMatrixData] = useState<any[]>([]);
  const [isLoadingMatrix, setIsLoadingMatrix] = useState(false);
  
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

  // 🆕 Lazy fetch (Sadece "Detaylı" moduna geçince çekilir)
  useEffect(() => {
    if (chartView !== "detailed" || matrixData.length > 0) return;
    
    const fetchMatrix = async () => {
      setIsLoadingMatrix(true);
      try {
        const token = localStorage.getItem("token");
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const res = await axios.get(`${apiUrl}/api/pdr/stats/dept-grade-matrix`, config);
        setMatrixData(res.data.matrix || []);
      } catch (error) {
        console.error("Matrix verisi alınamadı:", error);
      } finally {
        setIsLoadingMatrix(false);
      }
    };
    
    fetchMatrix();
  }, [chartView, matrixData.length]);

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

  // 🆕 4. DETAYLI GRAFİK VERİSİ: Matrisi chart-friendly formata dönüştür
  const groupedChartData = (() => {
    const grouped: Record<string, any> = {};
    matrixData.forEach((row) => {
      if (!grouped[row.department]) {
        grouped[row.department] = { name: row.department };
      }
      grouped[row.department][`${row.grade}. Sınıf`] = row.avg_mood;
      grouped[row.department][`${row.grade}_count`] = row.entry_count; // tooltip icin
    });
    return Object.values(grouped);
  })();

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
              <p className="text-[10px] text-muted-foreground text-center italic">
              30 günün sonunda sıfırlanır.
            </p>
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

      {/* SATIR 2 — Demografik Analiz (Yeni Detaylı Yapı) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55 }}
        className="space-y-4 min-w-0"
      >
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="font-display font-bold text-foreground text-lg">
            Demografik Ruh Hali Analizi
          </h2>
          <div className="inline-flex items-center bg-muted p-1 rounded-xl">
            <button
              onClick={() => setChartView("department")}
              className={`px-3 sm:px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                chartView === "department"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Bölüm
            </button>
            <button
              onClick={() => setChartView("grade")}
              className={`px-3 sm:px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                chartView === "grade"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sınıf
            </button>
            <button
              onClick={() => setChartView("detailed")}
              className={`px-3 sm:px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                chartView === "detailed"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Detaylı
            </button>
          </div>
        </div>

        {/* BÖLÜM MODU */}
        {chartView === "department" && (
          <motion.div key="dep" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="glass-card rounded-2xl p-4 sm:p-6 select-none min-w-0">
            <h3 className="text-base sm:text-lg font-display font-bold mb-6 text-foreground">
              Bölüm Bazlı Ruh Hali (Ortalama)
            </h3>
            {departmentMoods.length > 0 ? (
              <div className="h-[380px] sm:h-[440px] w-full min-w-0 outline-none [&_.recharts-wrapper]:!outline-none [&_.recharts-surface]:!outline-none [&_svg]:!outline-none">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={departmentMoods} margin={{ top: 20, right: 30, bottom: 20, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#7c3aed" strokeOpacity={0.15} />
                    <XAxis dataKey="name" stroke="#64748b" tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 11 }} />
                    <YAxis domain={[0, 5]} stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} width={40} tickMargin={10} />
                    <RechartsTooltip
                      contentStyle={{ borderRadius: "12px", backgroundColor: "#ffffff", borderColor: "#e2e8f0", color: "#0f172a" }}
                      cursor={{ fill: "#7c3aed", opacity: 0.1 }}
                    />
                    <Bar dataKey="average_mood" name="Ortalama Mood" fill="#7c3aed" radius={[6, 6, 0, 0]} maxBarSize={70} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">Yeterli veri yok.</div>
            )}
          </motion.div>
        )}

        {/* SINIF MODU */}
        {chartView === "grade" && (
          <motion.div key="grade" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="glass-card rounded-2xl p-4 sm:p-6 select-none min-w-0">
            <h3 className="text-base sm:text-lg font-display font-bold mb-6 text-foreground">
              Sınıf Bazlı Ruh Hali (Ortalama)
            </h3>
            {gradeMoods.length > 0 ? (
              <div className="h-[380px] sm:h-[440px] w-full min-w-0 outline-none [&_.recharts-wrapper]:!outline-none [&_.recharts-surface]:!outline-none [&_svg]:!outline-none">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={gradeMoods}>
                    <PolarGrid stroke="#7c3aed" strokeOpacity={0.2} />
                    <PolarAngleAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 5]} tick={false} axisLine={false} />
                    <Radar name="Ortalama Mood" dataKey="average_mood" stroke="#7c3aed" strokeWidth={2} fill="#7c3aed" fillOpacity={0.4} />
                    <RechartsTooltip contentStyle={{ borderRadius: "12px", backgroundColor: "#ffffff", borderColor: "#e2e8f0", color: "#0f172a" }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">Yeterli veri yok.</div>
            )}
          </motion.div>
        )}

        {/* DETAYLI MOD (Bölüm × Sınıf Gruplu Bar Chart) */}
        {chartView === "detailed" && (
          <motion.div key="detailed" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="glass-card rounded-2xl p-4 sm:p-6 select-none min-w-0">
            <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-display font-bold text-foreground">
                  Bölüm × Sınıf Detaylı Analiz
                </h3>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Son 30 günün mood ortalaması
                </p>
              </div>
              {/* Renk legendi */}
              <div className="flex items-center gap-3 text-xs flex-wrap">
                {[1, 2, 3, 4].map((g) => (
                  <div key={g} className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: GRADE_COLORS[g] }}></span>
                    <span className="text-muted-foreground font-medium">{g}. Sınıf</span>
                  </div>
                ))}
              </div>
            </div>

            {isLoadingMatrix ? (
              <div className="h-[380px] flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : groupedChartData.length > 0 ? (
              <div className="h-[380px] sm:h-[440px] w-full min-w-0 outline-none [&_.recharts-wrapper]:!outline-none [&_.recharts-surface]:!outline-none [&_svg]:!outline-none">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={groupedChartData}
                    margin={{ top: 20, right: 30, bottom: 70, left: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#7c3aed" strokeOpacity={0.15} />
                    <XAxis
                      dataKey="name"
                      stroke="#64748b"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#64748b", fontSize: 12 }}
                      angle={0}
                      textAnchor="end"
                      interval={0}
                      height={70}
                    />
                    <YAxis domain={[0, 5]} stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} width={40} tickMargin={10} />
                    <RechartsTooltip
                      contentStyle={{ borderRadius: "12px", backgroundColor: "#ffffff", borderColor: "#e2e8f0", color: "#0f172a" }}
                      cursor={{ fill: "#7c3aed", opacity: 0.05 }}
                      formatter={(value: any, name: any, props: any) => {
                        const grade = name.split(".")[0];
                        const count = props?.payload?.[`${grade}_count`];
                        return [
                          `${value} / 5  (${count || 0} kayıt)`,
                          name,
                        ];
                      }}
                    />
                    {[1, 2, 3, 4].map((grade) => (
                      <Bar
                        key={grade}
                        dataKey={`${grade}. Sınıf`}
                        fill={GRADE_COLORS[grade]}
                        radius={[4, 4, 0, 0]}
                        maxBarSize={28}
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground text-center px-4">
                Henüz yeterli detaylı veri toplanmadı.
              </div>
            )}
            <p className="text-[10px] text-muted-foreground text-center mt-3 italic">
              Sınıf ve Bölüm bazlı (1-5) mood ortalaması
            </p>
          </motion.div>
        )}
      </motion.div>

    </div>
  );
}