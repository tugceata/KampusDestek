import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Heart, Users, MessageSquare, Sparkles, ArrowUp, Flag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Avatar from "@/components/Avatar";

export function LandingHero() {
  // Animasyon varyantları (Kademeli yüklenme için)
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  return (
    <section className="relative min-h-[90vh] flex items-center pt-24 pb-20 px-4 overflow-hidden bg-gradient-to-br from-purple-50 via-white to-purple-50/50 dark:from-background dark:via-background dark:to-muted/30">
      {/* İnce Izgara ve Işıklar */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:24px_24px]" />
      <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 w-[800px] h-[800px] bg-primary/5 dark:bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[600px] h-[600px] bg-primary/5 dark:bg-primary/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="container mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">

          {/* SOL KOLON */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="max-w-2xl text-left"
          >
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-card border border-primary/10 dark:border-border shadow-sm text-primary text-sm font-semibold mb-6">
              <Sparkles className="w-4 h-4" />
              <span>Güvenli & %100 Anonim Alan</span>
            </motion.div>

            <motion.h1 variants={itemVariants} className="font-display text-5xl md:text-6xl lg:text-7xl font-extrabold text-foreground leading-[1.1] mb-6 tracking-tight">
              Yalnız <br />Değilsin. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600 dark:to-primary/70">
                KampüsDestek
              </span>{" "}
              Yanında.
            </motion.h1>

            <motion.p variants={itemVariants} className="text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed max-w-lg">
              Üniversite hayatında zorlandığın anlar olabilir. Anonim olarak destek al, deneyimlerini paylaş ve kampüs topluluğunun gücünü hisset.
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-start gap-4">
              <Button variant="hero" size="lg" className="w-full sm:w-auto h-14 px-8 text-lg rounded-2xl shadow-lg shadow-primary/25 hover:scale-105 transition-transform" asChild>
                <Link to="/kayit">Arel Mail ile Kayıt Ol</Link>
              </Button>
              <Button variant="hero-outline" size="lg" className="w-full sm:w-auto h-14 px-8 text-lg rounded-2xl bg-white/50 dark:bg-card/50 backdrop-blur-sm hover:shadow-lg hover:shadow-primary/25 hover:-translate-y-1 dark:hover:shadow-primary/20 transition-transform" asChild>
                <Link to="/giris">Giriş Yap</Link>
              </Button>
            </motion.div>

            {/* YENİ: Mobilde taşmaması için flex-wrap eklendi, dik çizgiler (w-px) mobilde gizlendi (hidden sm:block) */}
            <motion.div variants={itemVariants} className="flex flex-wrap sm:flex-nowrap items-center gap-4 sm:gap-6 mt-12 text-muted-foreground border-t border-border/50 dark:border-border pt-8 max-w-md">
              <div className="flex flex-col gap-1 w-[45%] sm:w-auto">
                <Heart className="w-5 h-5 text-rose-500 dark:text-rose-400 mb-1" />
                <span className="text-xs sm:text-sm font-semibold text-foreground">Anonim Kimliksiz Paylaşım</span>
              </div>
              <div className="hidden sm:block w-px h-10 bg-border/50 dark:bg-border" />
              <div className="flex flex-col gap-1 w-[45%] sm:w-auto">
                <Users className="w-5 h-5 text-blue-500 dark:text-blue-400 mb-1" />
                <span className="text-xs sm:text-sm font-semibold text-foreground">Akran Öğrenci Ağı</span>
              </div>
              <div className="hidden sm:block w-px h-10 bg-border/50 dark:bg-border" />
              <div className="flex flex-col gap-1 w-full sm:w-auto mt-2 sm:mt-0">
                <Shield className="w-5 h-5 text-emerald-500 dark:text-emerald-400 mb-1" />
                <span className="text-xs sm:text-sm font-semibold text-foreground">Uzman PDR Erişimi</span>
              </div>
            </motion.div>
          </motion.div>

          {/* SAĞ KOLON - Dinamik Topluluk Kartları (Mobilde Alt Alta, Masaüstünde Üst Üste) */}
          <div className="relative flex flex-col gap-6 mt-12 lg:mt-0 lg:block lg:h-[500px] w-full">
            
            {/* 1. Gönderi Kartı: Sınav Stresi */}
            {/* YENİ: w-[520px] -> w-full lg:w-[520px], absolute -> relative lg:absolute */}
            <motion.div
              initial={{ opacity: 0, x: 50, y: -20 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, type: "spring" }}
              className="relative lg:absolute lg:top-4 lg:right-2 w-full lg:w-[520px] glass-card border-l-4 border-l-primary bg-white/95 dark:bg-card/95 rounded-2xl p-4 sm:p-6 shadow-xl hover:shadow-2xl hover:-translate-y-2 hover:scale-[1.02] transition-all duration-300 shadow-purple-900/5 dark:shadow-none z-20 cursor-default"
            >
              <div className="flex items-start gap-3 sm:gap-4">
                {/* Sol Taraf: Oy */}
                <div className="flex flex-col items-center gap-1 mt-1 shrink-0">
                  <div className="text-primary"><ArrowUp className="w-4 h-4 sm:w-5 sm:h-5" /></div>
                  <span className="text-xs sm:text-sm font-bold text-primary">12</span>
                </div>
                
                {/* Sağ Taraf: İçerik */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 sm:mb-3 flex-wrap">
                    <Badge variant="secondary" className="text-[10px] sm:text-xs rounded-full bg-primary/10 text-primary border-none hover:bg-secondary/25">Sınav Stresi</Badge>
                  </div>
                  
                  <p className="text-foreground leading-relaxed mb-4 text-sm sm:text-[15px]">
                    Vize haftası geldi çattı ama hiçbir konuyu yetiştiremedim. Ders çalışmak için masaya oturuyorum ama 10 dakika sonra yoğun bir kaygı basıyor. Benim gibi hisseden var mı?
                  </p>
                  
                  <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground flex-wrap pt-3 border-t border-border/50"></div>

                  {/* Meta Satırı */}
                  <div className="flex items-center flex-wrap gap-y-2 text-xs sm:text-[13px] text-muted-foreground mt-2">
                    <div className="flex items-center">
                      <Avatar avatarId="slayer" size="xs" />
                      <span className="font-medium text-foreground/80 ml-2">Psikoloji</span>
                    </div>
                    <span className="ml-auto sm:ml-3">12 Kas 21:53</span>
                    
                    <div className="flex items-center gap-1.5 ml-0 sm:ml-4 mt-2 sm:mt-0">
                      <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span className="font-medium">8 Yorum</span>
                    </div>

                    <div className="flex items-center gap-1.5 ml-auto mt-2 sm:mt-0">
                      <Flag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span className="font-medium">Bildir</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* 2. Gönderi Kartı: Motivasyon */}
            {/* YENİ: w-[520px] -> w-full lg:w-[520px], absolute -> relative lg:absolute */}
            <motion.div
              initial={{ opacity: 0, x: 50, y: 20 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6, type: "spring" }}
              className="relative lg:absolute lg:top-[250px] lg:right-[10%] w-full lg:w-[520px] glass-card border-l-4 border-l-transparent bg-white/95 dark:bg-card/95 rounded-2xl p-4 sm:p-6 shadow-xl hover:shadow-2xl hover:-translate-y-2 hover:scale-[1.02] transition-all duration-300 shadow-primary/5 dark:shadow-none z-30 cursor-default"
            >
              <div className="flex items-start gap-3 sm:gap-4">
                {/* Sol Taraf: Oy */}
                <div className="flex flex-col items-center gap-1 mt-1 shrink-0">
                  <div className="text-primary"><ArrowUp className="w-4 h-4 sm:w-5 sm:h-5" /></div>
                  <span className="text-xs sm:text-sm font-bold text-primary">1</span>
                </div>
                
                {/* Sağ Taraf: İçerik */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 sm:mb-3 flex-wrap">
                    <Badge variant="secondary" className="text-[10px] sm:text-xs rounded-full bg-primary/10 text-primary border-none hover:bg-secondary/25">Motivasyon</Badge>
                  </div>
                  
                  <p className="text-foreground leading-relaxed mb-4 text-sm sm:text-[15px]">
                    Dün gece tam pes edip projeyi bırakmayı düşünüyordum ama sabah kalkıp tekrar denedim ve sonunda hatayı çözdüm! Bazen sadece derin bir nefes alıp baştan başlamak yetiyormuş.
                  </p>
                  
                  <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground flex-wrap pt-3 border-t border-border/50"></div>

                  {/* Meta Satırı */}
                  <div className="flex items-center flex-wrap gap-y-2 text-xs sm:text-[13px] text-muted-foreground mt-2">
                    <div className="flex items-center">
                      <Avatar avatarId="darth-vader" size="xs" /> 
                      <span className="font-medium text-foreground/80 ml-2">Bilg. Müh.</span>
                    </div>
                    <span className="ml-auto sm:ml-3">24 Nis 14:13</span>
                    
                    <div className="flex items-center gap-1.5 ml-0 sm:ml-4 mt-2 sm:mt-0">
                      <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span className="font-medium">2 Yorum</span>
                    </div>

                    <div className="flex items-center gap-1.5 ml-auto mt-2 sm:mt-0">
                      <Flag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span className="font-medium">Bildir</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Kartların Arkasındaki Parlama Efekti (Mobilde ortalanması için left-1/2 eklendi) */}
            <div className="absolute top-1/2 left-1/2 lg:left-auto lg:right-[20%] -translate-x-1/2 lg:-translate-x-0 -translate-y-1/2 w-[300px] h-[300px] sm:w-[350px] sm:h-[350px] bg-gradient-to-br from-primary/20 to-purple-400/20 dark:from-primary/10 dark:to-purple-500/10 rounded-full blur-3xl -z-10 animate-pulse pointer-events-none" />
          </div>

        </div>
      </div>
    </section>
  );
}