import { useState, useEffect, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BarChart3, MessageSquare, Flame, Settings, LogOut, Shield,
  HelpCircle, Info, Loader2, Calendar, ArrowUp, Pencil, Award,
  Sparkles, Check, Trophy, Package, Settings2
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import axios from "axios";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

import Avatar from "@/components/Avatar";
import BadgeChip from "@/components/BadgeChip";
import { AVATAR_CONFIG, AVATAR_CATEGORIES, getAvatarConfig } from "@/config/avatars";


import { Eye, EyeOff } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


/* --- Sabit Veriler --- */
const moodEmojis = [
  { emoji: "😢", label: "Çok Kötü", value: 1 },
  { emoji: "😔", label: "Kötü", value: 2 },
  { emoji: "😐", label: "Normal", value: 3 },
  { emoji: "😊", label: "İyi", value: 4 },
  { emoji: "🤩", label: "Harika", value: 5 },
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
  const { toast } = useToast();

  /* --- State --- */
  const [profileData, setProfileData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPostsModalOpen, setIsPostsModalOpen] = useState(false);
  const [isCommentsModalOpen, setIsCommentsModalOpen] = useState(false);

  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [tempVisibleBadges, setTempVisibleBadges] = useState<string[]>([]);
  const [isSavingInventory, setIsSavingInventory] = useState(false);

  // Avatar secim modali
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [selectedAvatarInModal, setSelectedAvatarInModal] = useState<string>("default-student");
  const [avatarCategoryFilter, setAvatarCategoryFilter] = useState<string>(AVATAR_CATEGORIES[0]);
  const [isSavingAvatar, setIsSavingAvatar] = useState(false);

  // Profili Düzenle
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState<string>("");
  const [isSavingGrade, setIsSavingGrade] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  // Hesap silme
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);
  const [deleteHoldProgress, setDeleteHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const holdIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [showDeleteSection, setShowDeleteSection] = useState(false);
  const [showDeletePass, setShowDeletePass] = useState(false);

  // Gizlilik, Hakkında, Yardım
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  /* --- Profil Verilerini Cek --- */
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const config = { headers: { Authorization: `Bearer ${token}` } };
        const response = await axios.get(`${apiUrl}/api/auth/profile-summary`, config);

        setProfileData(response.data);
        setSelectedAvatarInModal(response.data.user_info?.avatar_id || "default-student");
      } catch (error) {
        console.error("Profil verileri çekilirken hata:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  /* --- Grafik Verisi --- */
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

    const handleHoldStart = () => {
    if (!deletePassword || !deleteConfirmed || isDeletingAccount) return;
    setIsHolding(true);
    setDeleteHoldProgress(0);

    let progress = 0;
    holdIntervalRef.current = setInterval(() => {
      progress += 2;
      setDeleteHoldProgress(progress);
      if (progress >= 100) {
        clearInterval(holdIntervalRef.current!);
        setIsHolding(false);
        setDeleteHoldProgress(0);
        handleDeleteAccount();
      }
    }, 100); // 100ms * 50 adım = 5 saniye
  };

  const handleHoldEnd = () => {
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
    }
    setIsHolding(false);
    setDeleteHoldProgress(0);
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      toast({ description: "Şifrenizi girin.", variant: "destructive" });
      return;
    }
    setIsDeletingAccount(true);
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${apiUrl}/api/user/profile/delete-account`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { password: deletePassword }
      });
      toast({ title: "Hesap Silindi", description: "Hesabınız kalıcı olarak silindi." });
      localStorage.clear();
      navigate("/");
    } catch (error: any) {
      toast({
        description: error.response?.data?.error || "Hesap silinemedi.",
        variant: "destructive"
      });
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const handleGradeUpdate = async () => {
  if (!selectedGrade) return;
  setIsSavingGrade(true);
  try {
    const token = localStorage.getItem("token");
    const config = { headers: { Authorization: `Bearer ${token}` } };
    await axios.put(`${apiUrl}/api/user/profile/update-grade`, { grade: selectedGrade }, config);
    setProfileData((prev: any) => ({
      ...prev,
      user_info: { ...prev.user_info, grade: parseInt(selectedGrade) }
    }));
    toast({ description: "Sınıf bilgisi güncellendi!" });
  } catch (error: any) {
    toast({ description: error.response?.data?.error || "Güncellenemedi.", variant: "destructive" });
  } finally {
    setIsSavingGrade(false);
  }
};

    const handlePasswordChange = async () => {
      if (!currentPassword || !newPassword || !confirmPassword) {
        toast({ description: "Tüm alanları doldurun.", variant: "destructive" });
        return;
      }
      if (newPassword !== confirmPassword) {
        toast({ description: "Yeni şifreler eşleşmiyor.", variant: "destructive" });
        return;
      }
      if (newPassword.length < 8) {
        toast({ description: "Yeni şifre en az 8 karakter olmalıdır.", variant: "destructive" });
        return;
      }
      setIsSavingPassword(true);
      try {
        const token = localStorage.getItem("token");
        const config = { headers: { Authorization: `Bearer ${token}` } };
        await axios.put(`${apiUrl}/api/user/profile/change-password`, {
          current_password: currentPassword,
          new_password: newPassword
        }, config);
        toast({ description: "Şifreniz güncellendi!" });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } catch (error: any) {
        toast({ description: error.response?.data?.error || "Şifre değiştirilemedi.", variant: "destructive" });
      } finally {
        setIsSavingPassword(false);
      }
    };

  /* --- Stat Kart Tikla --- */
  const handleStatClick = (label: string) => {
    if (label === "Forum Postu" && profileData.stats.total_posts > 0) {
      setIsPostsModalOpen(true);
    }
    if (label === "Forum Yorumu" && profileData.stats.total_comments > 0) {
      setIsCommentsModalOpen(true);
    }
  };

  /* --- Avatar Modalini Ac --- */
  const openAvatarModal = () => {
    const currentAvatar = profileData?.user_info?.avatar_id || "default-student";
    setSelectedAvatarInModal(currentAvatar);

    const currentConfig = getAvatarConfig(currentAvatar);
    setAvatarCategoryFilter(currentConfig.category);

    setIsAvatarModalOpen(true);
  };

  /* --- Avatar Kaydet --- */
  const handleSaveAvatar = async () => {
    if (!selectedAvatarInModal) return;
    setIsSavingAvatar(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      await axios.put(
        `${apiUrl}/api/user/avatars/select`,
        { avatar_id: selectedAvatarInModal },
        config
      );

      setProfileData((prev: any) => ({
        ...prev,
        user_info: { ...prev.user_info, avatar_id: selectedAvatarInModal },
      }));

      toast({ description: "Karakterin güncellendi! 🎉" });
      setIsAvatarModalOpen(false);
    } catch (error: any) {
      toast({
        description: error.response?.data?.error || "Avatar kaydedilemedi.",
        variant: "destructive",
      });
    } finally {
      setIsSavingAvatar(false);
    }
  };

  const openInventory = () => {
    setTempVisibleBadges([...visibleBadges]);
    setIsInventoryOpen(true);
  };

  const toggleBadgeSelection = (badgeId: string) => {
    setTempVisibleBadges((prev) =>
      prev.includes(badgeId)
        ? prev.filter((b) => b !== badgeId)
        : [...prev, badgeId]
    );
  };

  const saveInventory = async () => {
    setIsSavingInventory(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const res = await axios.put(
        `${apiUrl}/api/user/profile/badge-visibility/bulk`,
        { visible_badges: tempVisibleBadges },
        config
      );

      setProfileData((prev: any) => ({
        ...prev,
        user_info: { ...prev.user_info, visible_badges: res.data.visible_badges },
      }));

      toast({ description: "Rozet vitrinin güncellendi! ✨" });
      setIsInventoryOpen(false);
    } catch (error: any) {
      toast({
        description: error.response?.data?.error || "Vitrin güncellenemedi.",
        variant: "destructive",
      });
    } finally {
      setIsSavingInventory(false);
    }
  };

  /* --- Modal'da Filtrelenmis Avatarlar --- */
  const filteredAvatars = useMemo(() => {
    return Object.entries(AVATAR_CONFIG)
      .filter(([_, cfg]) => cfg.category === avatarCategoryFilter)
      .map(([id, cfg]) => ({ id, ...cfg }));
  }, [avatarCategoryFilter]);

  /* --- Loading --- */
  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!profileData) return null;

  const weeklyChartData = generateChartData(profileData.weekly_moods);
  const currentAvatarId = profileData.user_info?.avatar_id || "default-student";

  const earnedBadges: string[] = profileData.user_info?.earned_badges || [];
  const visibleBadges: string[] = profileData.user_info?.visible_badges || [];
  
  const settingsItems = [
    { icon: Settings,   label: "Profili Düzenle", onClick: () => { setSelectedGrade(String(profileData.user_info.grade)); setIsEditProfileOpen(true); } },
    { icon: Shield,     label: "Gizlilik",        onClick: () => setIsPrivacyOpen(true) },
    { icon: HelpCircle, label: "Yardım",           onClick: () => setIsHelpOpen(true) },
    { icon: Info,       label: "Hakkında",         onClick: () => setIsAboutOpen(true) },
  ];

  const dynamicStats = [
    { icon: Flame,        label: "Seri Gün",     value: profileData.stats.mood_streak,     clickable: false },
    { icon: BarChart3,    label: "Mood Kaydı",   value: profileData.stats.total_moods,     clickable: false },
    { icon: MessageSquare,label: "Forum Postu",  value: profileData.stats.total_posts,     clickable: true  },
    { icon: MessageSquare,label: "Forum Yorumu", value: profileData.stats.total_comments,  clickable: true  },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20">

      {/* 👤 KULLANICI PROFIL KARTI */}
      <motion.div
        className="glass-card rounded-2xl p-6 text-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <button
          onClick={openAvatarModal}
          className="relative inline-block mx-auto mb-4 group focus:outline-none"
          aria-label="Karakteri değiştir"
        >
          <Avatar avatarId={currentAvatarId} size="xl" ringed />
          <span className="absolute bottom-1 right-1 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg border-2 border-background group-hover:scale-110 transition-transform">
            <Pencil className="w-4 h-4" />
          </span>
        </button>

        <h2 className="font-display font-bold text-xl text-foreground">
          {profileData.user_info.anonymous_name}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          {profileData.user_info.department} · {profileData.user_info.grade}. Sınıf
        </p>
      </motion.div>

      {/* 🏆 ROZET VITRINI */}
      <motion.div
        className="glass-card rounded-2xl p-5"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-primary" />
            <h3 className="font-display font-bold text-foreground">Rozet Vitrini</h3>
            {earnedBadges.length > 0 && (
              <span className="text-xs font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                {visibleBadges.length}/{earnedBadges.length}
              </span>
            )}
          </div>

          {earnedBadges.length > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={openInventory}
              className="rounded-xl text-xs"
            >
              <Settings2 className="w-3.5 h-3.5 mr-1.5" />
              Düzenle
            </Button>
          )}
        </div>

        {earnedBadges.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Sparkles className="w-10 h-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground">
              Henüz rozetin yok. Testleri çözerek ve seri yaparak rozet kazan!
            </p>
          </div>
        ) : visibleBadges.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center border-2 border-dashed border-border rounded-2xl">
            <Trophy className="w-10 h-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground mb-3">
              Vitrinin boş. {earnedBadges.length} rozetin var, hangilerini göstereceğini seç!
            </p>
            <Button size="sm" onClick={openInventory} className="rounded-xl">
              <Package className="w-4 h-4 mr-1.5" />
              Rozetleri Seç
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-4 justify-center py-3">
            {visibleBadges.map((badgeId) => (
              <BadgeChip key={badgeId} badgeId={badgeId} size="lg" />
            ))}
          </div>
        )}
      </motion.div>

      {/* 📊 ISTATISTIK KARTLARI */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {dynamicStats.map((s, i) => (
          <motion.div
            key={s.label}
            onClick={() => handleStatClick(s.label)}
            className={`glass-card rounded-2xl p-4 text-center border border-border transition-all ${
              s.clickable && s.value > 0
                ? "cursor-pointer hover:bg-primary/5 hover:border-primary/50 hover:-translate-y-0.5 shadow-sm"
                : ""
            }`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <s.icon
              className={`w-5 h-5 mx-auto mb-2 ${
                s.label === "Seri Gün" && s.value > 0 ? "text-orange-500" : "text-primary"
              }`}
            />
            <p className="font-bold text-foreground text-xl">{s.value}</p>
            <p className="text-[10px] uppercase font-bold text-muted-foreground mt-1 tracking-wider">
              {s.label}
            </p>
          </motion.div>
        ))}
      </div>

      {/* 📈 HAFTALIK MOOD */}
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
                  /* fill kısmını currentColor yaparak temanın metin rengini almasını sağladık */
                  tick={{ fontSize: 13, fill: "currentColor" }} 
                  className="text-muted-foreground" /* Tailwind'in dinamik gri rengi */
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
                  /* Siyah rengi currentColor ile değiştirdik, arka planı da temaya bağladık */
                  labelStyle={{ color: "currentColor", fontWeight: "bold" }} 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--background))", 
                    borderColor: "hsl(var(--border))", 
                    color: "currentColor",
                    borderRadius: "12px"
                  }}
                />
              <Bar dataKey="mood" fill="hsl(253 75% 65%)" radius={[6, 6, 6, 6]} barSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* ⚙️ AYARLAR & LOGOUT */}
      <div className="glass-card rounded-2xl p-4 space-y-1">
        {settingsItems.map((s) => (
          <button
            key={s.label}
            onClick={s.onClick}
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

      {/* 📝 POSTLAR MODALI */}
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
                  <Badge variant="secondary" className="uppercase text-[10px] tracking-wider">
                    {post.category.replace("_", " ")}
                  </Badge>
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
                    <Calendar className="w-3 h-3" /> {formatDate(post.created_at)}
                  </span>
                </div>
                <p className="text-sm text-foreground/90 font-medium leading-relaxed mb-3">"{post.content}"</p>
                <div className="flex items-center gap-4 text-xs font-bold text-muted-foreground border-t border-border pt-3">
                  <span className="flex items-center gap-1.5">
                    <ArrowUp className="w-4 h-4 text-primary" /> {post.upvote_count}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" /> {post.comment_count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* 💬 YORUMLAR MODALI */}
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
                  <span className="text-[10px] text-primary font-bold uppercase tracking-wider bg-primary/10 px-2 py-1 rounded">
                    Post #{comment.post_id}'e Yanıt
                  </span>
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

      {/* 📦 ENVANTER MODALI */}
      <Dialog open={isInventoryOpen} onOpenChange={setIsInventoryOpen}>
        <DialogContent className="rounded-3xl max-w-2xl max-h-[85vh] flex flex-col p-6 overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-display">
              <Package className="w-5 h-5 text-primary" />
              Rozet Envanterim
            </DialogTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Vitrinde göstermek istediğin rozetlere tıkla
            </p>
          </DialogHeader>

          {/* Seçim sayacı */}
          <div className="flex items-center justify-between py-3 px-1 border-b border-border">
            <span className="text-sm font-bold text-foreground">
              {tempVisibleBadges.length}/{earnedBadges.length} seçili
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setTempVisibleBadges([...earnedBadges])}
                className="text-xs font-bold text-primary hover:underline"
                disabled={tempVisibleBadges.length === earnedBadges.length}
              >
                Tümünü Seç
              </button>
              <span className="text-muted-foreground">·</span>
              <button
                onClick={() => setTempVisibleBadges([])}
                className="text-xs font-bold text-muted-foreground hover:text-destructive hover:underline"
                disabled={tempVisibleBadges.length === 0}
              >
                Hiçbiri
              </button>
            </div>
          </div>

          {/* Rozet Grid */}
          <div className="flex-1 overflow-y-auto custom-scrollbar mt-2 pr-4 pl-4 pb-10 ">
            {earnedBadges.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground text-sm">
                Henüz hiç rozetin yok.
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 py-4">
                {earnedBadges.map((badgeId) => {
                  const isSelected = tempVisibleBadges.includes(badgeId);
                  return (
                    <div key={badgeId} className="flex justify-center">
                      <BadgeChip
                        badgeId={badgeId}
                        size="lg"
                        onClick={() => toggleBadgeSelection(badgeId)}
                        selected={isSelected}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Aksiyon Butonları */}
          <div className="flex gap-3 pt-4 mt-2 border-t border-border">
            <Button
              variant="outline"
              className="flex-1 rounded-xl"
              onClick={() => setIsInventoryOpen(false)}
              disabled={isSavingInventory}
            >
              İptal
            </Button>
            <Button
              className="flex-1 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={saveInventory}
              disabled={isSavingInventory}
            >
              {isSavingInventory ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Check className="w-4 h-4 mr-2" />
              )}
              Vitrini Kaydet
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 🎭 AVATAR SECIM MODALI */}
      <Dialog open={isAvatarModalOpen} onOpenChange={setIsAvatarModalOpen}>
        <DialogContent className="rounded-3xl max-w-3xl max-h-[90vh] flex flex-col p-6 overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-display">
              <Sparkles className="w-5 h-5 text-primary" /> Karakterini Seç
            </DialogTitle>
          </DialogHeader>

          {/* Kategori Filtreleri */}
          <div className="flex gap-2 flex-wrap py-3 border-b border-border">
            {AVATAR_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setAvatarCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  avatarCategoryFilter === cat
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Avatar Grid */}
          <div className="flex-1 overflow-y-auto custom-scrollbar mt-4 pr-2">
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {filteredAvatars.map((avatar) => {
                const isSelected = selectedAvatarInModal === avatar.id;
                return (
                  <button
                    key={avatar.id}
                    onClick={() => setSelectedAvatarInModal(avatar.id)}
                    className={`relative flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all ${
                      isSelected
                        ? "border-primary bg-primary/5 scale-105 shadow-md"
                        : "border-transparent hover:border-primary/40 hover:bg-muted/40"
                    }`}
                  >
                    <Avatar avatarId={avatar.id} size="lg" />
                    <p className="text-[11px] font-medium text-center text-foreground line-clamp-1">
                      {avatar.name}
                    </p>
                    {isSelected && (
                      <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Aksiyon Butonları */}
          <div className="flex gap-3 pt-4 mt-2 border-t border-border">
            <Button
              variant="outline"
              className="flex-1 rounded-xl"
              onClick={() => setIsAvatarModalOpen(false)}
              disabled={isSavingAvatar}
            >
              İptal
            </Button>
            <Button
              className="flex-1 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={handleSaveAvatar}
              disabled={isSavingAvatar || selectedAvatarInModal === currentAvatarId}
            >
              {isSavingAvatar ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Check className="w-4 h-4 mr-2" />
              )}
              Karakteri Kaydet
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ⚙️ PROFİLİ DÜZENLE MODALI */}
      <Dialog open={isEditProfileOpen} onOpenChange={setIsEditProfileOpen}>
        <DialogContent className="rounded-3xl max-w-md flex flex-col p-6 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-display">
              <Settings className="w-5 h-5 text-primary" /> Profili Düzenle
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 mt-4">

            {/* Anonim İsim */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-muted-foreground">Anonim İsmin</label>
              <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-xl border border-border">
                <span className="text-sm font-medium text-foreground">{profileData.user_info.anonymous_name}</span>
                <span className="ml-auto text-[10px] text-muted-foreground bg-muted px-2 py-1 rounded-lg">Değiştirilemez</span>
              </div>
            </div>

            {/* Sınıf Güncelle */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-muted-foreground">Sınıf</label>
              <div className="flex gap-2">
                <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                  <SelectTrigger className="rounded-xl flex-1">
                    <SelectValue placeholder="Sınıf seç" />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4].map((y) => (
                      <SelectItem key={y} value={String(y)}>{y}. Sınıf</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleGradeUpdate}
                  disabled={isSavingGrade || selectedGrade === String(profileData.user_info.grade)}
                  className="rounded-xl px-4"
                >
                  {isSavingGrade ? <Loader2 className="w-4 h-4 animate-spin" /> : "Kaydet"}
                </Button>
              </div>
            </div>

            {/* Şifre Değiştir */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase text-muted-foreground">Şifre Değiştir</label>

              <div className="relative">
                <input
                  type={showCurrentPass ? "text" : "password"}
                  placeholder="Mevcut şifre"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 pr-10 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                />
                <button type="button" onClick={() => setShowCurrentPass(!showCurrentPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="relative">
                <input
                  type={showNewPass ? "text" : "password"}
                  placeholder="Yeni şifre (min. 8 karakter)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 pr-10 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                />
                <button type="button" onClick={() => setShowNewPass(!showNewPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <input
                type="password"
                placeholder="Yeni şifre tekrar"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/50"
              />

              <Button
                onClick={handlePasswordChange}
                disabled={isSavingPassword || !currentPassword || !newPassword || !confirmPassword}
                className="w-full rounded-xl"
              >
                {isSavingPassword ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Şifreyi Güncelle
              </Button>
            </div>
          </div>

          {/* Hesap Sil */}
          <div className="space-y-3 pt-4 border-t border-border mt-2">
            <button
              type="button"
              onClick={() => {
                setShowDeleteSection(!showDeleteSection);
                setDeletePassword("");
                setDeleteConfirmed(false);
                setDeleteHoldProgress(0);
              }}
              className="w-full flex items-center justify-between text-xs font-bold uppercase text-emergency hover:text-emergency/80 transition-colors py-1"
            >
              <span>⚠ Hesabı Kalıcı Sil</span>
              <span>{showDeleteSection ? "▲" : "▼"}</span>
            </button>

            {showDeleteSection && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="space-y-3 p-4 bg-emergency/5 rounded-2xl border border-emergency/20"
              >
                <p className="text-xs text-emergency leading-relaxed">
                  Bu işlem <strong>geri alınamaz.</strong> Tüm verilerín, forum gönderilerin, ruh hali kayıtların ve rozetlerin kalıcı olarak silinecek.
                </p>

                <div className="relative">
                  <input
                    type={showDeletePass ? "text" : "password"}
                    placeholder="Şifrenizi girin"
                    value={deletePassword}
                    onChange={(e) => {
                      setDeletePassword(e.target.value);
                      setDeleteConfirmed(false);
                    }}
                    className="w-full rounded-xl border border-emergency/30 bg-background px-4 py-3 pr-10 text-sm outline-none focus:ring-2 focus:ring-emergency/50"
                  />
                  <button type="button" onClick={() => setShowDeletePass(!showDeletePass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showDeletePass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    id="delete-confirm"
                    checked={deleteConfirmed}
                    onChange={(e) => setDeleteConfirmed(e.target.checked)}
                    disabled={!deletePassword}
                    className="mt-0.5 w-4 h-4 accent-red-500 cursor-pointer"
                  />
                  <label htmlFor="delete-confirm" className="text-xs text-muted-foreground cursor-pointer leading-relaxed">
                    Hesabımı ve tüm verilerimi kalıcı olarak silmek istediğimi onaylıyorum.
                  </label>
                </div>

                {/* Basılı tut butonu */}
                <button
                  type="button"
                  onMouseDown={handleHoldStart}
                  onMouseUp={handleHoldEnd}
                  onMouseLeave={handleHoldEnd}
                  onTouchStart={handleHoldStart}
                  onTouchEnd={handleHoldEnd}
                  disabled={!deletePassword || !deleteConfirmed || isDeletingAccount}
                  className="relative w-full rounded-xl overflow-hidden h-12 font-bold text-sm
                    bg-emergency/10 text-emergency border border-emergency/30
                    disabled:opacity-40 disabled:cursor-not-allowed
                    enabled:cursor-pointer select-none"
                >
                  <div
                    className="absolute inset-0 bg-emergency origin-left"
                    style={{ transform: `scaleX(${deleteHoldProgress / 100})`, transition: "none" }}
                  />
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {isDeletingAccount ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Siliniyor...</>
                    ) : isHolding ? (
                      `Basılı tut... %${Math.round(deleteHoldProgress)}`
                    ) : (
                      "Silmek için basılı tut"
                    )}
                  </span>
                </button>
              </motion.div>
            )}
          </div>

        </DialogContent>
      </Dialog>

      {/* 🔒 GİZLİLİK MODALI */}
      <Dialog open={isPrivacyOpen} onOpenChange={setIsPrivacyOpen}>
        <DialogContent className="rounded-3xl max-w-2xl max-h-[85vh] flex flex-col p-6 overflow-hidden">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">Gizlilik Politikası</DialogTitle>
            <p className="text-xs text-muted-foreground">Son güncelleme: Mayıs 2026</p>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 text-sm text-muted-foreground space-y-5 leading-relaxed py-2">
            <div>
              <h3 className="font-bold text-foreground mb-1">Gizliliğiniz Bizim İçin Önceliklidir</h3>
              <p>KampüsDestek olarak kullanıcılarımızın gizliliğini en üst düzeyde korumayı taahhüt ediyoruz.</p>
            </div>
            <div>
              <h3 className="font-bold text-foreground mb-1">Topladığımız Bilgiler</h3>
              <p><strong>Zorunlu:</strong> Üniversite e-posta adresi, bölüm ve sınıf bilgisi.</p>
              <p className="mt-1"><strong>İsteğe bağlı:</strong> Günlük ruh hali kayıtları, forum paylaşımları, test cevapları.</p>
              <p className="mt-1"><strong>Toplamadıklarımız:</strong> İsim/soyisim, telefon, adres, fotoğraf, konum, çerez izleme verisi.</p>
            </div>
            <div>
              <h3 className="font-bold text-foreground mb-1">Bilgilerinizi Nasıl Koruyoruz</h3>
              <p>Şifreler bcrypt ile saklanır. Üç katmanlı veritabanı yapısıyla kimlik bilgileri forum verilerinden fiziksel olarak ayrılır. Admin kimlik erişimi gerekçe + log zorunluluğuna tabidir.</p>
            </div>
            <div>
              <h3 className="font-bold text-foreground mb-1">Kimlerle Paylaşırız</h3>
              <p>PDR birimi yalnızca anonim istatistikleri görür. Ciddi güvenlik vakalarında admin gerekçe yazarak ve log tutarak kimlik bilgisine erişebilir. Reklam şirketleri veya üçüncü taraflarla kesinlikle paylaşılmaz.</p>
            </div>
            <div>
              <h3 className="font-bold text-foreground mb-1">Hesap Silme</h3>
              <p>Hesabınızı sildiğinizde tüm kişisel verileriniz, forum gönderileriniz ve ruh hali kayıtlarınız kalıcı olarak silinir.</p>
            </div>
            <div>
              <h3 className="font-bold text-foreground mb-1">İletişim</h3>
              <p>kampusdestek@istanbularel.edu.tr</p>
              <p>Arel Üniversitesi PDR Birimi: 0212 867 25 00</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ❓ YARDIM MODALI */}
      <Dialog open={isHelpOpen} onOpenChange={setIsHelpOpen}>
        <DialogContent className="rounded-3xl max-w-lg max-h-[85vh] flex flex-col p-6 overflow-hidden">
          <DialogHeader>
            <DialogTitle className="font-display text-lg flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-primary" /> Yardım
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 text-sm text-muted-foreground space-y-5 leading-relaxed py-2">
            <div className="space-y-4">
              {[
                { q: "Kimliğim gerçekten gizli mi?", a: "Evet. Forumda sadece bölüm bilgin görünür. İsmin, soyadın ve e-posta adresin hiçbir kullanıcıya gösterilmez." },
                { q: "Şifremi unuttum, ne yapmalıyım?", a: "Giriş sayfasındaki 'Şifremi Unuttum' bağlantısını kullan. Okul mailine sıfırlama kodu gelir." },
                { q: "Rozet nasıl kazanırım?", a: "Testleri tamamlayarak ve ruh hali takibini düzenli yaparak rozet kazanabilirsin. Seri günler arttıkça yeni rozetler açılır." },
                { q: "Bir içeriği nasıl şikayet ederim?", a: "Forum gönderilerinde 'Bildir' butonuna tıklayarak şikayet oluşturabilirsin. 3 şikayete ulaşan içerikler otomatik gizlenir." },
                { q: "Hesabımı nasıl silebilirim?", a: "Profil sayfasında 'Profili Düzenle' bölümünden hesabını kalıcı olarak silebilirsin. Bu işlem geri alınamaz." },
              ].map((item, i) => (
                <div key={i} className="p-4 bg-muted/30 rounded-2xl border border-border">
                  <p className="font-bold text-foreground mb-1">{item.q}</p>
                  <p>{item.a}</p>
                </div>
              ))}
            </div>
            <div className="p-4 bg-primary/5 rounded-2xl border border-primary/20 mt-4">
              <p className="font-bold text-foreground mb-2">📞 Destek</p>
              <p>kampusdestek@istanbularel.edu.tr</p>
              <p className="mt-1">PDR Birimi: <strong>0212 867 25 00</strong></p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ℹ️ HAKKINDA MODALI */}
      <Dialog open={isAboutOpen} onOpenChange={setIsAboutOpen}>
        <DialogContent className="rounded-3xl max-w-2xl max-h-[85vh] flex flex-col p-6 overflow-hidden">
          <DialogHeader>
            <DialogTitle className="font-display text-lg flex items-center gap-2">
              <Info className="w-5 h-5 text-primary" /> Hakkında
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 text-sm text-muted-foreground space-y-5 leading-relaxed py-2">
            <div className="text-center py-4">
              <h2 className="text-2xl font-display font-bold text-primary mb-2">KampüsDestek</h2>
              <p className="text-base font-medium text-foreground">Yalnız Değilsin. KampüsDestek Yanında.</p>
            </div>

            <p>KampüsDestek, İstanbul Arel Üniversitesi öğrencilerinin ruh sağlığını desteklemek ve akran dayanışmasını güçlendirmek amacıyla geliştirilen anonim bir platformdur.</p>

            <div>
              <h3 className="font-bold text-foreground mb-1">Misyonumuz</h3>
              <p>Öğrencilerin ruh sağlığı konusunda farkındalık oluşturmak, anonim bir ortamda kendilerini güvenle ifade edebilecekleri bir alan sunmak ve ihtiyaç duyanları profesyonel destek kaynaklarına yönlendirmek.</p>
            </div>

            <div>
              <h3 className="font-bold text-foreground mb-2">Geliştirici Ekip</h3>
              <div className="space-y-2">
                {[
                  { name: "Sinem Karaaslan", role: "Product Owner" },
                  { name: "Tuğçe Ata", role: "Scrum Master" },
                  { name: "Şüheda Nur Gül", role: "Backend Developer" },
                  { name: "Burç Perçin", role: "Frontend Developer" },
                  { name: "Şevval Yıldız", role: "Test & Tasarım" },
                ].map((m) => (
                  <div key={m.name} className="flex justify-between items-center p-3 bg-muted/30 rounded-xl">
                    <span className="font-medium text-foreground">{m.name}</span>
                    <span className="text-xs bg-primary/10 text-primary font-bold px-2 py-1 rounded-lg">{m.role}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-center text-muted-foreground mt-3">İstanbul Arel Üniversitesi — Bilgisayar Mühendisliği — 2026</p>
            </div>

            <div className="p-4 bg-muted/30 rounded-2xl border border-border text-xs text-center">
              KampüsDestek, profesyonel psikolojik destek hizmetinin yerine geçmez. Acil durumlarda <strong>112 ALO Acil Destek Hattı</strong>'nı (7/24) arayınız.
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}