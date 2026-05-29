import { useState } from "react";
import { Heart, AlertTriangle, ChevronDown, Phone, Mail } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface QuickLink {
  id: number;
  title: string;
  content: string;
}

const quickLinks: QuickLink[] = [
  {
    id: 1,
    title: "Biz Kimiz?",
    content: "KampüsDestek, öğrencilerin zorluklarla tek başına mücadele etmemesi için kurulmuş, üniversiteliler için bir akran dayanışma topluluğudur."
  },
  {
    id: 2,
    title: "Verilerin Nasıl Korunuyor?",
    content: "Paylaşımların %100 anonimdir. Okul mailin sadece öğrenci olduğunu doğrulamak için kullanılır, yazdıklarınla veya profilinle gerekli izinler olmadan eşleştirilmez."
  },
  {
    id: 3,
    title: "Topluluk Kurallarımız",
    content: "Burada yargılamak, zorbalık veya nefret söylemi yoktur. Amacımız birbirimizi dinlemek, anlamak ve güvenli bir alan yaratmaktır."
  }
];

export function LandingFooter() {
  const [openLink, setOpenLink] = useState<number | null>(null);

  const toggleLink = (id: number) => {
    setOpenLink((prev) => (prev === id ? null : id));
  };

  return (
    <footer className="bg-[#0f172a] text-slate-300 py-16 px-6 border-t border-slate-800">
      <div className="container mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-16">
          
          {/* 1. Sütun: Marka ve Logo */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-semibold text-xl text-white">KampüsDestek</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400 max-w-sm">
              Bu bir akran desteği platformudur. Seni anlayan birilerinin olduğunu bilmen için tasarlandı.
            </p>
          </div>

          {/* 2. Sütun: Merak Edilenler (Sade Accordion) */}
          <div className="lg:col-span-4">
            <h4 className="text-white font-bold mb-6 italic tracking-tight">Merak Edilenler</h4>
            <div className="space-y-1">
              {quickLinks.map((link) => (
                <div key={link.id} className="border-b border-slate-800/60 last:border-0 pb-1">
                  <button
                    onClick={() => toggleLink(link.id)}
                    className="w-full flex items-center justify-between text-left text-sm font-medium text-slate-300 hover:text-white transition-colors py-3"
                  >
                    <span>{link.title}</span>
                    <motion.div animate={{ rotate: openLink === link.id ? 180 : 0 }}>
                      <ChevronDown className="w-4 h-4 text-slate-500" />
                    </motion.div>
                  </button>
                  <AnimatePresence>
                    {openLink === link.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <p className="text-sm text-slate-400 leading-relaxed pb-4 pt-1">
                          {link.content}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Sütun: Acil Durum Paneli */}
          <div className="lg:col-span-4">
            <div className="bg-slate-800/30 p-6 rounded-2xl border border-slate-700/50">
              <h4 className="text-yellow-500 font-semibold mb-6 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" /> Acil Yardıma mı ihtiyacın var?
              </h4>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded bg-yellow-500/10 flex items-center justify-center text-yellow-500 font-bold text-lg shrink-0">
                  112
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Ciddi tehlike anında hissediyorsan vakit kaybetmeden <span className="text-sm font-bold text-slate-300 ml-1 text-warning">112 Acil Çağrı Merkezini</span> ara.
                </p>
              </div>

              {/* Compact İletişim Bölümü */}
              <div className="space-y-4 pt-4 border-t border-slate-700/50">
                 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                   <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-500" /> Arel PDR İletişim • 08508502735
                   </p>
                   <span className="text-[8px] font-medium text-yellow-500/80 bg-yellow-500/5 py-0.5 px-2 rounded-md border border-yellow-500/10 w-fit">
                     Mesai Saatleri İçin Geçerlidir
                   </span>
                 </div>
                 
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
                      <p className="text-[12px] font-semibold text-white">
                        Yeliz ARDA <span className="text-[9px] font-normal text-slate-400 ml-1">PDR Müdürü</span>
                      </p>
                      <div className="mt-2 space-y-1">
                        <p className="text-[10px] text-slate-400 flex items-center gap-1.5">
                          <Mail className="w-3 h-3 text-slate-500" /> yelizarda@arel.edu.tr
                        </p>
                        <p className="text-[10px] text-slate-400 pl-4.5">
                          Dahili: <span className="text-white font-medium">1082</span>
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
                      <p className="text-[12px] font-semibold text-white">
                        Pelin ÇEKİÇ <span className="text-[9px] font-normal text-slate-400 ml-1">PDR Uzm. Yrd.</span>
                      </p>
                      <div className="mt-2 space-y-1">
                        <p className="text-[10px] text-slate-400 flex items-center gap-1.5">
                          <Mail className="w-3 h-3 text-slate-500" /> pelincekic@arel.edu.tr
                        </p>
                        <p className="text-[10px] text-slate-400 pl-4.5">
                          Dahili: <span className="text-white font-medium">1146</span>
                        </p>
                      </div>
                    </div>
                 </div>
              </div>

            </div>
          </div>
        </div>

        {/* Alt Bilgi ve Önemli Açıklama */}
        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <p className="text-xs text-slate-400 leading-relaxed max-w-3xl">
            <span className="font-semibold text-primary">ÖNEMLİ:</span> Bu platform klinik bir tanı veya tedavi sunmaz. Eğer kendine veya bir başkasına zarar verme düşüncen varsa lütfen hemen profesyonel bir yardım hattına ulaş.
          </p>
          <p className="text-xs text-slate-500 whitespace-nowrap">
            © 2026 KampüsDestek
          </p>
        </div>
      </div>
    </footer>
  );
}