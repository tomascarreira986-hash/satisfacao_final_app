import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Settings, CheckCircle2 } from "lucide-react";
import { FeedbackCard } from "@/components/FeedbackCard";
import { useSubmitFeedback } from "@/hooks/use-feedback";
import { useToast } from "@/hooks/use-toast";

export default function Kiosk() {
  const [isLocked, setIsLocked] = useState(false);
  const { mutate: submitFeedback } = useSubmitFeedback();
  const { toast } = useToast();

  const handleFeedback = (satisfaction: 'very_satisfied' | 'satisfied' | 'unsatisfied') => {
    if (isLocked) return;

    submitFeedback({ satisfaction }, {
      onSuccess: () => {
        setIsLocked(true);
        toast({
          title: "Thank You!",
          description: "Your feedback has been recorded.",
          action: <div className="h-8 w-8 bg-green-500 rounded-full flex items-center justify-center"><CheckCircle2 className="text-white h-5 w-5" /></div>,
          duration: 3000,
        });

        // Unlock after delay to prevent spam
        setTimeout(() => setIsLocked(false), 3000);
      }
    });
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 relative overflow-hidden flex flex-col items-center justify-center selection:bg-primary/20">
      {/* Decorative background blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000" />
      <div className="absolute -bottom-32 left-20 w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000" />

      <main className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col items-center">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 md:mb-20"
        >
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 mb-4 tracking-tight">
            How was your experience?
          </h1>
          <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto font-medium">
            We value your feedback. Tap an option below to let us know how we did today.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 lg:gap-12 w-full max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <FeedbackCard
              emoji="😃"
              label="Very Satisfied"
              colorClass="border-green-100 hover:border-green-500 hover:bg-green-50/50 text-green-600 focus:ring-green-200"
              onClick={() => handleFeedback('very_satisfied')}
              disabled={isLocked}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <FeedbackCard
              emoji="🙂"
              label="Satisfied"
              colorClass="border-yellow-100 hover:border-yellow-500 hover:bg-yellow-50/50 text-yellow-600 focus:ring-yellow-200"
              onClick={() => handleFeedback('satisfied')}
              disabled={isLocked}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <FeedbackCard
              emoji="😔"
              label="Unsatisfied"
              colorClass="border-red-100 hover:border-red-500 hover:bg-red-50/50 text-red-600 focus:ring-red-200"
              onClick={() => handleFeedback('unsatisfied')}
              disabled={isLocked}
            />
          </motion.div>
        </div>

        <AnimatePresence>
          {isLocked && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="mt-16 text-center"
            >
              <div className="inline-flex items-center gap-3 px-6 py-3 bg-white rounded-full shadow-lg border border-slate-100">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="font-semibold text-slate-700">Response Recorded</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="absolute bottom-6 right-6 z-20">
        <Link href="/admin_2026" className="p-3 rounded-full text-slate-300 hover:text-slate-500 hover:bg-slate-100 transition-colors block">
          <Settings className="w-5 h-5" />
          <span className="sr-only">Admin Settings</span>
        </Link>
      </footer>
    </div>
  );
}
