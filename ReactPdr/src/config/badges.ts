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
};

export const getBadgeConfig = (id: string): BadgeConfig | null => {
  return BADGE_CONFIG[id] || null;
};