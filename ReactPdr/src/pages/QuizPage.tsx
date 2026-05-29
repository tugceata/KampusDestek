import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, ArrowLeft, Check, Award, RotateCcw, Home, Sparkles } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

type Phase = "intro" | "questions" | "submitting" | "result";

interface Option {
  id: string;
  text: string;
}

interface Question {
  id: number;
  text: string;
  options: Option[];
}

interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: Question[];
}

interface QuizResult {
  title: string;
  description: string;
  color: string;
  badge?: string;
}

export default function QuizPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [phase, setPhase] = useState<Phase>("intro");
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [badgeAdded, setBadgeAdded] = useState(false);
  const [isAddingBadge, setIsAddingBadge] = useState(false);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  /* --- Quiz'i yukle --- */
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await axios.get(`${apiUrl}/api/quiz/${quizId}`);
        setQuiz(response.data);
      } catch (error) {
        toast({ description: "Test yüklenemedi.", variant: "destructive" });
        navigate("/testler");
      } finally {
        setIsLoading(false);
      }
    };
    if (quizId) fetchQuiz();
  }, [quizId, navigate, toast]);

  /* --- Soru cevapla + ilerle --- */
  const handleAnswerSelect = (optionId: string) => {
    if (!quiz) return;
    setSelectedOptionId(optionId);

    const currentQuestion = quiz.questions[currentIndex];
    const newAnswers = { ...answers, [String(currentQuestion.id)]: optionId };
    setAnswers(newAnswers);

    // 400ms beklet ki secimi gorsun, sonra ilerle
    setTimeout(() => {
      if (currentIndex < quiz.questions.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setSelectedOptionId(null);
      } else {
        // Son soru — submit
        handleSubmit(newAnswers);
      }
    }, 400);
  };

  /* --- Sonucu gonder --- */
  const handleSubmit = async (finalAnswers: Record<string, string>) => {
    setPhase("submitting");
    try {
      const response = await axios.post(`${apiUrl}/api/quiz/${quizId}/submit`, {
        answers: finalAnswers,
      });
      setResult(response.data.result);
      setPhase("result");
    } catch (error: any) {
      toast({
        description: error.response?.data?.error || "Sonuç hesaplanamadı.",
        variant: "destructive",
      });
      setPhase("questions");
    }
  };

  /* --- Rozeti Profile Ekle --- */
  const handleAddBadge = async () => {
    if (!result?.badge) return;
    setIsAddingBadge(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast({ description: "Önce giriş yapmalısın.", variant: "destructive" });
        return;
      }
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.post(
        `${apiUrl}/api/user/profile/add-badge`,
        { badge_id: result.badge },
        config
      );
      setBadgeAdded(true);
      toast({ description: "🎉 Rozet profiline eklendi!" });
    } catch (error: any) {
      toast({
        description: error.response?.data?.error || "Rozet eklenemedi.",
        variant: "destructive",
      });
    } finally {
      setIsAddingBadge(false);
    }
  };

  /* --- Tekrar Coz --- */
  const handleRestart = () => {
    setPhase("intro");
    setCurrentIndex(0);
    setAnswers({});
    setResult(null);
    setBadgeAdded(false);
    setSelectedOptionId(null);
  };

  /* --- Loading --- */
  if (isLoading || !quiz) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  /* --- Submitting --- */
  if (phase === "submitting") {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="text-muted-foreground font-medium">Sonucun hesaplanıyor...</p>
      </div>
    );
  }

  /* --- INTRO PHASE --- */
  if (phase === "intro") {
    return (
      <div className="max-w-2xl mx-auto pb-20">
        <button
          onClick={() => navigate("/testler")}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Testlere dön
        </button>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card rounded-3xl p-8 text-center space-y-4"
        >
          <div className="text-7xl">{quiz.title.match(/[\p{Emoji}]/u)?.[0] || "🧪"}</div>

          <h1 className="font-display text-3xl font-bold text-foreground">
            {quiz.title}
          </h1>

          <p className="text-muted-foreground leading-relaxed max-w-md mx-auto">
            {quiz.description}
          </p>

          <div className="flex items-center justify-center gap-2 py-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              {quiz.questions.length} soru
            </span>
          </div>

          <Button
            onClick={() => setPhase("questions")}
            size="lg"
            className="w-full rounded-2xl text-base font-bold bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20 transition-all"
          >
            Teste Başla
          </Button>

          <p className="text-[10px] text-muted-foreground">
            Dürüst cevapla, gerçek sonucu öğren ✨
          </p>
        </motion.div>
      </div>
    );
  }

  /* --- QUESTIONS PHASE --- */
  if (phase === "questions") {
    const currentQuestion = quiz.questions[currentIndex];
    const progress = ((currentIndex + 1) / quiz.questions.length) * 100;

    return (
      <div className="max-w-2xl mx-auto pb-20">
        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-muted-foreground">
              Soru {currentIndex + 1} / {quiz.questions.length}
            </span>
            <span className="text-xs font-bold text-primary">{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Soru ve secenekler */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.25 }}
            className="space-y-5"
          >
            <div className="glass-card rounded-2xl p-6">
              <h2 className="font-display text-xl font-bold text-foreground leading-snug">
                {currentQuestion.text}
              </h2>
            </div>

            <div className="space-y-3">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedOptionId === option.id;
                return (
                  <motion.button
                    key={option.id}
                    onClick={() => !selectedOptionId && handleAnswerSelect(option.id)}
                    disabled={!!selectedOptionId}
                    whileHover={!selectedOptionId ? { x: 4 } : {}}
                    whileTap={!selectedOptionId ? { scale: 0.98 } : {}}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all ${
                      isSelected
                        ? "border-primary bg-primary/10 shadow-md"
                        : selectedOptionId
                        ? "border-border bg-muted/30 opacity-50"
                        : "border-border bg-background hover:border-primary/50 hover:bg-primary/5"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${
                          isSelected
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {isSelected ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          String.fromCharCode(65 + idx)
                        )}
                      </div>
                      <span className="text-sm text-foreground flex-1">{option.text}</span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  /* --- RESULT PHASE --- */
  if (phase === "result" && result) {
    return (
      <div className="max-w-2xl mx-auto pb-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="glass-card rounded-3xl overflow-hidden"
        >
          {/* Renkli ust banner */}
          <div
            className="p-8 text-center relative"
            style={{
              background: `linear-gradient(135deg, ${result.color} 0%, ${result.color}dd 100%)`,
            }}
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
              className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm mb-3"
            >
              <Award className="w-10 h-10 text-white drop-shadow" />
            </motion.div>
            <p className="text-white/80 text-xs font-bold uppercase tracking-widest mb-2">
              Sonucun
            </p>
            <h2 className="font-display text-3xl font-bold text-white drop-shadow">
              {result.title}
            </h2>
          </div>

          {/* Aciklama ve aksiyonlar */}
          <div className="p-6 space-y-5">
            <p className="text-foreground/90 leading-relaxed text-center">
              {result.description}
            </p>

            {/* Rozet ekle butonu */}
            {result.badge && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="p-4 rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5"
              >
                <div className="flex items-center gap-2 mb-3 justify-center">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <p className="text-sm font-bold text-primary">
                    Bir rozet kazandın!
                  </p>
                </div>
                <Button
                  onClick={handleAddBadge}
                  disabled={isAddingBadge || badgeAdded}
                  className={`w-full rounded-xl font-bold transition-all ${
                    badgeAdded
                      ? "bg-green-500 hover:bg-green-500 text-white"
                      : "bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg"
                  }`}
                >
                  {isAddingBadge ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : badgeAdded ? (
                    <Check className="w-4 h-4 mr-2" />
                  ) : (
                    <Award className="w-4 h-4 mr-2" />
                  )}
                  {badgeAdded ? "Profiline Eklendi" : "Rozetimi Profilime Ekle"}
                </Button>
              </motion.div>
            )}

            {/* Alt butonlar */}
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                onClick={handleRestart}
                className="flex-1 rounded-xl"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Tekrar Çöz
              </Button>
              <Button
                onClick={() => navigate("/testler")}
                className="flex-1 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Home className="w-4 h-4 mr-2" />
                Diğer Testler
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return null;
}