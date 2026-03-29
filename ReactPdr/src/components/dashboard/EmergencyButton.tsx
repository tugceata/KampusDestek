{/* Aktif Değil */}
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export function EmergencyButton() {
  return (
    <motion.div
      className="fixed bottom-6 right-6 z-50"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: 0.5, type: "spring" }}
    >
      <Link
        to="/dashboard/acil-destek"
        className="flex items-center justify-center w-14 h-14 rounded-full bg-emergency text-emergency-foreground shadow-lg animate-emergency-pulse hover:scale-110 transition-transform text-2xl"
        title="Destek"
      >
    
      </Link>
    </motion.div>
  );
}
