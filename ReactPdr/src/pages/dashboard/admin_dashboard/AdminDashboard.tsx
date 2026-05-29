import { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { 
  Shield, Users, MessageSquare, AlertTriangle, 
  Trash2, CheckCircle, XCircle, Eye, 
  ShieldAlert, UserX, Loader2, Info, Search, BellRing, UserMinus, MessageCircle, Sparkles, FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("reports");
  const [stats, setStats] = useState<any>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [identityRequests, setIdentityRequests] = useState<any[]>([]);
  const [accessLogs, setAccessLogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  /* Modal ve Aksiyon Durumlari */
  const [revealModalOpen, setRevealModalOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<number | null>(null);
  const [revealReason, setRevealReason] = useState("");
  const [revealedStudent, setRevealedStudent] = useState<any>(null);

  const [warnModalOpen, setWarnModalOpen] = useState(false);
  const [warnReason, setWarnReason] = useState("");
  const [warnTargetId, setWarnTargetId] = useState<number | null>(null);
  const [warnTargetPostId, setWarnTargetPostId] = useState<number | null>(null);

  const [deletePdrModalOpen, setDeletePdrModalOpen] = useState(false);
  const [pdrToDelete, setPdrToDelete] = useState<any>(null);
  const [isDeletingPdr, setIsDeletingPdr] = useState(false);

  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{ type: 'approve' | 'delete', postId: number } | null>(null);

  /* PDR Yonetimi Durumlari */
  const [pdrUsers, setPdrUsers] = useState<any[]>([]);
  const [newPdrEmail, setNewPdrEmail] = useState("");
  const [newPdrPassword, setNewPdrPassword] = useState("");
  const [newPdrDept, setNewPdrDept] = useState("");
  const [isCreatingPdr, setIsCreatingPdr] = useState(false);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [statsRes, reportsRes, requestsRes, pdrRes] = await Promise.all([
        axios.get(`${apiUrl}/api/admin/stats`, config),
        axios.get(`${apiUrl}/api/admin/reports`, config),
        axios.get(`${apiUrl}/api/admin/identity-requests`, config),
        axios.get(`${apiUrl}/api/admin/pdr-users`, config)
      ]);

      setStats(statsRes.data || {});
      
      // Sikayetleri EN SON BILDIRIM (sikayet) tarihine gore en yeniden eskiye siralama
      const sortedReports = (reportsRes.data.hidden_posts || []).sort((a: any, b: any) => {
        const timeA = new Date(a.latest_report_at || a.post_created_at).getTime();
        const timeB = new Date(b.latest_report_at || b.post_created_at).getTime();
        return timeB - timeA;
      });
      setReports(sortedReports);
      
      const safeRequests = requestsRes.data.identity_requests || [];
      setIdentityRequests(safeRequests);
      
      setPdrUsers(pdrRes.data.pdr_users || []);

      try {
        const logsRes = await axios.get(`${apiUrl}/api/admin/access-logs`, config);
        setAccessLogs(logsRes.data.access_logs || []);
      } catch (logError) {
        console.warn("Log verileri cekilemedi.", logError);
        setAccessLogs([]);
      }

      const pendingCount = safeRequests.filter((req: any) => req.status === 'beklemede').length;
      if (pendingCount > 0) {
        toast({
          title: "Onay Bekleyen Talepler",
          description: `PDR uzmanlarindan gelen ${pendingCount} adet bekleyen kimlik talebi bulunuyor.`,
        });
      }
    } catch (error: any) {
      toast({ 
        title: "Erisim Hatasi", 
        description: "Temel veriler yuklenemedi. Yetkiniz olmayabilir.", 
        variant: "destructive" 
      });
    } finally {
      setIsLoading(false);
    }
  };

  /* Aksiyon Metodlari */
  const executeConfirmAction = async () => {
    if (!confirmAction) return;
    
    try {
      const token = localStorage.getItem("token");
      const { type, postId } = confirmAction;

      if (type === 'approve') {
        await axios.post(`${apiUrl}/api/admin/reports/${postId}/approve`, {}, { headers: { Authorization: `Bearer ${token}` } });
        toast({ title: "Islem Basarili", description: "Gonderi foruma geri yuklendi.", variant: "default" });
      } else {
        await axios.delete(`${apiUrl}/api/admin/reports/${postId}`, { headers: { Authorization: `Bearer ${token}` } });
        toast({ title: "Icerik Silindi", description: "Ihlal iceren gonderi veritabanindan tamamen kaldirildi.", variant: "destructive" });
      }
      
      setReports(prev => prev.filter(p => p.post_id !== postId));
      setConfirmModalOpen(false);
      setConfirmAction(null);
      fetchAllData();
    } catch (error) {
      toast({ title: "Hata", description: "Islem sirasinda bir sorun olustu.", variant: "destructive" });
    }
  };

    const handleDeletePdr = async () => {
    if (!pdrToDelete) return;
    setIsDeletingPdr(true);
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${apiUrl}/api/admin/pdr-users/${pdrToDelete.user_id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast({
        title: "PDR Hesabı Silindi",
        description: `${pdrToDelete.email} hesabı kalıcı olarak kaldırıldı.`
      });
      setPdrUsers(prev => prev.filter(p => p.user_id !== pdrToDelete.user_id));
      setDeletePdrModalOpen(false);
      setPdrToDelete(null);
      fetchAllData();
    } catch (error: any) {
      toast({
        title: "Hata",
        description: error.response?.data?.error || "Silme işlemi başarısız.",
        variant: "destructive"
      });
    } finally {
      setIsDeletingPdr(false);
    }
  };

  const handleReviewRequest = async (requestId: number, action: 'approve' | 'reject') => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(`${apiUrl}/api/admin/identity-requests/${requestId}/review`, { action }, { headers: { Authorization: `Bearer ${token}` } });
      
      toast({ 
        title: action === 'approve' ? "Talep Onaylandi" : "Talep Reddedildi", 
        description: res.data.message 
      });
      
      setIdentityRequests(prev => prev.map(req => 
        req.id === requestId ? { ...req, status: action === 'approve' ? 'onaylandi' : 'reddedildi' } : req
      ));

      if (action === 'approve') fetchAllData();
    } catch (error) {
      toast({ title: "Hata", description: "Talep degerlendirilirken hata olustu.", variant: "destructive" });
    }
  };

  const handleRevealIdentity = async () => {
    if (revealReason.length < 10) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(`${apiUrl}/api/admin/reveal/${selectedPostId}`, { reason: revealReason }, { headers: { Authorization: `Bearer ${token}` } });
      setRevealedStudent(res.data.student_info);
      
      toast({ 
        title: "Erisim Saglandi", 
        description: "Ogrenci kimligi desifre edildi ve bu kritik islem loglara kaydedildi.", 
        variant: "destructive" 
      });

      fetchAllData();
    } catch (error) {
      toast({ title: "Erisim Reddedildi", description: "Kimlik bilgilerine ulasilamadi.", variant: "destructive" });
    }
  };

  const handleWarnUser = async () => {
    if (warnReason.length < 5 || !warnTargetId) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(`${apiUrl}/api/admin/users/${warnTargetId}/warn`, { 
        reason: warnReason,
        post_id: warnTargetPostId 
      }, { headers: { Authorization: `Bearer ${token}` } });
      
      toast({ 
        title: "Kullanici Uyarildi", 
        description: res.data.message,
        variant: "default"
      });

      setWarnModalOpen(false);
      setWarnReason("");
      setWarnTargetId(null);
      setWarnTargetPostId(null);
      fetchAllData();
    } catch (error: any) {
      toast({ title: "Islem Basarisiz", description: error.response?.data?.error || "Uyari verilemedi.", variant: "destructive" });
    }
  };

  const handleCreatePdr = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreatingPdr(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(`${apiUrl}/api/admin/create-pdr`, {
        email: newPdrEmail,
        password: newPdrPassword,
        department: newPdrDept
      }, { headers: { Authorization: `Bearer ${token}` } });

      toast({ title: "Basarili", description: res.data.message });
      setNewPdrEmail("");
      setNewPdrPassword("");
      setNewPdrDept("");
      fetchAllData(); 
    } catch (error: any) {
      toast({ 
        title: "Hata", 
        description: error.response?.data?.error || "Hesap olusturulamadi.", 
        variant: "destructive" 
      });
    } finally {
      setIsCreatingPdr(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  const pendingRequestsCount = identityRequests.filter(req => req.status === 'beklemede').length;

  return (
    <div className="max-w-5xl mx-auto space-y-8 px-4 pb-20">
      
      {/* Genel Baslik */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Shield className="text-primary w-8 h-8" /> Yonetim Paneli
          </h1>
          <p className="text-muted-foreground">Platformun genel durumu ve guvenlik operasyonlari.</p>
        </div>
        <Badge variant="outline" className="px-4 py-1 text-sm font-semibold border-primary/30 bg-primary/5 text-primary">
            Sistem Yoneticisi
        </Badge>
      </div>

      {/* Istatistik Kartlari */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard title="Kayitli Kullanici" value={stats?.total_users} icon={Users} color="primary" />
        <StatCard title="Toplam Forum" value={stats?.total_posts} icon={MessageCircle} color="primary" />
        <StatCard title="Toplam Yorum" value={stats?.total_comments} icon={MessageSquare} color="primary" />
        <StatCard title="Sikayet Edilen" value={stats?.reported_posts} icon={AlertTriangle} color="emergency" />
        <StatCard title="Uyari / Ban" value={`${stats?.warned_users} / ${stats?.banned_users}`} icon={UserX} color="emergency" />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-muted/50 p-1 rounded-xl mb-6 flex-wrap h-auto">
          <TabsTrigger value="reports" className="rounded-lg gap-2 py-2 text-sm">
            <ShieldAlert className="w-4 h-4" /> Raporlar & Gizli Icerik
          </TabsTrigger>
          
          <TabsTrigger value="pdr_requests" className="rounded-lg gap-2 py-2 relative text-sm">
            <Search className="w-4 h-4" /> 
            PDR Kimlik Talepleri
            {pendingRequestsCount > 0 && (
              <span className="ml-1 bg-emergency text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse shadow-sm shadow-emergency/50">
                <BellRing className="w-3 h-3" /> {pendingRequestsCount}
              </span>
            )}
          </TabsTrigger>

          <TabsTrigger value="pdr_management" className="rounded-lg gap-2 py-2 text-sm">
            <Users className="w-4 h-4" /> PDR Yonetimi
          </TabsTrigger>
          
          <TabsTrigger value="logs" className="rounded-lg gap-2 py-2 text-sm">
            <FileText className="w-4 h-4" /> Erisim Loglari ({stats?.identity_access_logs || 0})
          </TabsTrigger>
        </TabsList>

        {/* Sikayet Raporlari Sekmesi */}
        <TabsContent value="reports" className="space-y-4 outline-none">
          {reports.length === 0 ? (
            <div className="glass-card p-12 flex flex-col items-center justify-center text-center text-muted-foreground rounded-2xl border-dashed">
              <Sparkles className="w-8 h-8 mb-3 opacity-50 text-primary" />
              <span>Incelenmesi gereken sikayet edilmis bir icerik bulunmuyor. Her sey yolunda.</span>
            </div>
          ) : (
            reports.map((report) => (
              <motion.div 
                key={report.post_id} 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6 rounded-2xl border-l-4 border-l-emergency relative group hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <Badge variant="destructive" className="mb-2 flex w-max items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> {report.total_reports} Sikayet
                    </Badge>
                    <div className="flex gap-1 mb-3">
                      {report.report_categories.map((cat: string, i: number) => (
                        <Badge key={i} variant="secondary" className="text-[10px] uppercase">{cat}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="block text-xs font-bold text-emergency">Bildiri Tarihi: {formatTime(report.latest_report_at)}</span>
                    <span className="block text-[10px] text-muted-foreground mt-1">Yayin Tarihi: {formatTime(report.post_created_at)}</span>
                  </div>
                </div>

                <p className="text-foreground mb-4 leading-relaxed font-medium">"{report.post_content}"</p>
                <p className="text-xs text-muted-foreground mb-6 italic">Gonderen Bolumu: {report.author_department}</p>

                <div className="flex flex-wrap gap-2 pt-4 border-t border-border">
                  <Button size="sm" variant="outline" className="gap-1 text-primary" onClick={() => {
                    setSelectedPostId(report.post_id);
                    setRevealReason("");
                    setRevealedStudent(null);
                    setRevealModalOpen(true);
                  }}>
                    <Eye className="w-4 h-4" /> Kimligi Gor
                  </Button>
                  
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="gap-1 text-orange-500 hover:bg-orange-50 border-orange-200 hover:border-orange-500 disabled:opacity-50" 
                    disabled={report.is_warned}
                    onClick={() => {
                      setWarnTargetId(report.author_id);
                      setWarnTargetPostId(report.post_id);
                      setWarnReason("");
                      setWarnModalOpen(true);
                    }}
                  >
                    {report.is_warned ? (
                      <><CheckCircle className="w-4 h-4" /> Uyarildi</>
                    ) : (
                      <><UserMinus className="w-4 h-4" /> Uyar</>
                    )}
                  </Button>

                  <Button size="sm" variant="outline" className="gap-1 text-green-600 hover:bg-green-50 border-green-200 hover:border-green-600" onClick={() => {
                    setConfirmAction({ type: 'approve', postId: report.post_id });
                    setConfirmModalOpen(true);
                  }}>
                    <CheckCircle className="w-4 h-4" /> Geri Yukle
                  </Button>
                  
                  <Button size="sm" variant="outline" className="gap-1 text-emergency hover:bg-red-50 border-red-200 hover:border-emergency" onClick={() => {
                    setConfirmAction({ type: 'delete', postId: report.post_id });
                    setConfirmModalOpen(true);
                  }}>
                    <Trash2 className="w-4 h-4" /> Kaldir
                  </Button>
                </div>
              </motion.div>
            ))
          )}
        </TabsContent>

        {/* PDR Kimlik Talepleri Sekmesi */}
        <TabsContent value="pdr_requests" className="space-y-4 outline-none">
          {identityRequests.length === 0 ? (
            <div className="glass-card p-12 flex flex-col items-center justify-center text-center text-muted-foreground rounded-2xl border-dashed">
              <Search className="w-8 h-8 mb-3 opacity-50 text-muted-foreground" />
              <span>Henuz PDR uzmanlarindan gelen bir kimlik talebi bulunmuyor.</span>
            </div>
          ) : (
            identityRequests.map((req) => (
              <div key={req.id} className={`glass-card p-6 rounded-2xl flex flex-col md:flex-row justify-between gap-4 transition-colors ${req.status === 'beklemede' ? 'border border-emergency/30 bg-emergency/5' : 'border border-border'}`}>
                <div className="space-y-3 w-full">
                  <div className="flex items-center justify-between">
                    <Badge variant={req.status === 'beklemede' ? 'destructive' : req.status === 'onaylandi' ? 'default' : 'secondary'} className={req.status === 'beklemede' ? 'animate-pulse flex items-center gap-1' : 'flex items-center gap-1'}>
                      {req.status === 'beklemede' && <BellRing className="w-3 h-3" />}
                      {req.status === 'onaylandi' && <CheckCircle className="w-3 h-3" />}
                      {req.status === 'reddedildi' && <XCircle className="w-3 h-3" />}
                      {req.status.toUpperCase()}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{formatTime(req.created_at)}</span>
                  </div>
                  
                  <div className="bg-background/50 p-4 rounded-xl border border-border">
                    <h4 className="font-bold text-xs text-muted-foreground uppercase mb-1 flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" /> PDR Uzmaninin Gerekcesi:
                    </h4>
                    <p className="text-sm text-foreground italic whitespace-pre-wrap">"{req.reason}"</p>
                  </div>
                  
                  <p className="text-xs font-mono text-muted-foreground bg-muted/50 p-2 rounded inline-block">
                    Talep Eden PDR ID: <b>{req.pdr_id}</b> | Kaynak Icerik ID: <b>{req.comment_id ? `Yorum #${req.comment_id}` : `Post #${req.post_id}`}</b>
                  </p>
                </div>
                
                {req.status === 'beklemede' && (
                  <div className="flex flex-row md:flex-col gap-2 justify-center shrink-0 border-t md:border-t-0 md:border-l border-border pt-4 md:pt-0 md:pl-4 mt-2 md:mt-0">
                    <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white gap-1 w-full" onClick={() => handleReviewRequest(req.id, 'approve')}>
                      <CheckCircle className="w-4 h-4" /> Onayla
                    </Button>
                    <Button size="sm" variant="outline" className="text-emergency hover:bg-emergency hover:text-white gap-1 w-full" onClick={() => handleReviewRequest(req.id, 'reject')}>
                      <XCircle className="w-4 h-4" /> Reddet
                    </Button>
                  </div>
                )}
              </div>
            ))
          )}
        </TabsContent>

        {/* PDR Yonetimi Sekmesi */}
        <TabsContent value="pdr_management" className="space-y-4 outline-none">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="glass-card p-6 rounded-2xl border border-border h-max">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" /> Yeni PDR Hesabi
              </h3>
              <form onSubmit={handleCreatePdr} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-muted-foreground">Email</label>
                  <input 
                    type="email" required
                    className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                    placeholder="ornek@arel.edu.tr"
                    value={newPdrEmail} onChange={(e) => setNewPdrEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-muted-foreground">Sifre</label>
                  <input 
                    type="password" required minLength={8}
                    className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                    placeholder="En az 8 karakter..."
                    value={newPdrPassword} onChange={(e) => setNewPdrPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-muted-foreground">Uzmanlik / Departman</label>
                  <input 
                    type="text" required
                    className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                    placeholder="Departman giriniz."
                    value={newPdrDept} onChange={(e) => setNewPdrDept(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full font-bold" disabled={isCreatingPdr}>
                  {isCreatingPdr ? <Loader2 className="w-4 h-4 animate-spin" /> : "PDR Hesabi Olustur"}
                </Button>
              </form>
            </div>

            <div className="md:col-span-2 glass-card rounded-2xl overflow-hidden border border-border">
              <div className="p-4 border-b border-border bg-muted/30">
                <h3 className="font-bold flex items-center gap-2">Mevcut PDR Uzmanlari ({pdrUsers.length})</h3>
              </div>
              <div className="overflow-x-auto custom-scrollbar p-2">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Departman</th>
                      <th className="px-4 py-3">Kayit Tarihi</th>
                      <th className="px-4 py-3">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {pdrUsers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-8 text-muted-foreground italic">
                          Sistemde henuz PDR uzmani bulunmuyor.
                        </td>
                      </tr>
                    ) : (
                      pdrUsers.map((pdr) => (
                        <tr key={pdr.user_id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3 font-mono font-bold text-primary">#{pdr.user_id}</td>
                          <td className="px-4 py-3 font-medium">{pdr.email}</td>
                          <td className="px-4 py-3"><Badge variant="secondary">{pdr.department}</Badge></td>
                          <td className="px-4 py-3 text-muted-foreground">{formatTime(pdr.created_at)}</td>

                          <td className="px-4 py-3 text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-emergency hover:bg-emergency hover:text-white border-emergency/30 gap-1 h-8"
                              onClick={() => {
                                setPdrToDelete(pdr);
                                setDeletePdrModalOpen(true);
                              }}
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Sil
                            </Button>
                          </td>

                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </TabsContent>

        {/* Erisim Loglari Sekmesi */}
        <TabsContent value="logs" className="outline-none space-y-4">
          {accessLogs.length === 0 ? (
             <div className="glass-card p-12 flex flex-col items-center justify-center text-center text-muted-foreground rounded-2xl border-dashed">
               <Info className="w-8 h-8 mb-3 opacity-50" />
               <span>Henuz kaydedilmis bir erisim logu bulunmuyor.</span>
             </div>
          ) : (
            <div className="glass-card rounded-2xl overflow-hidden border border-border">
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-sm text-left text-muted-foreground">
                  <thead className="text-xs text-foreground uppercase bg-muted/50 border-b border-border">
                    <tr>
                      <th className="px-6 py-4 font-bold">Tarih</th>
                      <th className="px-6 py-4 font-bold">Admin ID</th>
                      <th className="px-6 py-4 font-bold">Ogrenci ID</th>
                      <th className="px-6 py-4 font-bold">Icerik ID</th>
                      <th className="px-6 py-4 font-bold">Erisim Gerekcesi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {accessLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-foreground">{formatTime(log.accessed_at)}</td>
                        <td className="px-6 py-4 font-mono font-bold text-primary">#{log.admin_id}</td>
                        <td className="px-6 py-4 font-mono font-bold text-emergency">#{log.target_user_id}</td>
                        <td className="px-6 py-4 font-mono">{log.post_id ? `#${log.post_id}` : '-'}</td>
                        <td className="px-6 py-4 min-w-[300px] italic">"{log.reason}"</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Onay Modali */}
      <Dialog open={confirmModalOpen} onOpenChange={setConfirmModalOpen}>
        <DialogContent className="rounded-2xl max-w-sm">
          <DialogHeader>
            <DialogTitle className={`flex items-center gap-2 ${confirmAction?.type === 'approve' ? 'text-green-600' : 'text-emergency'}`}>
              {confirmAction?.type === 'approve' ? <CheckCircle className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
              Emin misiniz?
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <p className="text-sm text-muted-foreground">
              {confirmAction?.type === 'approve' 
                ? "Bu icerik foruma geri yuklenecek ve tekrar gorunur olacaktir." 
                : "Bu icerik kalici olarak silinecektir. Bu islem geri alinamaz!"}
            </p>
            <div className="flex gap-2 w-full pt-2">
              <Button variant="outline" className="w-1/2" onClick={() => setConfirmModalOpen(false)}>Iptal</Button>
              <Button 
                variant={confirmAction?.type === 'approve' ? 'default' : 'destructive'} 
                className={`w-1/2 ${confirmAction?.type === 'approve' ? 'bg-green-600 hover:bg-green-700 text-white' : ''}`}
                onClick={executeConfirmAction}
              >
                {confirmAction?.type === 'approve' ? 'Geri Yukle' : 'Kalici Sil'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Kimlik Ifsa Modali */}
      <Dialog open={revealModalOpen} onOpenChange={setRevealModalOpen}>
        <DialogContent className="rounded-2xl max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emergency">
              <ShieldAlert className="w-6 h-6" /> Kritik Kimlik Erisimi
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {!revealedStudent ? (
              <>
                <p className="text-sm text-muted-foreground">Bu islem sistem tarafindan <b>loglanacaktir</b>. Sadece ciddi durumlarda kullanin.</p>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase">Erisim Nedeni (Min 10 Karakter):</label>
                  <textarea
                    className="w-full rounded-xl border border-input bg-background p-3 text-sm h-28 focus:ring-2 focus:ring-emergency/50 outline-none resize-none"
                    placeholder="Orn: Ciddi ruh sagligi endisesi nedeniyle mudahale gerekiyor..."
                    value={revealReason}
                    onChange={(e) => setRevealReason(e.target.value)}
                  />
                  <p className="text-right text-[10px] text-muted-foreground">{revealReason.length}/10 karakter</p>
                </div>
                <Button 
                  variant="destructive" className="w-full font-bold h-12 rounded-xl transition-transform active:scale-95"
                  disabled={revealReason.length < 10} onClick={handleRevealIdentity}
                >
                  <Eye className="w-4 h-4 mr-2" /> Kimligi Goruntule ve Logla
                </Button>
              </>
            ) : (
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-emergency/5 border-2 border-emergency/20 p-5 rounded-2xl space-y-4 shadow-inner">
                <div className="flex flex-col items-center justify-center gap-2 border-b border-emergency/20 pb-4">
                  <ShieldAlert className="w-8 h-8 text-emergency" />
                  <h3 className="font-bold text-emergency tracking-widest">OGRENCI KIMLIK KARTI</h3>
                </div>
                
                <div className="space-y-3 text-sm bg-background p-4 rounded-xl border border-emergency/10">
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Ogrenci ID:</span> <b className="font-mono">{revealedStudent.user_id}</b></div>
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Email:</span> <b>{revealedStudent.email}</b></div>
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Bolum:</span> <b>{revealedStudent.department}</b></div>
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Sinif:</span> <b>{revealedStudent.grade}. Sinif</b></div>
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Sistemdeki Adi:</span> <b>{revealedStudent.anonymous_name}</b></div>
                </div>
                <Button variant="outline" className="w-full mt-2" onClick={() => setRevealModalOpen(false)}>Sekmeyi Kapat</Button>
              </motion.div>
            )}
          </div>
        </DialogContent>
      </Dialog>
      
      {/* PDR SILME ONAY MODALI */}
      <Dialog open={deletePdrModalOpen} onOpenChange={setDeletePdrModalOpen}>
        <DialogContent className="rounded-2xl max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emergency">
              <AlertTriangle className="w-6 h-6" />
              PDR Uzmanını Sil
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-3">
            <p className="text-sm text-muted-foreground">
              Aşağıdaki PDR uzmanı hesabını <b>kalıcı olarak</b> silmek istediğinize emin misiniz?
            </p>
            {pdrToDelete && (
              <div className="p-4 bg-muted/50 rounded-xl border border-border space-y-1">
                <p className="text-sm font-semibold">{pdrToDelete.email}</p>
                <p className="text-xs text-muted-foreground">
                  Departman: {pdrToDelete.department} · ID: #{pdrToDelete.user_id}
                </p>
              </div>
            )}
            <p className="text-xs text-emergency">
              ⚠ Hesapla birlikte PDR'nin tüm yorumları, postları ve aktiviteleri silinir.
            </p>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeletePdrModalOpen(false)} disabled={isDeletingPdr}>
              İptal
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeletePdr}
              disabled={isDeletingPdr}
              className="bg-emergency hover:bg-emergency/90"
            >
              {isDeletingPdr ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Trash2 className="w-4 h-4 mr-2" />}
              Kalıcı Sil
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Uyari Modali */}
      <Dialog open={warnModalOpen} onOpenChange={setWarnModalOpen}>
        <DialogContent className="rounded-2xl max-w-md border-orange-500/30">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-orange-500">
              <UserMinus className="w-6 h-6" /> Kullaniciyi Uyar
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">Kullaniciya kural ihlali bildirimi gonderilecek. <b>3 uyarida otomatik banlanir.</b></p>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase">Uyari Nedeni (Min 5 Karakter):</label>
              <textarea
                className="w-full rounded-xl border border-input bg-background p-3 text-sm h-28 focus:ring-2 focus:ring-orange-500/50 outline-none resize-none"
                placeholder="Orn: Kufurlu icerik kullanimi..."
                value={warnReason}
                onChange={(e) => setWarnReason(e.target.value)}
              />
            </div>
            <Button 
              className="w-full font-bold h-12 rounded-xl bg-orange-500 hover:bg-orange-600 text-white transition-transform active:scale-95"
              disabled={warnReason.length < 5} onClick={handleWarnUser}
            >
              Uyariyi Gonder ve Kaydet
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }: any) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5 rounded-2xl flex items-center gap-4 border border-border/50 bg-background/50 backdrop-blur-sm">
      <div className={`p-2.5 rounded-xl ${color === 'emergency' ? 'bg-emergency/10 text-emergency' : 'bg-primary/10 text-primary'}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{title}</p>
        <h3 className="text-xl font-bold text-foreground">{value ?? 0}</h3>
      </div>
    </motion.div>
  );
}

function formatTime(isoString: string) {
  if (!isoString) return "Az once";
  const date = new Date(isoString);
  return date.toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}