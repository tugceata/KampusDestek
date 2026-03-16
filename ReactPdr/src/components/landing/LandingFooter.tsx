import { Heart } from "lucide-react";

export function LandingFooter() {
  return (
    <footer className="py-12 px-4 border-t border-border bg-muted/30">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Heart className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-lg text-foreground">KampüsDestek</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Üniversite öğrencileri için anonim akran destek platformu.
            </p>
          </div>
          <div>
            <h4 className="font-display font-bold text-foreground mb-3">Hızlı Bağlantılar</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Hakkımızda</li>
              <li>Blog</li>
              <li>Gizlilik Politikası</li>
              <li>Kullanım Şartları</li>
            </ul>
          </div>
          <div>
            <h4 className="font-display font-bold text-foreground mb-3">Destek</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>📞 112 </li>
              <li>📞 Arel PDR Birimi (Hafta içi mesai saatleri için geçerlidir.)</li>
              <li>PDR Müdürü Yeliz ARDA 08508502735/1082 yelizarda@arel.edu.tr</li>
              <li>PDR Uzm. Yrd. Pelin ÇEKİÇ 08508502735/1146 pelincekic@arel.edu.tr</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border pt-6">
          <p className="text-xs text-muted-foreground text-center leading-relaxed">
            ⚠️ Bu platform profesyonel psikolojik destek yerine geçmez. Acil durumlarda 182 ALO Sosyal Destek hattını arayınız.
          </p>
          <p className="text-xs text-muted-foreground text-center mt-2">
            © 2026 KampüsDestek. Tüm hakları saklıdır.
          </p>
        </div>
      </div>
    </footer>
  );
}
