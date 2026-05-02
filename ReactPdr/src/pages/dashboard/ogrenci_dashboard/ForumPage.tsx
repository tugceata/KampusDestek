import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, ArrowUp, MessageSquare, Flag, Plus, Loader2, Send } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  return date.toLocaleDateString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};

export default function ForumPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");
  // SİHİRLİ DOKUNUŞ 1: Sıralama State'i eklendi
  const [sortBy, setSortBy] = useState("newest");
  
  const [openAsk, setOpenAsk] = useState(false);
  const [newPostCategory, setNewPostCategory] = useState("");
  const [newPostContent, setNewPostContent] = useState("");

  const [commentModalOpen, setCommentModalOpen] = useState(false);
  const [activePostDetails, setActivePostDetails] = useState<any>(null);
  const [newComment, setNewComment] = useState("");
  const [isLoadingComments, setIsLoadingComments] = useState(false);

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportPostId, setReportPostId] = useState<number | null>(null);
  const [reportCategory, setReportCategory] = useState("");

  const { toast } = useToast();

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
    if (!newPostCategory || !newPostContent.trim()) {
      toast({ description: "Lütfen kategori seçin ve içeriği doldurun.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      await axios.post(
        `${apiUrl}/api/forum/posts`,
        { category: newPostCategory, content: newPostContent },
        config
      );

      toast({ description: "Sorun başarıyla paylaşıldı!", variant: "default" });
      
      setOpenAsk(false);
      setNewPostCategory("");
      setNewPostContent("");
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

      const response = await axios.post(
        `${apiUrl}/api/forum/posts/${reportPostId}/report`, 
        { category: reportCategory }, 
        config
      );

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

  const getCategoryLabel = (val: string) => {
    const found = categories.find(c => c.value === val);
    return found ? found.label : val;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      <Dialog open={commentModalOpen} onOpenChange={setCommentModalOpen}>
        <DialogContent className="rounded-2xl p-6 border-primary/50 hover:shadow-lg hover:shadow-primary/20">
          <DialogHeader>
            <DialogTitle className="font-display text-primary">Yorumlar</DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-4 my-2 custom-scrollbar">
            {isLoadingComments ? (
              <div className="flex justify-center py-6"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
            ) : activePostDetails ? (
              <>
                <div className="glass-card rounded-2xl p-6 hover:border-primary/50">
                  <p className="text-sm text-foreground mb-2">{activePostDetails.content}</p>
                  <span className="text-xs text-muted-foreground">{activePostDetails.author_department}</span>
                </div>
                
                <div className="space-y-3 mt-4">
                  {activePostDetails.comments.length === 0 ? (
                    <p className="text-center text-sm text-muted-foreground py-4">Henüz yorum yok. İlk yorumu sen yap!</p>
                  ) : (
                    activePostDetails.comments.map((comment: any) => (
                      <div key={comment.id} className="<glass-card rounded-2xl p-3 hover:border-primary/50 bg-background border border-border >">
                        <p className="text-sm text-foreground mb-1">{comment.content}</p>
                        <div className="flex justify-between items-center text-[10px] text-muted-foreground">
                          <span className="font-medium text-primary/80">{comment.author_department}</span>
                          <span>{formatTime(comment.created_at)}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            ) : (
              <p className="text-center text-sm text-muted-foreground">İçerik bulunamadı.</p>
            )}
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-border">
            <Input
              placeholder="Yorumunu yaz..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              disabled={isSubmitting || isLoadingComments}
              className="rounded-2xl ring-primary/50 border-primary/50 hover:ring-primary/75"
              onKeyDown={(e) => { if(e.key === 'Enter') handleSendComment() }}
            />
            <Button onClick={handleSendComment} disabled={!newComment.trim() || isSubmitting || isLoadingComments} className="hover:scale-110 rounded-xl px-3">
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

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

      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl text-primary font-bold text-foreground">Anonim Destek Forumu</h1>
          <p className="text-muted-foreground text-sm">Sorularını sor, deneyimlerini paylaş</p>
        </div>
        <Dialog open={openAsk} onOpenChange={setOpenAsk}>
          <DialogTrigger asChild>
            <Button variant="hero" className=" rounded-2xl p-3 border-muted bg-primary text-white hover:bg-primary/90 group hover:border-primary/50 hover:shadow-lg hover:shadow-primry/10 hover:scale-105">
              <Plus className="w-4 h-4 mr-1 hover:scale-10" /> Soru Sor
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-2xl">
            <DialogHeader>
              <DialogTitle className="font-display">Yeni Soru Sor</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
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
              <textarea
                className="w-full rounded-xl border-primary/50 ring-primary/50 hover:ring-primary/75 border border-input bg-background p-3 text-sm resize-none h-32 focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Sorunuzu yazın (En az 10 karakter)..."
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                disabled={isSubmitting}
              />
              <p className="text-xs text-muted-foreground">🔒 Kimliğin gizli kalacak. Sadece bölümün ve sınıfın görünecek.</p>
              <Button variant="hero" className="w-full rounded-2xl p-3 border-muted bg-primary text-white hover:bg-primary/90 group hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-0.5" onClick={handleCreatePost} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Gönder
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="İçeriklerde ara..."
          className="pl-10 rounded-xl border-primary/50 ring-primary/50 hover:ring-primary/75"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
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
          <SelectTrigger className="w-[115x] text-left rounded-xl border-primary/20 ring-primary/50 hover:ring-primary/75 hover:border-primary/50 bg-background">
            <SelectValue placeholder="Sıralama" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="newest">En Yeni</SelectItem>
            <SelectItem value="popular">En Popüler</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            {search || selectedCategory !== "all" 
              ? "Bu kriterlere uygun gönderi bulunamadı." 
              : "Henüz gönderi yok. İlk soran sen ol!"}
          </div>
        ) : (
          posts.map((post) => (
            <motion.div
              key={post.id}
              className={`glass-card rounded-2xl p-5 ${post.author_department.includes("PDR") ? "border-l-4 border-l-primary" : ""}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex items-start gap-4">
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
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" className="text-xs rounded-full">
                      {getCategoryLabel(post.category)}
                    </Badge>
                    {post.author_department.includes("PDR") && <Badge className="bg-primary/15 text-primary text-xs rounded-full">PDR</Badge>}
                  </div>
                  <p className="text-foreground leading-relaxed mb-3">{post.content}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground/80">{post.author_department}</span>
                    <span>{formatTime(post.created_at)}</span>
                    
                    <button 
                      onClick={() => openComments(post.id)}
                      className="flex items-center gap-1 hover:text-primary transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> {post.comment_count} Yorum
                    </button>
                    
                    <button 
                      onClick={() => openReport(post.id)}
                      className="flex items-center gap-1 hover:text-emergency transition-colors ml-auto"
                    >
                      <Flag className="w-3.5 h-3.5" /> Bildir
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}