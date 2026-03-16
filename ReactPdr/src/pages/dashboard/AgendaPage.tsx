import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Check, Trash2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const categoryStyles: Record<string, string> = {
  Ders: "bg-primary/15 text-primary",
  Randevu: "bg-secondary/15 text-secondary",
  Kişisel: "bg-warning/15 text-warning",
  Etkinlik: "bg-emergency/15 text-emergency",
};

const mockEvents = [
  { id: 1, name: "Matematik Finali", date: "2026-03-09", time: "10:00", category: "Ders" },
  { id: 2, name: "PDR Randevusu", date: "2026-03-10", time: "14:00", category: "Randevu" },
  { id: 3, name: "Kariyer Fuarı", date: "2026-03-15", time: "09:00", category: "Etkinlik" },
];

interface Todo {
  id: number;
  text: string;
  done: boolean;
}

export default function AgendaPage() {
  const [todos, setTodos] = useState<Todo[]>([
    { id: 1, text: "Lineer Cebir ödev teslimi", done: false },
    { id: 2, text: "Spor salonu", done: true },
    { id: 3, text: "Blog yazısı oku", done: false },
  ]);
  const [newTodo, setNewTodo] = useState("");

  const addTodo = () => {
    if (!newTodo.trim()) return;
    setTodos([...todos, { id: Date.now(), text: newTodo, done: false }]);
    setNewTodo("");
  };

  const getDaysLeft = (date: string) => {
    const diff = Math.ceil((new Date(date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const getDaysColor = (days: number) => {
    if (days <= 2) return "text-emergency font-bold";
    if (days <= 5) return "text-warning font-bold";
    return "text-primary";
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Ajanda</h1>
        <p className="text-muted-foreground text-sm">Etkinliklerini ve görevlerini takip et</p>
      </div>

      {/* Events */}
      <div className="space-y-3">
        <h2 className="font-display font-bold text-lg text-foreground">Yaklaşan Etkinlikler</h2>
        {mockEvents.map((ev, i) => {
          const daysLeft = getDaysLeft(ev.date);
          return (
            <motion.div
              key={ev.id}
              className="glass-card rounded-2xl p-4 flex items-center justify-between"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="flex items-center gap-3">
                <Badge className={`${categoryStyles[ev.category]} text-xs rounded-full`}>{ev.category}</Badge>
                <div>
                  <p className="font-semibold text-foreground">{ev.name}</p>
                  <p className="text-xs text-muted-foreground">{ev.date} · {ev.time}</p>
                </div>
              </div>
              <span className={`text-sm ${getDaysColor(daysLeft)}`}>
                {daysLeft > 0 ? `${daysLeft} gün kaldı` : "Bugün!"}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* To-do List */}
      <div className="glass-card rounded-2xl p-6">
        <h2 className="font-display font-bold text-lg text-foreground mb-4">Yapılacaklar</h2>
        <div className="space-y-2 mb-4">
          {todos.map((t) => (
            <div key={t.id} className="flex items-center gap-3 group">
              <button
                onClick={() => setTodos(todos.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
                className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                  t.done ? "bg-secondary border-secondary" : "border-input hover:border-primary"
                }`}
              >
                {t.done && <Check className="w-3 h-3 text-secondary-foreground" />}
              </button>
              <span className={`flex-1 text-sm ${t.done ? "line-through text-muted-foreground" : "text-foreground"}`}>
                {t.text}
              </span>
              <button
                onClick={() => setTodos(todos.filter((x) => x.id !== t.id))}
                className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-emergency transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Yeni görev ekle..."
            className="rounded-xl"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
          />
          <Button variant="default" size="icon" className="shrink-0 rounded-xl" onClick={addTodo}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
