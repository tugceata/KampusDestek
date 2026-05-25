import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Heart, Users, MessageCircle, Sparkles } from "lucide-react";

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
      {/* İnce Izgara (Grid) ve Dekoratif Işıklar */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:24px_24px]" />
      <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 w-[800px] h-[800px] bg-primary/5 dark:bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[600px] h-[600px] bg-primary/5 dark:bg-primary/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="container mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">

          {/* SOL KOLON - Vurgu Metinleri ve Butonlar */}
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
              <Button variant="hero" size="lg" className="h-14 px-8 text-lg rounded-2xl shadow-lg shadow-primary/25 hover:scale-105 transition-transform" asChild>
                <Link to="/kayit">Arel Mail ile Kayıt Ol</Link>
              </Button>
              <Button variant="hero-outline" size="lg" className="h-14 px-8 text-lg rounded-2xl bg-white/50 dark:bg-card/50 backdrop-blur-sm hover:shadow-lg hover:shadow-primary/25 hover:-translate-y-1 dark:hover:shadow-primary/20 hover:-translate-y-1" asChild>
                <Link to="/giris">Giriş Yap</Link>
              </Button>
            </motion.div>

            {/* İkonlu Özellik Listesi (Yatay Bar Şeklinde) */}
            <motion.div variants={itemVariants} className="flex items-center gap-6 mt-12 text-muted-foreground border-t border-border/50 dark:border-border pt-8 max-w-md">
              <div className="flex flex-col gap-1">
                <Heart className="w-5 h-5 text-rose-500 dark:text-rose-400 mb-1" />
                <span className="text-sm font-semibold text-foreground">Anonim Kimliksiz Paylaşım</span>
              </div>
              <div className="w-px h-10 bg-border/50 dark:bg-border" />
              <div className="flex flex-col gap-1">
                <Users className="w-5 h-5 text-blue-500 dark:text-blue-400 mb-1" />
                <span className="text-sm font-semibold text-foreground">Akran Öğrenci Ağı</span>
              </div>
              <div className="w-px h-10 bg-border/50 dark:bg-border" />
              <div className="flex flex-col gap-1">
                <Shield className="w-5 h-5 text-emerald-500 dark:text-emerald-400 mb-1" />
                <span className="text-sm font-semibold text-foreground">Uzman PDR Erişimi</span>
              </div>
            </motion.div>
          </motion.div>

          {/* SAĞ KOLON - Dinamik Topluluk Kartları (Mock UI) */}
          <div className="relative hidden lg:block h-[500px] w-full">
            
            {/* 1. Anonim Öğrenci Kartı */}
            <motion.div
              initial={{ opacity: 0, x: 50, y: -20 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, type: "spring" }}
              className="absolute top-10 right-10 w-80 bg-white/80 dark:bg-card/80 backdrop-blur-md border border-white/40 dark:border-border/50 p-5 rounded-2xl shadow-xl shadow-purple-900/5 dark:shadow-none z-20 hover:-translate-y-2 transition-transform cursor-default"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-rose-100 dark:bg-rose-500/20 flex items-center justify-center">
                  <span className="text-rose-500 dark:text-rose-400 text-xs font-bold">A</span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">Anonim Öğrenci</p>
                  <p className="text-[10px] text-muted-foreground">2 saat önce</p>
                </div>
              </div>
              <p className="text-sm text-foreground/80 dark:text-foreground/90 mb-4 font-medium">
                "Vize haftası stresini nasıl yönetiyorsunuz? Kendimi çok tükenmiş hissediyorum..."
              </p>
              <div className="flex gap-3">
                <span className="inline-flex items-center gap-1 text-xs text-primary bg-primary/10 px-2 py-1 rounded-md font-medium">
                  <Heart className="w-3 h-3" /> 24 Destek
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-secondary/10 dark:bg-muted px-2 py-1 rounded-md">
                  <MessageCircle className="w-3 h-3" /> 8 Yanıt
                </span>
              </div>
            </motion.div>

            {/* 2. PDR Uzmanı Yanıt Kartı */}
            <motion.div
              initial={{ opacity: 0, x: 50, y: 20 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6, type: "spring" }}
              className="absolute top-[220px] right-[25%] w-[340px] bg-white/95 dark:bg-card/95 backdrop-blur-md border border-emerald-100 dark:border-emerald-500/20 p-5 rounded-2xl shadow-2xl shadow-primary/10 dark:shadow-none z-30 hover:-translate-y-2 transition-transform cursor-default"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center">
                  <span className="text-emerald-500 dark:text-emerald-400 text-xs font-bold">P</span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">PDR Uzmanı</p>
                  <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    <Shield className="w-3 h-3" /> Doğrulanmış Uzman
                  </p>
                </div>
              </div>
              <p className="text-sm text-foreground/80 dark:text-foreground/90">
                "Tükenmişlik hissi bu dönemde çok normal. Çarşamba günü düzenleyeceğimiz stres yönetimi atölyesine katılmak ister misin? Yalnız değilsin."
              </p>
            </motion.div>

            {/* Kartların Arkasındaki Parlama Efekti */}
            <div className="absolute top-1/2 right-[20%] -translate-y-1/2 w-[350px] h-[350px] bg-gradient-to-br from-primary/20 to-purple-400/20 dark:from-primary/10 dark:to-purple-500/10 rounded-full blur-3xl -z-10 animate-pulse" />
          </div>

        </div>
      </div>
    </section>
  );
}