'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { DogQuote } from '@/types/database';
import { X } from 'lucide-react';

const dogEmojis = {
  Bodhi: '🦌✨',
  Jasper: '🦌😈',
  Oki: '🦌🎉',
};

const dogColors = {
  Bodhi: 'from-purple-500 to-blue-600',
  Jasper: 'from-orange-500 to-red-600',
  Oki: 'from-yellow-500 to-pink-600',
};

export default function ReindeerPopup() {
  const [quote, setQuote] = useState<DogQuote | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Show a random quote every 2-5 minutes
    const scheduleNextQuote = () => {
      const delay = Math.random() * (300000 - 120000) + 120000; // 2-5 minutes
      setTimeout(() => {
        showRandomQuote();
        scheduleNextQuote();
      }, delay);
    };

    // Show first quote after 10 seconds
    setTimeout(() => {
      showRandomQuote();
      scheduleNextQuote();
    }, 10000);

    return () => {
      // Cleanup would go here if needed
    };
  }, []);

  const showRandomQuote = async () => {
    try {
      const { data, error } = await supabase
        .from('dog_quotes')
        .select('*');

      if (error) throw error;
      if (!data || data.length === 0) return;

      const randomQuote = data[Math.floor(Math.random() * data.length)];
      setQuote(randomQuote);
      setIsVisible(true);

      // Auto-hide after 8 seconds
      setTimeout(() => {
        setIsVisible(false);
      }, 8000);
    } catch (error) {
      console.error('Error fetching dog quote:', error);
    }
  };

  const handleClose = () => {
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && quote && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed bottom-8 right-8 z-50 max-w-sm"
        >
          <div className={`bg-gradient-to-br ${dogColors[quote.dog_name]} rounded-2xl shadow-2xl p-6 text-white relative`}>
            <button
              onClick={handleClose}
              className="absolute top-3 right-3 bg-white/20 hover:bg-white/30 rounded-full p-1 transition-colors"
            >
              <X size={18} />
            </button>

            <div className="flex items-start gap-4">
              <div className="text-5xl">{dogEmojis[quote.dog_name]}</div>
              <div className="flex-1">
                <h3 className="font-bold text-xl mb-2">
                  {quote.dog_name} the Reindeer
                </h3>
                <p className="text-white/95 leading-relaxed">
                  "{quote.quote}"
                </p>
              </div>
            </div>

            {/* Jingle bells decoration */}
            <div className="absolute -top-2 -left-2 text-2xl animate-bounce">
              🔔
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
