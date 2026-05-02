import { useState, useEffect } from "react";
import axios from "axios";
import { Plus, Edit, Trash2, Save, Loader2, MessageCircleHeart, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function PdrMotivationManager() {
  const [messages, setMessages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Ekleme/Düzenleme Modal State'leri
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [messageText, setMessageText] = useState("");
  const [sortOrder, setSortOrder] = useState<number>(1);
  
  // YENİ: Silme (Pop-up) Modal State'leri
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState<number | null>(null);

  const { toast } = useToast();

  const fetchMessages = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${apiUrl}/api/motivation/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(response.data.messages || []);
    } catch (error) {
      toast({ title: "Bağlantı Hatası", description: "Mesajlar yüklenemedi.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { 
    fetchMessages(); 
  }, []);

  const openModal = (msg: any = null) => {
    if (msg) {
      setEditingId(msg.id);
      setMessageText(msg.message);
      setSortOrder(msg.sort_order);
    } else {
      setEditingId(null);
      setMessageText("");
      setSortOrder(messages.length > 0 ? Math.max(...messages.map(m => m.sort_order)) + 1 : 1);
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!messageText.trim()) {
      toast({ description: "Mesaj içeriği boş olamaz.", variant: "destructive" });
      return;
    }
    
    if (messageText.length > 300) {
      toast({ description: "Mesaj en fazla 300 karakter olabilir.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const payload = { message: messageText, sort_order: sortOrder };
      
      if (editingId) {
        await axios.put(`${apiUrl}/api/motivation/${editingId}`, payload, { 
          headers: { Authorization: `Bearer ${token}` } 
        });
        toast({ description: "Mesaj başarıyla güncellendi." });
      } else {
        await axios.post(`${apiUrl}/api/motivation/`, payload, { 
          headers: { Authorization: `Bearer ${token}` } 
        });
        toast({ description: "Yeni motivasyon mesajı eklendi." });
      }
      
      setIsModalOpen(false);
      fetchMessages();
    } catch (error: any) {
      toast({ 
        title: "Kayıt Hatası", 
        description: error.response?.data?.error || "Mesaj kaydedilemedi. Sıra numarasının çakışmadığından emin olun.", 
        variant: "destructive" 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // YENİ: Silme Butonuna Basınca Çalışan (Modali Açan) Fonksiyon
  const confirmDelete = (id: number) => {
    setMessageToDelete(id);
    setIsDeleteModalOpen(true);
  };

  // YENİ: Modalda "Evet, Sil" Denilince Çalışan Asıl Silme Fonksiyonu
  const executeDelete = async () => {
    if (!messageToDelete) return;
    
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${apiUrl}/api/motivation/${messageToDelete}`, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      
      setMessages(messages.filter(m => m.id !== messageToDelete));
      toast({ description: "Mesaj başarıyla silindi." });
    } catch (error) {
      toast({ description: "Silme işlemi başarısız oldu.", variant: "destructive" });
    } finally {
      setIsDeleteModalOpen(false);
      setMessageToDelete(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Üst Kısım */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary">Motivasyon Yönetimi</h1>
          <p className="text-muted-foreground text-sm mt-1">Öğrenci ana sayfasında dönecek günlük mesajları düzenleyin.</p>
        </div>
        <Button onClick={() => openModal()} className="bg-primary text-primary-foreground rounded-xl shadow-lg shadow-primary/20 hover:scale-105 transition-transform">
          <Plus className="w-4 h-4 mr-2" /> Yeni Mesaj Ekle
        </Button>
      </div>

      {/* Mesaj Listesi */}
      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : messages.length === 0 ? (
        <div className="text-center py-20 glass-card rounded-2xl border-dashed">
          <MessageCircleHeart className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium text-foreground">Henüz mesaj yok</h3>
          <p className="text-muted-foreground text-sm mt-1">Öğrencilere ilham vermek için ilk mesajını ekle.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className="glass-card p-5 flex flex-col justify-between rounded-2xl group hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10 transition-all hover:-translate-y-1"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="bg-primary/10 text-primary px-3 py-1 rounded-lg text-xs font-bold font-mono">
                    Sıra: {msg.sort_order}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(msg.created_at).toLocaleDateString("tr-TR")}
                  </span>
                </div>
                <p className="text-foreground font-medium italic text-sm leading-relaxed line-clamp-4">
                  "{msg.message}"
                </p>
              </div>
              
              <div className="flex gap-2 mt-6 pt-4 border-t border-border/50">
                <Button variant="ghost" size="sm" className="flex-1 hover:bg-primary/10 hover:text-primary" onClick={() => openModal(msg)}>
                  <Edit className="w-4 h-4 mr-2" /> Düzenle
                </Button>
                {/* Değişen Kısım: confirmDelete çağrılıyor */}
                <Button variant="ghost" size="sm" className="flex-1 hover:bg-emergency/10 hover:text-emergency text-muted-foreground" onClick={() => confirmDelete(msg.id)}>
                  <Trash2 className="w-4 h-4 mr-2" /> Sil
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Ekleme/Düzenleme Modalı */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              {editingId ? "Mesajı Düzenle" : "Yeni Motivasyon Mesajı"}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-5 py-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-semibold text-foreground">Motivasyon Mesajı</label>
                <span className={`text-xs font-mono ${messageText.length >= 300 ? 'text-emergency font-bold' : 'text-muted-foreground'}`}>
                  {messageText.length}/300
                </span>
              </div>
              <textarea 
                value={messageText} 
                onChange={(e) => setMessageText(e.target.value)} 
                placeholder="Öğrenci bugün uygulamaya girdiğinde ne görsün?..." 
                maxLength={300} 
                className="w-full min-h-[120px] rounded-xl border border-input bg-background px-3 py-3 text-sm resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50" 
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Gösterim Sırası</label>
              <p className="text-[10px] text-muted-foreground mb-2">Bu numara, mesajın kaçıncı sırada gösterileceğini belirler. (Çakışmamasına dikkat edin)</p>
              <input 
                type="number" 
                value={sortOrder} 
                onChange={(e) => setSortOrder(parseInt(e.target.value) || 1)} 
                min="1"
                className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              />
            </div>

            <Button onClick={handleSave} disabled={isSubmitting} className="w-full rounded-xl py-6 mt-4 shadow-lg shadow-primary/20">
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
              {editingId ? "Değişiklikleri Kaydet" : "Mesajı Ekle"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* YENİ: SİLME ONAY MODALI */}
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
              Bu motivasyon mesajını silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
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