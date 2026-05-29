import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search, ArrowUp, MessageSquare, Flag, Plus, Loader2, Send, Megaphone,
  Trash2, AlertTriangle, UserSearch, Eye, ShieldAlert
} from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import axios from "axios";
import { useToast } from "@/hooks/use-toast";

import Avatar from "@/components/Avatar";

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

  // PDR KIMLIK TALEP
  const [identityModalOpen, setIdentityModalOpen] = useState(false);
  const [identityPostId, setIdentityPostId] = useState<number | null>(null);
  const [identityCommentId, setIdentityCommentId] = useState<number | null>(null);
  const [identityReason, setIdentityReason] = useState("");

  // ADMIN REVEAL
  const [revealModalOpen, setRevealModalOpen] = useState(false);
  const [revealPostId, setRevealPostId] = useState<number | null>(null);
  const [revealCommentId, setRevealCommentId] = useState<number | null>(null);
  const [revealReason, setRevealReason] = useState("");
  const [revealedStudent, setRevealedStudent] = useState<any>(null);

  // Admin genel post silme
  const [adminDeleteModalOpen, setAdminDeleteModalOpen] = useState(false);
  const [adminPostToDelete, setAdminPostToDelete] = useState<number | null>(null);
    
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
      if (selectedCategory !== "all") url += `&category=${selectedCategory}`;
      if (search.trim() !== "") url += `&search=${search}`;
      if (sortBy === "popular") url += `&sort=popular`;

      const response = await axios.get(url, config);
      setPosts(response.data.items || []);
    } catch (error) {
      console.error("Forum verileri çekilemedi:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchPosts(); }, 300);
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
      if (!isAnnouncement) payload.category = newPostCategory;

      await axios.post(`${apiUrl}/api/forum/posts`, payload, config);

      toast({ description: isAnnouncement ? "Duyuru başarıyla paylaşıldı!" : "Gönderi başarıyla paylaşıldı!" });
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

      setPosts(posts.map(p => p.id === postId
        ? { ...p, upvote_count: response.data.upvote_count, is_upvoted_by_user: response.data.upvoted }
        : p
      ));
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

      toast({ description: "Yorum eklendi!" });
    } catch (error: any) {
      toast({ description: error.response?.data?.error || "Yorum gönderilemedi", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- ŞIKAYET ---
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
      toast({ description: response.data.message });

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

  // --- DUYURU SIL ---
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

  // --- PDR KIMLIK TALEP ---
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
      toast({ description: response.data.message });
      setIdentityModalOpen(false);
    } catch (error: any) {
      toast({ description: error.response?.data?.error || "Talep oluşturulamadı.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- ADMIN REVEAL ---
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

  const openAdminDeleteModal = (postId: number) => {
  setAdminPostToDelete(postId);
  setAdminDeleteModalOpen(true);
};

const executeAdminDelete = async () => {
  if (!adminPostToDelete) return;
  try {
    const token = localStorage.getItem("token");
    await axios.delete(`${apiUrl}/api/admin/posts/${adminPostToDelete}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setPosts(posts.filter(p => p.id !== adminPostToDelete));
    toast({ description: "Gönderi silindi." });
  } catch (error: any) {
    toast({
      description: error.response?.data?.error || "Silme başarısız.",
      variant: "destructive"
    });
  } finally {
    setAdminDeleteModalOpen(false);
    setAdminPostToDelete(null);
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
    <div className="max-w-4xl mx-auto space-y-6">

      {/* YORUMLAR MODALI */}
      <Dialog open={commentModalOpen} onOpenChange={setCommentModalOpen}>
        <DialogContent className="rounded-3xl p-6 border-primary/50 hover:shadow-lg hover:shadow-primary/20 max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="font-display text-primary text-xl">Yorumlar</DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto pr-2 space-y-4 my-2 custom-scrollbar">
            {isLoadingComments ? (
              <div className="flex justify-center py-6"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
            ) : activePostDetails ? (
              <>
                {/* AKTIF POST */}
                <div className={`glass-card rounded-2xl p-6 ${activePostDetails.is_pdr_announcement ? "border-2 border-primary bg-primary/5" : "hover:border-primary/50"}`}>
                  {activePostDetails.is_pdr_announcement && (
                    <Badge className="bg-primary text-white mb-3">📢 Duyuru</Badge>
                  )}
                  <p className="text-sm text-foreground mb-3">{activePostDetails.content}</p>

                  <div className="flex items-center gap-2">
                    <Avatar avatarId={activePostDetails.author_avatar_id} size="xs" />
                    <span className={`text-xs font-bold ${activePostDetails.is_pdr_announcement ? "text-primary" : "text-muted-foreground"}`}>
                      {activePostDetails.author_department || "Yetkili"}
                    </span>
                  </div>
                </div>

                {/* YORUMLAR */}
                <div className="space-y-3 mt-4">
                  {activePostDetails.comments.length === 0 ? (
                    <p className="text-center text-sm text-muted-foreground py-4">Henüz yorum yok. İlk yorumu sen yap!</p>
                  ) : (
                    activePostDetails.comments.map((comment: any) => {
                      const isCommentAuthorPdr = comment.author_role === "pdr_uzmani" || comment.author_role === "admin" || comment.author_department?.includes("PDR");
                      const isOwnComment = currentUserId ? String(comment.author_id) === String(currentUserId) : false;

                      const canRequestCommentIdentity = isPdrUzmani && !isOwnComment && !isCommentAuthorPdr;
                      const canRevealCommentIdentity = isAdmin && !isOwnComment && !isCommentAuthorPdr;

                      return (
                        <div key={comment.id} className="glass-card rounded-2xl p-4 hover:border-primary/50 bg-background border border-border">
                          <p className="text-sm text-foreground mb-3">{comment.content}</p>

                          <div className="flex justify-between items-center text-[10px] text-muted-foreground mt-2 gap-2 flex-wrap">
                            <div className="flex items-center gap-2">
                              <Avatar avatarId={comment.author_avatar_id} size="xs" />
                              <span className={`font-medium ${isCommentAuthorPdr ? "text-primary font-bold" : "text-primary/80"}`}>
                                {isCommentAuthorPdr ? `🛡️ ${comment.author_department || "Yetkili"}` : comment.author_department}
                              </span>
                              <span>{formatTime(comment.created_at)}</span>
                            </div>

                            <div className="flex items-center gap-2 ml-auto">
                              {canRequestCommentIdentity && (
                                <button
                                  onClick={() => openIdentityRequest(activePostDetails.id, comment.id, comment.content)}
                                  className="flex items-center gap-1.5 text-orange-500 hover:text-orange-600 hover:bg-orange-50 px-2 py-1 rounded-lg transition-colors font-medium text-xs"
                                >
                                  <UserSearch className="w-4 h-4" /> Kimlik Talep Et
                                </button>
                              )}

                              {canRevealCommentIdentity && (
                                <button
                                  onClick={() => openRevealModal(activePostDetails.id, comment.id, comment.content)}
                                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-emergency hover:text-white hover:bg-emergency transition-all duration-200 border border-transparent hover:border-emergency text-[10px] font-bold"
                                >
                                  <Eye className="w-3.5 h-3.5" /> Kimliği Gör
                                </button>
                              )}
                            </div>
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

          <div className="flex items-center gap-2 pt-4 border-t border-border mt-auto">
            <Input
              placeholder={isPdrOrAdmin ? "Yetkili olarak yorum yap..." : "Yorumunu yaz..."}
              value={newComment}
              onChange={(e: any) => setNewComment(e.target.value)}
              disabled={isSubmitting || isLoadingComments}
              className="rounded-2xl ring-primary/50 border-primary/50 hover:ring-primary/75 h-12"
              onKeyDown={(e: any) => { if(e.key === 'Enter') handleSendComment() }}
            />
            <Button onClick={handleSendComment} disabled={!newComment.trim() || isSubmitting || isLoadingComments} className="hover:scale-105 transition-transform rounded-2xl h-12 px-5 shadow-md shadow-primary/20">
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ŞIKAYET MODALI */}
      <Dialog open={reportModalOpen} onOpenChange={setReportModalOpen}>
        <DialogContent className="rounded-3xl p-6 border-emergency/50 hover:shadow-lg hover:shadow-emergency/20 max-w-sm">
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

      {/* PDR KIMLIK TALEP MODALI */}
      <Dialog open={identityModalOpen} onOpenChange={setIdentityModalOpen}>
        <DialogContent className="rounded-3xl max-w-md border-0 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-orange-600 flex items-center gap-2 text-xl">
              <UserSearch className="w-6 h-6" /> Kimlik Talebi Oluştur
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-5 py-2">
            <div className="bg-orange-500/10 p-4 rounded-2xl border border-orange-500/20 text-sm text-orange-700 font-medium leading-relaxed">
              Öğrencinin kendine veya başkasına zarar verme riski olduğunu düşünüyorsanız admin onayına kimlik ifşa talebi gönderebilirsiniz.
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase">Gerekçeniz (Zorunlu):</label>
              <textarea
                className="w-full rounded-2xl border border-border bg-muted/30 p-4 text-sm resize-none min-h-[120px] focus:ring-2 focus:ring-orange-500/50 focus:bg-background outline-none transition-all"
                placeholder="Örn: Öğrenci intihar imasında bulunmuş, acil müdahale gerekiyor..."
                value={identityReason}
                onChange={(e: any) => setIdentityReason(e.target.value)}
                disabled={isSubmitting}
              />
              <p className="text-[10px] text-right text-muted-foreground font-medium">{identityReason.length}/10 karakter</p>
            </div>

            <div className="flex gap-3 mt-2">
              <Button variant="outline" className="flex-1 rounded-2xl h-12" onClick={() => setIdentityModalOpen(false)}>
                İptal
              </Button>
              <Button 
                className="flex-1 rounded-2xl h-12 font-bold bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-500/20 transition-transform active:scale-95 disabled:opacity-50" 
                onClick={handleSubmitIdentityRequest} 
                disabled={isSubmitting || identityReason.length < 10}
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Talebi Gönder
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ADMIN POST SILME MODALI */}
      <Dialog open={adminDeleteModalOpen} onOpenChange={setAdminDeleteModalOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emergency font-display text-xl">
              <AlertTriangle className="w-6 h-6" />
              Gönderiyi Sil
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-muted-foreground">
              Bu gönderiyi <b>kalıcı olarak</b> silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
            </p>
          </div>
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="outline" onClick={() => setAdminDeleteModalOpen(false)} className="rounded-xl">
              İptal
            </Button>
            <Button onClick={executeAdminDelete} className="rounded-xl bg-emergency text-white hover:bg-emergency/90">
              <Trash2 className="w-4 h-4 mr-2" />
              Kalıcı Sil
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ADMIN KIMLIK GORME MODALI */}
      <Dialog open={revealModalOpen} onOpenChange={setRevealModalOpen}>
        <DialogContent className="rounded-3xl max-w-md border-0 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emergency text-xl font-display">
              <ShieldAlert className="w-6 h-6" /> Kritik Kimlik Erişimi
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-5 py-2">
            {!revealedStudent ? (
              <>
                <div className="bg-emergency/10 p-4 rounded-2xl border border-emergency/20 text-sm text-emergency font-medium leading-relaxed">
                  <b>Dikkat:</b> Bu işlem sistem tarafından anında loglanacaktır. Lütfen sadece ciddi acil durumlarda kullanın.
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-muted-foreground">Erişim Nedeni (Min 10 Karakter):</label>
                  <textarea
                    className="w-full rounded-2xl border border-border bg-muted/30 p-4 text-sm min-h-[120px] focus:ring-2 focus:ring-emergency/50 focus:bg-background outline-none resize-none transition-all"
                    placeholder="Örn: Ciddi ruh sağlığı endişesi nedeniyle müdahale gerekiyor..."
                    value={revealReason}
                    onChange={(e) => setRevealReason(e.target.value)}
                  />
                  <p className="text-right text-[10px] text-muted-foreground font-medium">{revealReason.length}/10 karakter</p>
                </div>
                <div className="flex gap-3 mt-2">
                  <Button variant="outline" className="flex-1 rounded-2xl h-12" onClick={() => setRevealModalOpen(false)}>İptal</Button>
                  <Button
                    className="flex-[2] font-bold h-12 rounded-2xl bg-emergency hover:bg-red-700 text-white shadow-lg shadow-emergency/20 transition-transform active:scale-95 disabled:opacity-50"
                    disabled={revealReason.length < 10} onClick={handleRevealIdentity}
                  >
                    Görüntüle ve Logla
                  </Button>
                </div>
              </>
            ) : (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-b from-background to-emergency/5 p-6 rounded-3xl border border-emergency/20 space-y-5">
                <div className="text-center">
                  <div className="w-16 h-16 bg-emergency/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Eye className="w-8 h-8 text-emergency" />
                  </div>
                  <h3 className="font-bold text-lg text-foreground">Öğrenci Kimliği</h3>
                </div>
                
                {/* YENİ TASARIM: Tek kolon, taşmaları önleyen (break-words) yapı */}
                <div className="flex flex-col gap-4 text-sm bg-background/80 p-5 rounded-2xl border border-emergency/10 shadow-inner">
                   <div className="flex flex-col"><span className="text-[10px] text-muted-foreground uppercase font-bold">Öğrenci ID</span><span className="font-mono font-bold text-base text-primary">#{revealedStudent.user_id}</span></div>
                   <div className="flex flex-col"><span className="text-[10px] text-muted-foreground uppercase font-bold">Arel E-Posta</span><span className="font-bold text-base break-words">{revealedStudent.email}</span></div>
                   <div className="flex flex-col"><span className="text-[10px] text-muted-foreground uppercase font-bold">Bölüm</span><span className="font-bold break-words leading-tight">{revealedStudent.department}</span></div>
                   
                   <div className="flex justify-between items-center pt-3 border-t border-border/50">
                      <div className="flex flex-col"><span className="text-[10px] text-muted-foreground uppercase font-bold">Sınıf</span><span className="font-bold">{revealedStudent.grade}. Sınıf</span></div>
                      <div className="flex flex-col text-right"><span className="text-[10px] text-muted-foreground uppercase font-bold">Sistemdeki Adı</span><span className="font-bold">{revealedStudent.anonymous_name}</span></div>
                   </div>
                </div>
                
                <Button className="w-full rounded-2xl h-12 mt-2 bg-foreground text-background hover:bg-foreground/90 font-bold transition-transform active:scale-95" onClick={() => setRevealModalOpen(false)}>
                  Kimliği Kapat
                </Button>
              </motion.div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* SILME ONAY MODALI */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl">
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

      {/* UST BASLIK */}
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
          <DialogContent className="rounded-3xl">
            <DialogHeader>
              <DialogTitle className="font-display text-xl">{isPdrOrAdmin ? "Yeni Gönderi Oluştur" : "Yeni Soru Sor"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">

              {isPdrOrAdmin && (
                <div className="flex items-center justify-between p-4 bg-primary/5 rounded-2xl border border-primary/20">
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
                  <SelectTrigger className="rounded-2xl border-primary/50 ring-primary/50 hover:ring-primary/75 h-12">
                    <SelectValue placeholder="Kategori seç" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    {categories.slice(1).map((c) => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              <textarea
                className="w-full rounded-2xl border-primary/50 ring-primary/50 hover:ring-primary/75 border border-input bg-background p-4 text-sm resize-none h-32 focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder={isAnnouncement ? "Duyuru metnini buraya yazın..." : "Sorunuzu yazın (En az 10 karakter)..."}
                value={newPostContent}
                onChange={(e: any) => setNewPostContent(e.target.value)}
                disabled={isSubmitting}
              />

              {!isPdrOrAdmin && (
                <p className="text-xs text-muted-foreground pl-1">🔒 Kimliğin gizli kalacak. Sadece bölümün görünecek.</p>
              )}

              <Button className="w-full rounded-2xl h-12 font-bold bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20 transition-transform hover:-translate-y-0.5" onClick={handleCreatePost} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {isAnnouncement ? "Duyuruyu Yayınla" : "Gönder"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* ARAMA */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="İçeriklerde ara..."
          className="pl-12 rounded-2xl border-primary/50 ring-primary/50 hover:ring-primary/75 h-12"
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
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                selectedCategory === c.value
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-[130px] text-left rounded-2xl border-primary/20 ring-primary/50 hover:ring-primary/75 hover:border-primary/50 bg-background font-semibold">
            <SelectValue placeholder="Sıralama" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="newest">En Yeni</SelectItem>
            <SelectItem value="popular">En Popüler</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* POST LISTESI */}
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
            const isAuthorPdr = post.author_role === "pdr_uzmani" || post.author_role === "admin" || post.author_department?.includes("PDR") || post.author_department?.includes("Admin");
            const isOwnPost = currentUserId ? (String(post.user_id) === String(currentUserId) || String(post.author_id) === String(currentUserId)) : false;

            const canRequestIdentity = isPdrUzmani && !isOwnPost && !isAuthorPdr && !isDuyuru;
            const canRevealIdentity = isAdmin && !isOwnPost && !isAuthorPdr && !isDuyuru;
            const canReport = !isOwnPost && !isDuyuru && !isAuthorPdr;

            return (
              <motion.div
                key={post.id}
                className={`rounded-3xl p-6 transition-all ${
                  isDuyuru
                    ? "bg-primary/10 border-2 border-primary shadow-lg shadow-primary/10"
                    : "glass-card border-l-4 border-l-transparent hover:border-l-primary"
                }`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="flex items-start gap-4">

                  {!isDuyuru && (
                    <div className="flex flex-col items-center gap-1 mt-1">
                      <button
                        onClick={() => handleUpvote(post.id)}
                        className={`transition-all hover:scale-110 active:scale-95 ${post.is_upvoted_by_user ? "text-primary" : "text-muted-foreground hover:text-primary"}`}
                      >
                        <ArrowUp className="w-5 h-5" strokeWidth={post.is_upvoted_by_user ? 3 : 2} />
                      </button>
                      <span className={`text-sm font-bold ${post.is_upvoted_by_user ? "text-primary" : "text-foreground"}`}>
                        {post.upvote_count}
                      </span>
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      {isDuyuru && (
                        <Badge className="bg-primary text-primary-foreground text-xs rounded-full flex items-center gap-1 shadow-sm">
                          <Megaphone className="w-3 h-3" /> Duyuru
                        </Badge>
                      )}

                      {!isDuyuru && post.category && (
                        <Badge variant="secondary" className="text-[10px] uppercase font-bold tracking-wider rounded-full bg-primary/10 text-primary border-none">
                          {getCategoryLabel(post.category)}
                        </Badge>
                      )}
                    </div>

                    <p className={`${isDuyuru ? "text-foreground font-semibold text-base" : "text-foreground"} leading-relaxed mb-4`}>
                      {post.content}
                    </p>

                    {/* YENİDEN DÜZENLENEN META SATIRI */}
                    <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground flex-wrap pt-3 border-t border-border/50">
                      
                      {/* SOL TARAF: Avatar, Tarih, Yorum */}
                      <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center gap-2">
                          <Avatar avatarId={post.author_avatar_id} size="xs" />
                          <span className={`font-medium ${isDuyuru ? "text-primary font-bold" : "text-foreground/80"}`}>
                            {post.author_department || "Yetkili"}
                          </span>
                        </div>
                        <span>{formatTime(post.created_at)}</span>

                        {!isDuyuru && (
                          <button
                            onClick={() => openComments(post.id)}
                            className="flex items-center gap-1.5 hover:text-primary transition-colors font-medium"
                          >
                            <MessageSquare className="w-3.5 h-3.5" /> {post.comment_count} Yorum
                          </button>
                        )}
                      </div>

                      {/* SAĞ TARAF: Bildir, Kimlik Talep, Kimliği Gör, Sil */}
                      <div className="flex items-center gap-2 sm:gap-3 ml-auto">
                        {canReport && (
                          <button
                            onClick={() => openReport(post.id)}
                            className="flex items-center gap-1.5 hover:text-emergency transition-colors font-medium"
                          >
                            <Flag className="w-3.5 h-3.5" /> Bildir
                          </button>
                        )}

                        {canRequestIdentity && (
                          <button
                            onClick={() => openIdentityRequest(post.id)}
                            className="flex items-center gap-1.5 text-orange-500 hover:text-orange-600 hover:bg-orange-50 px-2 py-1 rounded-lg transition-colors font-medium text-xs"
                          >
                            <UserSearch className="w-4 h-4" /> Kimlik Talep Et
                          </button>
                        )}

                        {canRevealIdentity && (
                          <button
                            onClick={() => openRevealModal(post.id)}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-emergency hover:text-white hover:bg-emergency transition-all duration-200 border border-transparent hover:border-emergency text-[10px] font-bold"
                          >
                            <Eye className="w-3.5 h-3.5" /> Kimliği Gör
                          </button>
                        )}

                            {/* Admin: her postu silebilir */}
                            {isAdmin && (
                              <button
                                onClick={() => openAdminDeleteModal(post.id)}
                                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-emergency hover:text-white hover:bg-emergency transition-all duration-200 border border-transparent hover:border-emergency text-[10px] font-bold ml-auto"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Postu Sil
                              </button>
                            )}

                        {isPdrOrAdmin && isDuyuru && isOwnPost && (
                          <button
                            onClick={() => openDeleteModal(post.id)}
                            className="flex items-center gap-1.5 hover:text-emergency transition-colors text-emergency/70 font-semibold"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Sil
                          </button>
                        )}
                      </div>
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