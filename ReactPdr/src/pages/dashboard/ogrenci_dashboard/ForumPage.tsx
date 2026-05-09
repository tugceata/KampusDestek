import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, ArrowUp, MessageSquare, Flag, Plus, Loader2, Send, Megaphone, Trash2, AlertTriangle, UserSearch, Eye, ShieldAlert } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import axios from "axios";
import { useToast } from "@/hooks/use-toast";

const categories = [
  { label: "Tümü", value: "all" },
  { label: "Sınav Stresi", value: "sinav_stresi" },
  { label: "Kariyer", value: "kariyer_kaygisi" },
  { label: "Uyum", value: "uyum" },
  { label: "Motivasyon", value: "motivasyon" },
  { label: "İlişkiler", value: "iliskiler" },
  { label: "Akademik Destek", value: "akademik_destek" },
];

const reportCategories = [
  { label: "Spam / Gereksiz", value: "spam" },
  { label: "Küfür / Hakaret", value: "kufur" },
  { label: "Zararlı Tavsiye", value: "zararli_tavsiye" },
];

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

const formatTime = (isoString: string) => {
  if (!isoString) return "Az önce";
  const date = new Date(isoString);
  return date.toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};

export default function ForumPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  
  const [openAsk, setOpenAsk] = useState(false);
  const [newPostCategory, setNewPostCategory] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const [isAnnouncement, setIsAnnouncement] = useState(false);

  const [commentModalOpen, setCommentModalOpen] = useState(false);
  const [activePostDetails, setActivePostDetails] = useState<any>(null);
  const [newComment, setNewComment] = useState("");
  const [isLoadingComments, setIsLoadingComments] = useState(false);

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportPostId, setReportPostId] = useState<number | null>(null);
  const [reportCategory, setReportCategory] = useState("");

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState<number | null>(null);

  // PDR KİMLİK TALEP ETME
  const [identityModalOpen, setIdentityModalOpen] = useState(false);
  const [identityPostId, setIdentityPostId] = useState<number | null>(null);
  const [identityCommentId, setIdentityCommentId] = useState<number | null>(null);
  const [identityReason, setIdentityReason] = useState("");

  // ADMİN DOĞRUDAN KİMLİĞİ GÖRME
  const [revealModalOpen, setRevealModalOpen] = useState(false);
  const [revealPostId, setRevealPostId] = useState<number | null>(null);
  const [revealCommentId, setRevealCommentId] = useState<number | null>(null);
  const [revealReason, setRevealReason] = useState("");
  const [revealedStudent, setRevealedStudent] = useState<any>(null);

  const { toast } = useToast();

  const userRole = localStorage.getItem("userRole");
  const isAdmin = userRole === "admin";
  const isPdrUzmani = userRole === "pdr_uzmani";
  const isPdrOrAdmin = isAdmin || isPdrUzmani;
  const currentUserId = localStorage.getItem("user_id");

  const fetchPosts = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      let url = `${apiUrl}/api/forum/posts?per_page=50`;
      if (selectedCategory !== "all") {
        url += `&category=${selectedCategory}`;
      }
      if (search.trim() !== "") {
        url += `&search=${search}`;
      }
      if (sortBy === "popular") {
        url += `&sort=popular`;
      }

      const response = await axios.get(url, config);
      setPosts(response.data.items || []);
    } catch (error) {
      console.error("Forum verileri çekilemedi:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchPosts();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [selectedCategory, search, sortBy]);

  const handleCreatePost = async () => {
    if (!isAnnouncement && !newPostCategory) {
      toast({ description: "Lütfen bir kategori seçin.", variant: "destructive" });
      return;
    }

    if (!newPostContent.trim() || newPostContent.trim().length < 10) {
      toast({ description: "Lütfen en az 10 karakterlik bir içerik girin.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const payload: any = {
        content: newPostContent,
        is_pdr_announcement: isPdrOrAdmin ? isAnnouncement : false
      };

      if (!isAnnouncement) {
        payload.category = newPostCategory;
      }

      await axios.post(`${apiUrl}/api/forum/posts`, payload, config);

      toast({ description: isAnnouncement ? "Duyuru başarıyla paylaşıldı!" : "Gönderi başarıyla paylaşıldı!", variant: "default" });
      
      setOpenAsk(false);
      setNewPostCategory("");
      setNewPostContent("");
      setIsAnnouncement(false);
      fetchPosts(); 

    } catch (error: any) {
      toast({ title: "Hata", description: error.response?.data?.error || "Gönderilemedi.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpvote = async (postId: number) => {
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const response = await axios.post(`${apiUrl}/api/forum/posts/${postId}/upvote`, {}, config);

      setPosts(posts.map(p => {
        if (p.id === postId) {
          return {
            ...p,
            upvote_count: response.data.upvote_count,
            is_upvoted_by_user: response.data.upvoted
          };
        }
        return p;
      }));
    } catch (error: any) {
      toast({ description: error.response?.data?.error || "Beğeni işlemi başarısız", variant: "destructive" });
    }
  };

  const openComments = async (postId: number) => {
    setCommentModalOpen(true);
    setIsLoadingComments(true);
    setActivePostDetails(null); 
    setNewComment("");

    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const response = await axios.get(`${apiUrl}/api/forum/posts/${postId}`, config);
      setActivePostDetails(response.data);
    } catch (error: any) {
      toast({ description: "Yorumlar yüklenemedi.", variant: "destructive" });
      setCommentModalOpen(false);
    } finally {
      setIsLoadingComments(false);
    }
  };

  const handleSendComment = async () => {
    if (!newComment.trim() || !activePostDetails) return;
    
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const response = await axios.post(
        `${apiUrl}/api/forum/posts/${activePostDetails.id}/comments`,
        { content: newComment },
        config
      );

      setActivePostDetails({
        ...activePostDetails,
        comments: [...activePostDetails.comments, response.data.comment]
      });
      setNewComment("");
      
      setPosts(posts.map(p => p.id === activePostDetails.id ? { ...p, comment_count: p.comment_count + 1 } : p));
      
      toast({ description: "Yorum eklendi!", variant: "default" });
    } catch (error: any) {
      toast({ description: error.response?.data?.error || "Yorum gönderilemedi", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- ŞİKAYET ET (ÖĞRENCİ) ---
  const openReport = (postId: number) => {
    setReportPostId(postId);
    setReportCategory("");
    setReportModalOpen(true);
  };

  const handleSubmitReport = async () => {
    if (!reportCategory || !reportPostId) {
      toast({ description: "Lütfen bir şikayet nedeni seçin.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const response = await axios.post(`${apiUrl}/api/forum/posts/${reportPostId}/report`, { category: reportCategory }, config);
      toast({ description: response.data.message, variant: "default" });

      if (response.data.auto_hidden) {
        setPosts(posts.filter(p => p.id !== reportPostId));
      }
      setReportModalOpen(false);
    } catch (error: any) {
      toast({ description: error.response?.data?.error || "Şikayet edilemedi", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- DUYURU SİL (PDR / ADMİN) ---
  const openDeleteModal = (postId: number) => {
    setPostToDelete(postId);
    setDeleteModalOpen(true);
  };

  const executeDelete = async () => {
    if (!postToDelete) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${apiUrl}/api/forum/announcements/${postToDelete}`, { headers: { Authorization: `Bearer ${token}` } });
      setPosts(posts.filter(p => p.id !== postToDelete));
      toast({ description: "Duyuru başarıyla silindi." });
    } catch (error: any) {
      toast({ description: error.response?.data?.error || "Silme işlemi başarısız.", variant: "destructive" });
    } finally {
      setDeleteModalOpen(false);
      setPostToDelete(null);
    }
  };

  // --- KİMLİK TALEP ET (PDR) ---
  const openIdentityRequest = (postId: number, commentId: number | null = null, commentContent?: string) => {
    setIdentityPostId(postId);
    setIdentityCommentId(commentId);
    if (commentContent) {
      setIdentityReason(`[YORUM BİLDİRİMİ] "${commentContent}" \n\nGerekçem: `);
    } else {
      setIdentityReason("");
    }
    setIdentityModalOpen(true);
  };

  const handleSubmitIdentityRequest = async () => {
    if (!identityReason.trim() || identityReason.length < 10) return;
    if (!identityPostId) return;

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const payload: any = { post_id: identityPostId, reason: identityReason };
      if (identityCommentId) payload.comment_id = identityCommentId;

      const response = await axios.post(`${apiUrl}/api/pdr/identity-request`, payload, config);
      toast({ description: response.data.message, variant: "default" });
      setIdentityModalOpen(false);
    } catch (error: any) {
      toast({ description: error.response?.data?.error || "Talep oluşturulamadı.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- KİMLİĞİ DOĞRUDAN GÖR (ADMİN) ---
  const openRevealModal = (postId: number, commentId: number | null = null, content?: string) => {
    setRevealPostId(postId);
    setRevealCommentId(commentId);
    if (content && commentId) {
      setRevealReason(`[YORUM İNCELEMESİ] "${content}" \n\nErişim Sebebi: `);
    } else {
      setRevealReason("");
    }
    setRevealedStudent(null);
    setRevealModalOpen(true);
  };

  const handleRevealIdentity = async () => {
    if (revealReason.length < 10 || !revealPostId) return;
    try {
      const token = localStorage.getItem("token");
      const payload: any = { reason: revealReason };
      if (revealCommentId) payload.comment_id = revealCommentId;

      const res = await axios.post(`${apiUrl}/api/admin/reveal/${revealPostId}`, payload, { headers: { Authorization: `Bearer ${token}` } });
      setRevealedStudent(res.data.student_info);
      toast({ title: "🚨 Erişim Sağlandı", description: "Öğrenci kimliği deşifre edildi ve loglandı.", variant: "destructive" });
    } catch (error: any) {
      toast({ title: "Erişim Reddedildi", description: error.response?.data?.error || "Kimliğe ulaşılamadı.", variant: "destructive" });
    }
  };

  const getCategoryLabel = (val: string) => {
    if (!val) return "";
    const found = categories.find(c => c.value === val);
    return found ? found.label : val;
  };

  const sortedAndGroupedPosts = [...posts].sort((a, b) => {
    if (a.is_pdr_announcement && !b.is_pdr_announcement) return -1;
    if (!a.is_pdr_announcement && b.is_pdr_announcement) return 1;  
    return 0; 
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      {/* Yorumlar Modalı */}
      <Dialog open={commentModalOpen} onOpenChange={setCommentModalOpen}>
        <DialogContent className="rounded-2xl p-6 border-primary/50 hover:shadow-lg hover:shadow-primary/20 max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="font-display text-primary">Yorumlar</DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-4 my-2 custom-scrollbar">
            {isLoadingComments ? (
              <div className="flex justify-center py-6"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
            ) : activePostDetails ? (
              <>
                <div className={`glass-card rounded-2xl p-6 ${activePostDetails.is_pdr_announcement ? "border-2 border-primary bg-primary/5" : "hover:border-primary/50"}`}>
                  {activePostDetails.is_pdr_announcement && (
                    <Badge className="bg-primary text-white mb-3">📢 Duyuru</Badge>
                  )}
                  <p className="text-sm text-foreground mb-2">{activePostDetails.content}</p>
                  <span className={`text-xs font-bold ${activePostDetails.is_pdr_announcement ? "text-primary" : "text-muted-foreground"}`}>
                    {activePostDetails.is_pdr_announcement ? "Yetkili Duyurusu" : activePostDetails.author_department}
                  </span>
                </div>
                
                <div className="space-y-3 mt-4">
                  {activePostDetails.comments.length === 0 ? (
                    <p className="text-center text-sm text-muted-foreground py-4">Henüz yorum yok. İlk yorumu sen yap!</p>
                  ) : (
                    activePostDetails.comments.map((comment: any) => {
                      // KİMLERİN YORUMU KORUNMALI? (PDR veya Admin Yorumları Bildirilemez/Talep Edilemez)
                      const isCommentAuthorPdr = comment.author_role === "pdr_uzmani" || comment.author_role === "admin" || comment.author_department?.includes("PDR");
                      const isOwnComment = currentUserId ? String(comment.author_id) === String(currentUserId) : false;
                      
                      const canRequestCommentIdentity = isPdrUzmani && !isOwnComment && !isCommentAuthorPdr;
                      const canRevealCommentIdentity = isAdmin && !isOwnComment && !isCommentAuthorPdr;

                      return (
                        <div key={comment.id} className="glass-card rounded-2xl p-3 hover:border-primary/50 bg-background border border-border">
                          <p className="text-sm text-foreground mb-1">{comment.content}</p>
                          <div className="flex justify-between items-center text-[10px] text-muted-foreground mt-2">
                            <div className="flex items-center gap-2">
                              <span className={`font-medium ${isCommentAuthorPdr ? "text-primary font-bold" : "text-primary/80"}`}>
                                {isCommentAuthorPdr ? "🛡️ PDR Uzmanı" : comment.author_department}
                              </span>
                              <span>{formatTime(comment.created_at)}</span>
                            </div>
                            
                            {/* PDR İÇİN TALEP BUTONU */}
                            {canRequestCommentIdentity && (
                              <button 
                                onClick={() => openIdentityRequest(activePostDetails.id, comment.id, comment.content)}
                                className="flex items-center gap-1 text-destructive/70 hover:text-destructive transition-colors font-semibold"
                              >
                                <UserSearch className="w-3.5 h-3.5" /> Kimlik Talep Et
                              </button>
                            )}

                            {/* ADMİN İÇİN DİREKT GÖR BUTONU */}
                            {canRevealCommentIdentity && (
                              <button 
                                onClick={() => openRevealModal(activePostDetails.id, comment.id, comment.content)}
                                className="flex items-center gap-1 text-emergency hover:text-red-700 transition-colors font-bold"
                              >
                                <Eye className="w-3.5 h-3.5" /> Kimliği Gör
                              </button>
                            )}
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </>
            ) : (
              <p className="text-center text-sm text-muted-foreground">İçerik bulunamadı.</p>
            )}
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-border mt-auto">
            <Input
              placeholder={isPdrOrAdmin ? "Yetkili olarak yorum yap..." : "Yorumunu yaz..."}
              value={newComment}
              onChange={(e: any) => setNewComment(e.target.value)}
              disabled={isSubmitting || isLoadingComments}
              className="rounded-2xl ring-primary/50 border-primary/50 hover:ring-primary/75"
              onKeyDown={(e: any) => { if(e.key === 'Enter') handleSendComment() }}
            />
            <Button onClick={handleSendComment} disabled={!newComment.trim() || isSubmitting || isLoadingComments} className="hover:scale-110 rounded-xl px-3">
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Şikayet Modalı */}
      <Dialog open={reportModalOpen} onOpenChange={setReportModalOpen}>
        <DialogContent className="rounded-2xl p-6 border-emergency/50 hover:shadow-lg hover:shadow-emergency/20 max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display text-emergency flex items-center gap-2">
              <Flag className="w-5 h-5" /> Gönderiyi Bildir
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">Lütfen bu gönderiyi neden şikayet ettiğinizi seçin. İncelendikten sonra gerekirse gizlenecektir.</p>
            <Select value={reportCategory} onValueChange={setReportCategory}>
              <SelectTrigger className="rounded-xl border-emergency/50 ring-emergency/50 hover:ring-emergency/75">
                <SelectValue placeholder="Şikayet Nedeni Seç" />
              </SelectTrigger>
              <SelectContent>
                {reportCategories.map((c) => (
                  <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="destructive" className="w-full rounded-2xl p-3 border-muted bg-emergency text-white hover:bg-emergency/90 group hover:border-emergency/50 hover:shadow-lg hover:shadow-emergency/10 hover:-translate-y-0.5" onClick={handleSubmitReport} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Şikayet Et
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* PDR İÇİN KİMLİK TALEP MODALI */}
      <Dialog open={identityModalOpen} onOpenChange={setIdentityModalOpen}>
        <DialogContent className="rounded-2xl p-6 border-destructive/50 hover:shadow-lg hover:shadow-destructive/20 max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-destructive flex items-center gap-2">
              <UserSearch className="w-5 h-5" /> Kimlik Talebi Oluştur
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              Öğrencinin kendine veya başkasına zarar verme riski olduğunu düşünüyorsanız admin onayına kimlik ifşa talebi gönderebilirsiniz. 
            </p>
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground">Gerekçeniz (Zorunlu):</label>
              <textarea
                className="w-full rounded-xl border border-destructive/30 focus:border-destructive/70 focus:ring-1 focus:ring-destructive/50 bg-background p-3 text-sm resize-none h-28"
                placeholder="Örn: Öğrenci intihar imasında bulunmuş, acil müdahale gerekiyor..."
                value={identityReason}
                onChange={(e: any) => setIdentityReason(e.target.value)}
                disabled={isSubmitting}
              />
              <p className="text-[10px] text-right text-muted-foreground">{identityReason.length}/10 karakter</p>
            </div>
            
            <Button variant="destructive" className="w-full rounded-2xl p-3 border-muted font-bold hover:shadow-lg hover:-translate-y-0.5" onClick={handleSubmitIdentityRequest} disabled={isSubmitting || identityReason.length < 10}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Talebi Admine Gönder
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ADMİN İÇİN KİMLİK GÖRME MODALI (REVEAL) */}
      <Dialog open={revealModalOpen} onOpenChange={setRevealModalOpen}>
        <DialogContent className="rounded-2xl max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emergency">
              <ShieldAlert className="w-6 h-6" /> Kritik Kimlik Erişimi
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {!revealedStudent ? (
              <>
                <p className="text-sm text-muted-foreground">Bu işlem sistem tarafından <b>loglanacaktır</b>. Sadece ciddi durumlarda kullanın.</p>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase">Erişim Nedeni (Min 10 Karakter):</label>
                  <textarea
                    className="w-full rounded-xl border border-input bg-background p-3 text-sm h-28 focus:ring-2 focus:ring-emergency/50 outline-none resize-none"
                    placeholder="Örn: Ciddi ruh sağlığı endişesi nedeniyle müdahale gerekiyor..."
                    value={revealReason}
                    onChange={(e) => setRevealReason(e.target.value)}
                  />
                  <p className="text-right text-[10px] text-muted-foreground">{revealReason.length}/10 karakter</p>
                </div>
                <Button 
                  variant="destructive" className="w-full font-bold h-12 rounded-xl transition-transform active:scale-95"
                  disabled={revealReason.length < 10} onClick={handleRevealIdentity}
                >
                  Kimliği Görüntüle ve Logla
                </Button>
              </>
            ) : (
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-emergency/5 border-2 border-emergency/20 p-5 rounded-2xl space-y-4 shadow-inner">
                <div className="flex flex-col items-center justify-center gap-2 border-b border-emergency/20 pb-4">
                  <ShieldAlert className="w-8 h-8 text-emergency" />
                  <h3 className="font-bold text-emergency tracking-widest">ÖĞRENCİ KİMLİK KARTI</h3>
                </div>
                
                <div className="space-y-3 text-sm bg-background p-4 rounded-xl border border-emergency/10">
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Öğrenci ID:</span> <b className="font-mono">{revealedStudent.user_id}</b></div>
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Email:</span> <b>{revealedStudent.email}</b></div>
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Bölüm:</span> <b>{revealedStudent.department}</b></div>
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Sınıf:</span> <b>{revealedStudent.grade}. Sınıf</b></div>
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Sistemdeki Adı:</span> <b>{revealedStudent.anonymous_name}</b></div>
                </div>
                <Button variant="outline" className="w-full mt-2" onClick={() => setRevealModalOpen(false)}>Kapat</Button>
              </motion.div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* SİLME ONAY MODALI */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emergency font-display text-xl">
              <AlertTriangle className="w-6 h-6" />
              Duyuru Silinecek
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-muted-foreground">
              Bu duyuruyu kaldırmak istediğinize emin misiniz? Öğrenciler artık bu bilgilendirmeyi göremeyecek.
            </p>
          </div>
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)} className="rounded-xl border-border">
              İptal
            </Button>
            <Button onClick={executeDelete} className="rounded-xl bg-emergency text-white hover:bg-emergency/90">
              <Trash2 className="w-4 h-4 mr-2" />
              Evet, Sil
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Üst Başlık ve Yeni Gönderi Butonu */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl text-primary font-bold text-foreground">
            {isPdrOrAdmin ? "Forum Yönetimi" : "Anonim Destek Forumu"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {isPdrOrAdmin ? "Öğrencilere duyuru yapın veya soruları yönetin." : "Sorularını sor, deneyimlerini paylaş"}
          </p>
        </div>
        
        <Button onClick={() => setOpenAsk(true)} className="rounded-2xl p-3 border-muted bg-primary text-white hover:bg-primary/90 group hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 hover:scale-105">
          <Plus className="w-4 h-4 mr-1 transition-transform group-hover:scale-110" /> {isPdrOrAdmin ? "Gönderi / Duyuru" : "Soru Sor"}
        </Button>
        
        <Dialog open={openAsk} onOpenChange={(open) => { setOpenAsk(open); if(!open) { setIsAnnouncement(false); } }}>
          <DialogContent className="rounded-2xl">
            <DialogHeader>
              <DialogTitle className="font-display">{isPdrOrAdmin ? "Yeni Gönderi Oluştur" : "Yeni Soru Sor"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              
              {isPdrOrAdmin && (
                <div className="flex items-center justify-between p-3 bg-primary/5 rounded-xl border border-primary/20">
                  <div className="space-y-0.5">
                    <label className="text-sm font-bold text-primary flex items-center gap-2">
                      <Megaphone className="w-4 h-4" /> Duyuru Olarak Paylaş
                    </label>
                    <p className="text-[10px] text-muted-foreground">Bu seçenek gönderiyi en üste sabitler ve renkli gösterir.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAnnouncement(!isAnnouncement)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${isAnnouncement ? 'bg-primary' : 'bg-input'}`}
                  >
                    <span className={`pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform ${isAnnouncement ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
              )}

              {!isAnnouncement && (
                <Select value={newPostCategory} onValueChange={setNewPostCategory}>
                  <SelectTrigger className="rounded-xl border-primary/50 ring-primary/50 hover:ring-primary/75">
                    <SelectValue placeholder="Kategori seç" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.slice(1).map((c) => ( 
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              
              <textarea
                className="w-full rounded-xl border-primary/50 ring-primary/50 hover:ring-primary/75 border border-input bg-background p-3 text-sm resize-none h-32 focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder={isAnnouncement ? "Duyuru metnini buraya yazın..." : "Sorunuzu yazın (En az 10 karakter)..."}
                value={newPostContent}
                onChange={(e: any) => setNewPostContent(e.target.value)}
                disabled={isSubmitting}
              />
              
              {!isPdrOrAdmin && (
                <p className="text-xs text-muted-foreground">🔒 Kimliğin gizli kalacak. Sadece bölümün ve sınıfın görünecek.</p>
              )}
              
              <Button className="w-full rounded-2xl p-3 border-muted bg-primary text-white hover:bg-primary/90 group hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-0.5" onClick={handleCreatePost} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {isAnnouncement ? "Duyuruyu Yayınla" : "Gönder"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Arama ve Filtreleme */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="İçeriklerde ara..."
          className="pl-10 rounded-xl border-primary/50 ring-primary/50 hover:ring-primary/75"
          value={search}
          onChange={(e: any) => setSearch(e.target.value)}
        />
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex gap-2 flex-wrap">
          {categories.map((c) => (
            <button
              key={c.value}
              onClick={() => setSelectedCategory(c.value)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === c.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-[115px] text-left rounded-xl border-primary/20 ring-primary/50 hover:ring-primary/75 hover:border-primary/50 bg-background">
            <SelectValue placeholder="Sıralama" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="newest">En Yeni</SelectItem>
            <SelectItem value="popular">En Popüler</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Post Listesi */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : sortedAndGroupedPosts.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            {search || selectedCategory !== "all" 
              ? "Bu kriterlere uygun gönderi bulunamadı." 
              : "Henüz gönderi yok. İlk soran sen ol!"}
          </div>
        ) : (
          sortedAndGroupedPosts.map((post) => {
            const isDuyuru = post.is_pdr_announcement;
            
            // GÜVENLİK KİLİDİ: Adminlerin ve PDR'lerin içeriklerine dokunulamaz
            const isAuthorPdr = post.author_role === "pdr_uzmani" || post.author_role === "admin" || post.author_department?.includes("PDR") || post.author_department?.includes("Admin");
            const isOwnPost = currentUserId ? (String(post.user_id) === String(currentUserId) || String(post.author_id) === String(currentUserId)) : false;
            
            // GÖRÜNÜRLÜK KONTROLLERİ
            const canRequestIdentity = isPdrUzmani && !isOwnPost && !isAuthorPdr && !isDuyuru;
            const canRevealIdentity = isAdmin && !isOwnPost && !isAuthorPdr && !isDuyuru;
            const canReport = !isOwnPost && !isDuyuru && !isAuthorPdr;

            return (
              <motion.div
                key={post.id}
                className={`rounded-2xl p-5 transition-all ${
                  isDuyuru 
                    ? "bg-primary/10 border-2 border-primary shadow-lg shadow-primary/10" 
                    : "glass-card border-l-4 border-l-transparent hover:border-l-primary"
                }`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="flex items-start gap-4">
                  
                  {!isDuyuru && (
                    <div className="flex flex-col items-center gap-1">
                      <button 
                        onClick={() => handleUpvote(post.id)}
                        className={`transition-colors ${post.is_upvoted_by_user ? "text-primary" : "text-muted-foreground hover:text-primary"}`}
                      >
                      <ArrowUp className="w-5 h-5" fill="none" />
                      </button>
                      <span className={`text-sm font-bold ${post.is_upvoted_by_user ? "text-primary" : "text-foreground"}`}>
                        {post.upvote_count}
                      </span>
                    </div>
                  )}
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      {isDuyuru && (
                        <Badge className="bg-primary text-primary-foreground text-xs rounded-full flex items-center gap-1">
                          <Megaphone className="w-3 h-3" /> Duyuru
                        </Badge>
                      )}
                      
                      {!isDuyuru && post.category && (
                        <Badge variant="secondary" className="text-xs rounded-full">
                          {getCategoryLabel(post.category)}
                        </Badge>
                      )}
                    </div>
                    
                    <p className={`${isDuyuru ? "text-foreground font-semibold text-base" : "text-foreground"} leading-relaxed mb-3`}>
                      {post.content}
                    </p>
                    
                    <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                      <span className={`font-medium ${isDuyuru ? "text-primary font-bold" : "text-foreground/80"}`}>
                        {isDuyuru ? "Yetkili" : post.author_department}
                      </span>
                      <span>{formatTime(post.created_at)}</span>
                      
                      {!isDuyuru && (
                        <button 
                          onClick={() => openComments(post.id)}
                          className="flex items-center gap-1 hover:text-primary transition-colors"
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> {post.comment_count} Yorum
                        </button>
                      )}
                          
                      {canReport && (
                        <button 
                          onClick={() => openReport(post.id)}
                          className="flex items-center gap-1 hover:text-emergency transition-colors sm:ml-auto"
                        >
                          <Flag className="w-3.5 h-3.5" /> Bildir
                        </button>
                      )}

                      {/* PDR İÇİN KİMLİK TALEP BUTONU */}
                      {canRequestIdentity && (
                          <button 
                          onClick={() => openIdentityRequest(post.id)}
                          className="flex items-center gap-1 text-destructive/70 hover:text-destructive transition-colors ml-4 sm:ml-2 font-semibold"
                        >
                          <UserSearch className="w-3.5 h-3.5" />Kimlik Talep Et
                        </button>
                      )}

                      {/* ADMİN İÇİN DİREKT GÖR BUTONU */}
                      {canRevealIdentity && (
                          <button 
                          onClick={() => openRevealModal(post.id)}
                          className="flex items-center gap-1 text-emergency hover:text-red-700 transition-colors ml-4 sm:ml-2 font-bold"
                        >
                          <Eye className="w-3.5 h-3.5" /> Kimliği Gör
                        </button>
                      )}

                      {isPdrOrAdmin && isDuyuru && isOwnPost && (
                        <button 
                          onClick={() => openDeleteModal(post.id)}
                          className="flex items-center gap-1 hover:text-emergency transition-colors ml-auto text-emergency/70"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Sil
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}