import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Heart, Users } from "lucide-react";

export function LandingHero() {
  return (
    <section className="relative pt-32 pb-20 px-4 bg-purple-50 overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />

      <div className="container mx-auto relative z-10">
        <motion.div
          className="max-w-3xl mx-auto text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Shield className="w-4 h-4" />
            %100 Anonim & Güvenli
          </motion.div>

          <h1 className="font-display text-4xl md:text-6xl font-extrabold text-foreground leading-tight mb-6">
            Yalnız Değilsin.{" "}
            <span className="text-gradient-primary">KampüsDestek</span>{" "}
            Yanında.
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Üniversite hayatında zorlandığın anlar olabilir. KampüsDestek ile
            anonim olarak destek al, deneyimlerini paylaş ve kampüs topluluğunun
            gücünü hisset.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button variant="hero" size="lg" className=" px-8 py-6 text-lg group hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-1" asChild>
              <Link to="/kayit">Arel Mail ile Kayıt Ol</Link>
            </Button>
            <Button variant="hero-outline" size="lg" className=" px-8 py-6 text-lg group hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-1" asChild>
              <Link to="/giris">Giriş Yap</Link>
            </Button>
          </div>

          <div className="flex items-center justify-center gap-8 mt-12 text-muted-foreground">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium">Anonim Destek</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium">Akran Desteği</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium">PDR Erişimi</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
