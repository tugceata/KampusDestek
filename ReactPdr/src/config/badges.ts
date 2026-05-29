// Rozetler icin: ileride eklenecek gorsel path + fallback gradient

export interface BadgeConfig {
  image: string;       // "/badges/gryffindor.png"
  gradient: string;
  title: string;
  description: string;
}

const make = (id: string, title: string, description: string, gradient: string): BadgeConfig => ({
  image: `/badges/${id}.png`,
  gradient,
  title,
  description,
});

export const BADGE_CONFIG: Record<string, BadgeConfig> = {
  // 🧙 Harry Potter
  "gryffindor": make("gryffindor", "Gryffindor", "Cesur ve kahraman",      "from-red-500 to-amber-600"),
  "hufflepuff": make("hufflepuff", "Hufflepuff", "Sadik ve calişkan",      "from-yellow-400 to-amber-600"),
  "ravenclaw":  make("ravenclaw",  "Ravenclaw",  "Zeki ve bilge",          "from-blue-500 to-indigo-700"),
  "slytherin":  make("slytherin",  "Slytherin",  "Hirsli ve kurnaz",       "from-emerald-500 to-green-800"),

  // 🔋 Sosyal Batarya
  "introvert":  make("introvert",  "Gizli Kahraman", "Icine donuk",        "from-purple-500 to-indigo-700"),
  "ambivert":   make("ambivert",   "Denge Ustasi",   "Dengeli sosyal",     "from-cyan-400 to-teal-600"),
  "extrovert":  make("extrovert",  "Sosyal Kelebek", "Disa donuk",         "from-amber-400 to-orange-600"),

  // ⚔️ Game of Thrones
  "stark":      make("stark",      "Stark",       "Kuzey unutmaz",         "from-slate-400 to-slate-700"),
  "lannister":  make("lannister",  "Lannister",   "Borcunu oder",          "from-red-500 to-amber-600"),
  "targaryen":  make("targaryen",  "Targaryen",   "Ates ve Kan",           "from-red-600 to-red-900"),
  "baratheon":  make("baratheon",  "Baratheon",   "Ofke bizimdir",         "from-yellow-500 to-amber-700"),
  "tyrell":     make("tyrell",     "Tyrell",      "Guclenerek buyuruz",    "from-green-500 to-emerald-700"),
  "martell":    make("martell",    "Martell",     "Egilmeyiz bukulmeyiz",  "from-orange-400 to-red-600"),
  "greyjoy":    make("greyjoy",    "Greyjoy",     "Biz tohum ekmeyiz",     "from-slate-500 to-blue-900"),

  // 😰 Stres Testi
"zen-master":     make("zen-master",     "Zen Master",     "Sakin ve dengeli",        "from-green-400 to-teal-500"),
"dengeli-gezgin": make("dengeli-gezgin", "Dengeli Gezgin", "Normal stres seviyesi",   "from-blue-400 to-cyan-500"),
"stres-yolcusu":  make("stres-yolcusu",  "Stres Yolcusu",  "Mola vermenin zamanı",    "from-orange-400 to-amber-500"),
"alarm-durumu":   make("alarm-durumu",   "Alarm Durumu",   "Nefes alma vakti",        "from-red-400 to-rose-500"),

// 🔥 Seri Rozetleri
"seri-3":  make("seri-3",  "Yeni Başlayan",  "3 gün üst üste mood kaydı",   "from-orange-300 to-yellow-400"),
"seri-7":  make("seri-7",  "Haftalık Şampiyon", "7 gün üst üste mood kaydı", "from-orange-400 to-red-500"),
"seri-14": make("seri-14", "İki Hafta Demir İrade", "14 gün kesintisiz",     "from-red-400 to-pink-500"),
"seri-30": make("seri-30", "Aylık Maestro",  "30 gün kesintisiz seri",      "from-amber-400 to-purple-500"),
};

export const getBadgeConfig = (id: string): BadgeConfig | null => {
  return BADGE_CONFIG[id] || null;
};