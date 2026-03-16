import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, ArrowUp, MessageSquare, Flag, Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const categories = ["Tümü", "Sınav Stresi", "Kariyer", "Uyum", "Motivasyon", "İlişkiler", "Akademik Destek"];

const mockPosts = [
  {
    id: 1,
    content: "Sınav haftasında uyuyamıyorum, çok stres altındayım. Benzer durumda olan var mı?",
    category: "Sınav Stresi",
    author: "Psikoloji · 3. Sınıf",
    upvotes: 24,
    comments: 8,
    time: "2 saat önce",
    isPdr: false,
  },
  {
    id: 2,
    content: "Staj bulamama korkusu beni çok etkiliyor. Sektörde deneyim olmadan nasıl iş bulacağım?",
    category: "Kariyer",
    author: "Bilgisayar Müh. · 4. Sınıf",
    upvotes: 31,
    comments: 12,
    time: "5 saat önce",
    isPdr: false,
  },
  {
    id: 3,
    content: "Sınav kaygısıyla başa çıkmak için en etkili yöntemlerden biri 'aşamalı gevşeme' tekniğidir. İşte adım adım nasıl yapılacağı...",
    category: "Sınav Stresi",
    author: "PDR Uzmanı",
    upvotes: 56,
    comments: 15,
    time: "1 gün önce",
    isPdr: true,
  },
  {
    id: 4,
    content: "Yurtta oda arkadaşımla sürekli tartışıyoruz. Nasıl bir çözüm bulabilirim?",
    category: "Uyum",
    author: "Hemşirelik · 1. Sınıf",
    upvotes: 18,
    comments: 6,
    time: "3 saat önce",
    isPdr: false,
  },
];

export default function ForumPage() {
  const [selectedCategory, setSelectedCategory] = useState("Tümü");
  const [search, setSearch] = useState("");
  const [openAsk, setOpenAsk] = useState(false);

  const filtered = mockPosts.filter(
    (p) =>
      (selectedCategory === "Tümü" || p.category === selectedCategory) &&
      (search === "" || p.content.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Anonim Destek Forumu</h1>
          <p className="text-muted-foreground text-sm">Sorularını sor, deneyimlerini paylaş</p>
        </div>
        <Dialog open={openAsk} onOpenChange={setOpenAsk}>
          <DialogTrigger asChild>
            <Button variant="hero">
              <Plus className="w-4 h-4 mr-1" /> Soru Sor
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-2xl">
            <DialogHeader>
              <DialogTitle className="font-display">Yeni Soru Sor</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Select>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Kategori seç" />
                </SelectTrigger>
                <SelectContent>
                  {categories.slice(1).map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <textarea
                className="w-full rounded-xl border border-input bg-background p-3 text-sm resize-none h-32 focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Sorunuzu yazın..."
              />
              <p className="text-xs text-muted-foreground">🔒 Kimliğin gizli kalacak. Sadece bölümün ve sınıfın görünecek.</p>
              <Button variant="hero" className="w-full" onClick={() => setOpenAsk(false)}>
                Gönder
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search & Filters */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Ara..."
          className="pl-10 rounded-xl"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="flex gap-2 flex-wrap">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setSelectedCategory(c)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              selectedCategory === c
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Posts */}
      <div className="space-y-4">
        {filtered.map((post) => (
          <motion.div
            key={post.id}
            className={`glass-card rounded-2xl p-5 ${post.isPdr ? "border-l-4 border-l-primary" : ""}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-start gap-4">
              <div className="flex flex-col items-center gap-1">
                <button className="text-muted-foreground hover:text-primary transition-colors">
                  <ArrowUp className="w-5 h-5" />
                </button>
                <span className="text-sm font-bold text-foreground">{post.upvotes}</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary" className="text-xs rounded-full">{post.category}</Badge>
                  {post.isPdr && <Badge className="bg-primary/15 text-primary text-xs rounded-full">PDR</Badge>}
                </div>
                <p className="text-foreground leading-relaxed mb-3">{post.content}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>{post.author}</span>
                  <span>{post.time}</span>
                  <button className="flex items-center gap-1 hover:text-foreground transition-colors">
                    <MessageSquare className="w-3.5 h-3.5" /> {post.comments}
                  </button>
                  <button className="flex items-center gap-1 hover:text-emergency transition-colors ml-auto">
                    <Flag className="w-3.5 h-3.5" /> Bildir
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
