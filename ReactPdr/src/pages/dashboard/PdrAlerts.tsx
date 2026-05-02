import { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle, Clock, ShieldAlert, Loader2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Gelen uyarının tipini tanımlıyoruz
interface CrisisAlert {
  id: number;
  post_id: number;
  reason: string;
  post_content: string;
  created_at: string;
  resolved: boolean;
  author_department: string;
}

export default function PdrAlerts() {
  const [alerts, setAlerts] = useState<CrisisAlert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [resolvingId, setResolvingId] = useState<number | null>(null);
  const { toast } = useToast();

  const fetchAlerts = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      // Backend'deki kriz uyarıları endpoint'ine istek atıyoruz
      const response = await axios.get(`${apiUrl}/api/pdr/alerts`, config);
      setAlerts(response.data.alerts || []);
    } catch (error: any) {
      console.error("Uyarılar çekilemedi:", error);
      toast({
        title: "Bağlantı Hatası",
        description: "Kriz uyarıları yüklenemedi.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  // Uyarıyı "Çözüldü" olarak işaretleme fonksiyonu
  const handleResolve = async (alertId: number) => {
    setResolvingId(alertId);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      await axios.post(`${apiUrl}/api/pdr/alerts/${alertId}/resolve`, {}, config);
      
      // Başarılı olursa o uyarıyı listeden anında uçuruyoruz
      setAlerts(alerts.filter(a => a.id !== alertId));
      
      toast({
        title: "Başarılı",
        description: "Kriz durumu çözüldü olarak işaretlendi.",
        variant: "default",
      });
    } catch (error: any) {
      toast({
        title: "Hata",
        description: "İşlem gerçekleştirilemedi.",
        variant: "destructive",
      });
    } finally {
      setResolvingId(null);
    }
  };

  const formatTime = (isoString: string) => {
    if (!isoString) return "Bilinmiyor";
    const date = new Date(isoString);
    return date.toLocaleDateString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* BAŞLIK BÖLÜMÜ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emergency/10 rounded-2xl">
            <ShieldAlert className="w-8 h-8 text-emergency" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">Kriz Uyarı Merkezi</h1>
            <p className="text-muted-foreground text-sm mt-1">Acil müdahale ve inceleme gerektiren gönderiler</p>
          </div>
        </div>
        <div className="bg-muted px-4 py-2 rounded-xl border border-border">
          <span className="text-sm font-medium">Bekleyen: </span>
          <span className="text-lg font-bold text-emergency ml-1">{alerts.length}</span>
        </div>
      </div>

      {/* LİSTELEME BÖLÜMÜ */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-emergency" />
          <p className="text-muted-foreground font-medium animate-pulse">Uyarılar taranıyor...</p>
        </div>
      ) : alerts.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} 
          animate={{ opacity: 1, scale: 1 }} 
          className="flex flex-col items-center justify-center py-20 text-center glass-card rounded-3xl border-primary/20"
        >
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-2xl font-display font-bold text-foreground mb-2">Harika Haber!</h3>
          <p className="text-muted-foreground max-w-md">Şu an inceleme bekleyen hiçbir acil kriz veya şikayet bulunmuyor. Kampüs güvende.</p>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert, index) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass-card rounded-2xl p-5 border-l-4 border-l-emergency hover:shadow-lg hover:shadow-emergency/10 transition-all flex flex-col sm:flex-row gap-6 relative overflow-hidden"
            >
              {/* Kırmızı Hafif Parlama Efekti */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-emergency/5 rounded-full blur-2xl -z-10 pointer-events-none"></div>

              {/* Sol İçerik (Kriz Nedeni ve İçerik) */}
              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="destructive" className="bg-emergency hover:bg-emergency px-3 py-1 text-xs">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    {alert.reason}
                  </Badge>
                  <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded-md">
                    Bölüm: {alert.author_department}
                  </span>
                  <div className="flex items-center text-xs text-muted-foreground ml-auto sm:ml-0">
                    <Clock className="w-3 h-3 mr-1" />
                    {formatTime(alert.created_at)}
                  </div>
                </div>
                
                <div className="bg-background/50 border border-border rounded-xl p-4 text-sm text-foreground/90 leading-relaxed relative">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-emergency/30 rounded-l-xl"></div>
                  "{alert.post_content}"
                </div>
              </div>

              {/* Sağ Aksiyon Butonları */}
              <div className="flex sm:flex-col justify-end gap-2 shrink-0">
                <Button 
                  onClick={() => handleResolve(alert.id)}
                  disabled={resolvingId === alert.id}
                  className="bg-primary text-white hover:bg-primary/90 w-full sm:w-auto"
                >
                  {resolvingId === alert.id ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                  Çözüldü İşaretle
                </Button>
                
                {/* Orijinal postu görmek isterse foruma yönlendir (Opsiyonel) */}
                <Button variant="outline" className="w-full sm:w-auto border-border hover:bg-muted" asChild>
                  <Link to={`/dashboard/forum?post=${alert.post_id}`}>
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Gönderiye Git
                  </Link>
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}