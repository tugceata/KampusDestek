import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  Edit, 
  Trash2, 
  FileText, 
  Globe, 
  Loader2, 
  Save,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  BookOpen,
  Tag
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Blog Kategorileri
const blogCategories = [
  "Sınav Stresi",
  "Kariyer Planlama",
  "Motivasyon",
  "İlişkiler",
  "Akademik Başarı",
  "Psikolojik Dayanıklılık"
];

export default function PdrBlogManager() {
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Ana Form Modal State'leri
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingPostId, setEditingPostId] = useState<number | null>(null);

  // Silme (Pop-up) Modal State'leri
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState<number | null>(null);

  // PREVIEW (Önizleme) State'leri
  const [previewPost, setPreviewPost] = useState<any | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  // Form State'leri
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [content, setContent] = useState("");
  // Güvenlik için default olarak Taslak (false) başlasın
  const [isPublished, setIsPublished] = useState(false); 

  const { toast } = useToast();

  const fetchPosts = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const response = await axios.get(`${apiUrl}/api/blog/posts?per_page=50`, config);
      setPosts(response.data.items || []);
    } catch (error) {
      toast({ title: "Hata", description: "Blog yazıları çekilemedi.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const openModal = async (post: any = null) => {
    if (post) {
      setEditingPostId(post.id);
      setTitle(post.title);
      setCategory(post.category);
      setIsPublished(post.is_published);
      
      if (post.content) {
        setContent(post.content);
        setIsModalOpen(true);
      } else {
        await fetchSinglePost(post.id, "edit");
      }
    } else {
      setEditingPostId(null);
      setTitle("");
      setCategory("");
      setContent("");
      setIsPublished(false); // Yeni yazılar hep taslak olarak başlasın
      setIsModalOpen(true);
    }
  };

  const fetchSinglePost = async (id: number, action: "edit" | "preview") => {
    if (action === "preview") setIsPreviewLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${apiUrl}/api/blog/posts/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (action === "edit") {
        setContent(response.data.content);
        setIsModalOpen(true);
      } else if (action === "preview") {
        setPreviewPost(response.data);
      }
    } catch (error) {
      toast({ title: "Hata", description: "Yazı içeriği çekilemedi.", variant: "destructive" });
    } finally {
      if (action === "preview") setIsPreviewLoading(false);
    }
  };

  const handleSave = async () => {
    if (!title || !category || !content) {
      toast({ description: "Lütfen başlık, kategori ve içeriği doldurun.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const payload = { title, category, content, is_published: isPublished };

      if (editingPostId) {
        await axios.put(`${apiUrl}/api/blog/posts/${editingPostId}`, payload, config);
        toast({ description: "Blog yazısı güncellendi!" });
        if (previewPost && previewPost.id === editingPostId) {
          setPreviewPost({ ...previewPost, title, category, content, is_published: isPublished });
        }
      } else {
        await axios.post(`${apiUrl}/api/blog/posts`, payload, config);
        toast({ description: "Yeni blog yazısı oluşturuldu!" });
      }
      
      setIsModalOpen(false);
      fetchPosts();
    } catch (error: any) {
      toast({ title: "Hata", description: error.response?.data?.error || "Kaydedilemedi.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = (id: number) => {
    setPostToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const executeDelete = async () => {
    if (!postToDelete) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${apiUrl}/api/blog/posts/${postToDelete}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast({ description: "Blog yazısı başarıyla silindi." });
      setPosts(posts.filter(p => p.id !== postToDelete));
      if (previewPost?.id === postToDelete) setPreviewPost(null);
    } catch (error) {
      toast({ description: "Silme işlemi başarısız.", variant: "destructive" });
    } finally {
      setIsDeleteModalOpen(false);
      setPostToDelete(null);
    }
  };

  // Tarih renderlama için güvenli yardımcı fonksiyon
  const renderDate = (post: any) => {
    if (post.is_published && post.published_at) {
      return `Yayınlanma: ${new Date(post.published_at).toLocaleDateString("tr-TR")}`;
    }
    if (post.created_at) {
      return `Oluşturulma: ${new Date(post.created_at).toLocaleDateString("tr-TR")}`;
    }
    return "Taslak Aşamasında"; // Backend tarih göndermezse çökmesini engeller
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 relative">
      <AnimatePresence mode="wait">
        
        {/* === LİSTE GÖRÜNÜMÜ === */}
        {!previewPost && (
          <motion.div 
            key="list"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-6">
              <div>
                <h1 className="font-display text-3xl font-bold text-primary">Blog Yönetimi</h1>
                <p className="text-muted-foreground text-sm mt-1">Öğrenciler için bilgilendirici içerikler oluşturun.</p>
              </div>
              <Button onClick={() => openModal()} className="bg-primary text-primary-foreground rounded-xl hover:scale-105 transition-transform shadow-lg shadow-primary/20">
                <Plus className="w-4 h-4 mr-2" /> Yeni Yazı Ekle
              </Button>
            </div>

            {isLoading || isPreviewLoading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <p className="text-muted-foreground animate-pulse text-sm">Yükleniyor...</p>
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-20 glass-card rounded-2xl border-dashed">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium text-foreground">Henüz blog yazısı yok</h3>
                <p className="text-muted-foreground text-sm mt-1">İlk içeriğini oluşturmak için yukarıdaki butonu kullan.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {posts.map((post) => (
                  <motion.div 
                    key={post.id} 
                    onClick={() => fetchSinglePost(post.id, "preview")} 
                    className={`glass-card rounded-2xl p-5 flex flex-col justify-between group transition-all duration-300 cursor-pointer ${
                      post.is_published 
                        ? "hover:border-primary/50 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5" 
                        : "opacity-60 hover:opacity-100 bg-muted/30 border-dashed grayscale-[0.2]"
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant="outline" className="text-xs bg-background/50">{post.category}</Badge>
                        {post.is_published ? (
                          <Badge className="bg-green-500/15 text-green-600 hover:bg-green-500/20"><Globe className="w-3 h-3 mr-1" /> Yayında</Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-muted text-muted-foreground border-dashed"><FileText className="w-3 h-3 mr-1" /> Taslak</Badge>
                        )}
                      </div>
                      <h3 className={`font-bold text-lg line-clamp-2 mt-2 group-hover:text-primary transition-colors ${!post.is_published && "text-muted-foreground"}`}>{post.title}</h3>
                      <p className="text-xs text-muted-foreground mt-2">{renderDate(post)}</p>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-6 pt-4 border-t border-border/50">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={(e) => { e.stopPropagation(); openModal(post); }} 
                        className="flex-1 hover:bg-primary/10 hover:text-primary"
                      >
                        <Edit className="w-4 h-4 mr-2" /> Düzenle
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={(e) => { e.stopPropagation(); confirmDelete(post.id); }} 
                        className="flex-1 hover:bg-emergency/10 hover:text-emergency text-muted-foreground"
                      >
                        <Trash2 className="w-4 h-4 mr-2" /> Sil
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* === PREVIEW (ÖĞRENCİ GÖZÜNDEN OKUMA) GÖRÜNÜMÜ === */}
        {previewPost && (
          <motion.div 
            key="preview"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="max-w-3xl mx-auto"
          >
            {/* Üst Navigasyon ve Düzenle Butonu */}
            <div className="flex items-center justify-between border-b border-border pb-4 mb-8">
              <Button variant="ghost" onClick={() => setPreviewPost(null)} className="hover:bg-transparent hover:text-primary pl-0">
                <ArrowLeft className="w-4 h-4 mr-2" /> Listeye Dön
              </Button>
              <div className="flex items-center gap-3">
                {!previewPost.is_published && (
                  <Badge variant="secondary" className="border-dashed bg-muted text-muted-foreground"><FileText className="w-3 h-3 mr-1" /> Taslak Önizlemesi</Badge>
                )}
                <Button onClick={() => openModal(previewPost)} className="bg-primary text-white rounded-xl shadow-lg shadow-primary/20">
                  <Edit className="w-4 h-4 mr-2" /> Düzenle
                </Button>
              </div>
            </div>

            {/* İçerik (Öğrenci Sayfasıyla Birebir Aynı Tasarım) */}
            <article className="space-y-8">
              <div className="space-y-4">
                <Badge variant="outline" className="text-primary border-primary/30 px-3 py-1">
                  <Tag className="w-3 h-3 mr-2" />
                  {previewPost.category}
                </Badge>
                <h1 className="text-3xl sm:text-5xl font-display font-bold text-foreground leading-tight">
                  {previewPost.title}
                </h1>
                
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground border-b border-border pb-6 pt-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <BookOpen className="w-4 h-4 text-primary" />
                    </div>
                    <span className="font-medium text-foreground">{previewPost.author_label || "PDR Uzmanı"}</span>
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{renderDate(previewPost).replace("Yayınlanma: ", "").replace("Oluşturulma: ", "")}</span>
                  </div>
                </div>
              </div>

              <div className="prose prose-neutral dark:prose-invert max-w-none text-foreground/90 text-lg leading-relaxed whitespace-pre-wrap">
                {previewPost.content}
              </div>
            </article>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ekleme/Düzenleme Modalı */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">{editingPostId ? "Yazıyı Düzenle" : "Yeni Blog Yazısı"}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Başlık (Maks 200 Karakter)</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} placeholder="Örn: Sınav Kaygısıyla Baş Etmenin 5 Yolu" className="rounded-xl"/>
            </div>

            <div className="space-y-2">
              <Label>Kategori</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="rounded-xl"><SelectValue placeholder="Kategori seçin" /></SelectTrigger>
                <SelectContent>{blogCategories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>İçerik</Label>
              <textarea value={content} onChange={(e) => setContent(e.target.value)} className="w-full min-h-[200px] rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-y" placeholder="Blog yazınızın içeriğini buraya girin..."/>
            </div>

            <div className="flex items-center justify-between p-4 bg-muted rounded-xl">
              <div className="space-y-0.5">
                <Label className="text-base font-semibold">Yayın Durumu</Label>
                <p className="text-xs text-muted-foreground">Kapalıysa taslak olarak kalır, öğrenciler göremez.</p>
              </div>
              <Switch checked={isPublished} onCheckedChange={setIsPublished} />
            </div>

            <Button onClick={handleSave} disabled={isSubmitting} className="w-full rounded-xl py-6 mt-4">
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
              {editingPostId ? "Değişiklikleri Kaydet" : "Blog Yazısını Oluştur"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* SİLME ONAY MODALI */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emergency font-display text-xl">
              <AlertTriangle className="w-6 h-6" />
              Kalıcı Olarak Silinecek
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-muted-foreground">
              Bu blog yazısını silmek istediğinize emin misiniz? Bu işlem geri alınamaz ve içerik sistemden tamamen kaldırılır.
            </p>
          </div>
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)} className="rounded-xl border-border">
              İptal
            </Button>
            <Button onClick={executeDelete} className="rounded-xl bg-emergency text-white hover:bg-emergency/90">
              <Trash2 className="w-4 h-4 mr-2" />
              Evet, Sil
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}