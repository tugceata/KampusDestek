import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2, FlaskConical } from "lucide-react";
import axios from "axios";
import QuizCard from "@/components/QuizCard";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

interface Quiz {
  id: string;
  title: string;
  description: string;
  image_emoji: string;
  question_count: number;
}

export default function QuizListPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const response = await axios.get(`${apiUrl}/api/quiz/list`);
        setQuizzes(response.data.quizzes || []);
      } catch (error) {
        console.error("Testler yüklenemedi:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuizzes();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      {/* Başlık */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-2"
      >
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 mb-2">
          <FlaskConical className="w-7 h-7 text-primary" />
        </div>
        <h1 className="font-display text-2xl text-primary font-bold">Testler</h1>
        <p className="text-muted-foreground text-sm">
          Kendini keşfet, rozetler kazan!
        </p>
      </motion.div>

      {/* Loading veya Grid */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : quizzes.length === 0 ? (
        <div className="text-center py-10 text-muted-foreground">
          Henüz test bulunmuyor.
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {quizzes.map((quiz, i) => (
            <motion.div
              key={quiz.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <QuizCard
                id={quiz.id}
                title={quiz.title}
                description={quiz.description}
                emoji={quiz.image_emoji}
                questionCount={quiz.question_count}
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}