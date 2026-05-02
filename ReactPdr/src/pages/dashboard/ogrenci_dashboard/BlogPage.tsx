import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BookOpen, 
  Calendar, 
  Tag, 
  ArrowLeft, 
  Loader2,
  SearchX
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Kategorilerimiz (Tümü seçeneği ile birlikte)
const categories = [
  "Tümü",
  "Sınav Stresi",
  "Kariyer Planlama",
  "Motivasyon",
  "İlişkiler",
  "Akademik Başarı",
  "Psikolojik Dayanıklılık"
];

export default function BlogPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("Tümü");
  
  // Makale okuma ekranı state'leri
  const [selectedPost, setSelectedPost] = useState<any | null>(null);
  const [isPostLoading, setIsPostLoading] = useState(false);

  const { toast } = useToast();

  // Tüm yayınlanmış yazıları çek
  const fetchPosts = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const response = await axios.get(`${apiUrl}/api/blog/posts?per_page=50`, config);
      setPosts(response.data.items || []);
    } catch (error) {
      toast({ title: "Bağlantı Hatası", description: "Yazılar yüklenemedi.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // Yazıya tıklandığında tam içeriği çek (Backend'de içerik detaya inince geliyor)
  const handleReadPost = async (id: number) => {
    setIsPostLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${apiUrl}/api/blog/posts/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedPost(response.data);
    } catch (error) {
      toast({ title: "Hata", description: "Yazı içeriği yüklenemedi.", variant: "destructive" });
    } finally {
      setIsPostLoading(false);
    }
  };

  // Kategorileri filtrele
  const filteredPosts = activeCategory === "Tümü" 
    ? posts 
    : posts.filter(post => post.category === activeCategory);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      
      {/* İÇERİK GEÇİŞLERİ İÇİN ANIMATE PRESENCE */}
      <AnimatePresence mode="wait">
        
        {/* LİSTE GÖRÜNÜMÜ */}
        {!selectedPost && (
          <motion.div 
            key="list"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            {/* BAŞLIK VE KATEGORİLER */}
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-4xl font-bold text-foreground">PDR Blog</h1>
                <p className="text-muted-foreground mt-2 text-lg">Kampüs yaşamı, psikoloji ve kişisel gelişim üzerine uzman yazıları.</p>
              </div>

              {/* Kategori Seçici (Yatay Scroll) */}
              <div className="flex overflow-x-auto pb-2 gap-2 scrollbar-hide">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                      activeCategory === category 
                        ? "bg-primary text-white shadow-lg shadow-primary/20" 
                        : "bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {/* YAZI LİSTESİ */}
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
                <p className="text-muted-foreground animate-pulse">İçerikler yükleniyor...</p>
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="text-center py-20 glass-card rounded-3xl border-dashed">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <SearchX className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Yazı Bulunamadı</h3>
                <p className="text-muted-foreground">Bu kategoride henüz yayınlanmış bir içerik yok.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPosts.map((post, index) => (
                  <motion.div 
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleReadPost(post.id)}
                    className="glass-card rounded-2xl p-6 flex flex-col justify-between cursor-pointer group hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 border border-transparent hover:border-primary/20"
                  >
                    <div>
                      <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 mb-4 transition-colors">
                        {post.category}
                      </Badge>
                      <h3 className="font-bold text-xl text-foreground line-clamp-3 group-hover:text-primary transition-colors">
                        {post.title}
                      </h3>
                    </div>
                    
                    <div className="mt-6 flex items-center justify-between text-xs text-muted-foreground border-t border-border/50 pt-4">
                      <div className="flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{post.author_label}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(post.published_at).toLocaleDateString("tr-TR")}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* OKUMA (DETAY) GÖRÜNÜMÜ */}
        {selectedPost && (
          <motion.div 
            key="detail"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="max-w-3xl mx-auto"
          >
            <Button 
              variant="ghost" 
              onClick={() => setSelectedPost(null)}
              className="mb-8 hover:bg-transparent hover:text-primary pl-0"
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Bloglara Dön
            </Button>

            {isPostLoading ? (
              <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
            ) : (
              <article className="space-y-8">
                {/* Meta Bilgiler */}
                <div className="space-y-4">
                  <Badge variant="outline" className="text-primary border-primary/30 px-3 py-1">
                    <Tag className="w-3 h-3 mr-2" />
                    {selectedPost.category}
                  </Badge>
                  <h1 className="text-3xl sm:text-5xl font-display font-bold text-foreground leading-tight">
                    {selectedPost.title}
                  </h1>
                  
                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground border-b border-border pb-6 pt-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <BookOpen className="w-4 h-4 text-primary" />
                      </div>
                      <span className="font-medium text-foreground">{selectedPost.author_label}</span>
                    </div>
                    <span>•</span>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(selectedPost.published_at).toLocaleDateString("tr-TR", { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>
                  </div>
                </div>

                {/* İçerik */}
                {/* whitespace-pre-wrap sayesinde backend'den gelen paragraf boşlukları (\n) korunur */}
                <div className="prose prose-neutral dark:prose-invert max-w-none text-foreground/90 text-lg leading-relaxed whitespace-pre-wrap">
                  {selectedPost.content}
                </div>
              </article>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}