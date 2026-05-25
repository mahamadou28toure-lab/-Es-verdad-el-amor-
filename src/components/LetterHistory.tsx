import React, { useEffect, useState } from 'react';
import { Letter } from '../types';
import { BookMarked, Clock, ChevronRight, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';

interface LetterHistoryProps {
  onSelect: (letter: Letter) => void;
}

export default function LetterHistory({ onSelect }: LetterHistoryProps) {
  const [letters, setLetters] = useState<Letter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (auth?.currentUser && db) {
      const q = query(
        collection(db, 'letters'),
        where('userId', '==', auth.currentUser.uid),
        orderBy('createdAt', 'desc')
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Letter));
        setLetters(docs);
        setLoading(false);
      });

      return () => unsubscribe();
    } else {
      const saved = localStorage.getItem('cartas_del_corazon_history');
      if (saved) {
        setLetters(JSON.parse(saved));
      }
      setLoading(false);
    }
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (auth?.currentUser && db) {
      try {
        await deleteDoc(doc(db, 'letters', id));
      } catch (err) {
        console.error(err);
      }
    } else {
      const updated = letters.filter(l => l.id !== id);
      setLetters(updated);
      localStorage.setItem('cartas_del_corazon_history', JSON.stringify(updated));
    }
  };

  if (loading) return (
    <div className="flex justify-center p-8">
      <Clock className="w-6 h-6 animate-spin text-[#5A5A40]/20" />
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4 px-2">
        <BookMarked className="w-5 h-5 text-romantic-rose" />
        <h3 className="font-bold text-[#1a1a1a]">Mis Cartas Guardadas</h3>
      </div>

      <AnimatePresence mode="popLayout">
        {letters.length === 0 ? (
          <p className="text-sm text-[#5A5A40]/40 italic px-2">Aún no has guardado ninguna carta localmente.</p>
        ) : (
          letters.map((letter) => (
            <motion.div
              key={letter.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, x: -20 }}
              className="relative group"
            >
              <button
                onClick={() => onSelect(letter)}
                className="w-full text-left bg-white p-4 rounded-2xl border border-romantic-rose/5 hover:border-romantic-rose/30 hover:shadow-md transition-all pr-12"
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-bold text-[#1a1a1a] block">{letter.recipient}</span>
                  <ChevronRight className="w-4 h-4 text-[#5A5A40]/20 group-hover:translate-x-1 transition-transform" />
                </div>
                <p className="text-xs text-[#5A5A40]/60 line-clamp-2 italic">
                  {letter.generatedContent}
                </p>
              </button>
              <button 
                onClick={(e) => handleDelete(e, letter.id!)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-red-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))
        )}
      </AnimatePresence>
    </div>
  );
}

