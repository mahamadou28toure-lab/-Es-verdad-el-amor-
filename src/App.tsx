/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from './lib/firebase';
import Auth from './components/Auth';
import LetterForm from './components/LetterForm';
import LetterDisplay from './components/LetterDisplay';
import LetterHistory from './components/LetterHistory';
import { LogOut, Heart, Plus, MailOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Letter } from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentLetter, setCurrentLetter] = useState<{ content: string; data: any } | null>(null);
  const [view, setView] = useState<'home' | 'generate'>('home');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const handleGuestLogin = () => {
      setUser({ displayName: 'Invitado', email: 'invitado@local' } as User);
    };
    window.addEventListener('guest-login', handleGuestLogin);
    
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => {
      unsubscribe();
      window.removeEventListener('guest-login', handleGuestLogin);
    };
  }, []);

  const handleLogout = () => auth && signOut(auth);

  const handleLetterGenerated = (content: string, data: any) => {
    setCurrentLetter({ content, data });
  };

  const handleSelectHistory = (letter: Letter) => {
    setCurrentLetter({ 
      content: letter.generatedContent, 
      data: {
        recipient: letter.recipient,
        relation: letter.relation,
        timeApart: letter.timeApart,
        specialMemory: letter.specialMemory,
        tone: letter.tone
      }
    });
  };

  const handleLetterSaved = () => {
    setRefreshKey(prev => prev + 1); // Trigger history refresh
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-romantic-pink">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 1, 0.3] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        >
          <Heart className="w-12 h-12 text-romantic-rose fill-romantic-rose/20" />
        </motion.div>
      </div>
    );
  }

  if (!user) return <Auth />;

  return (
    <div className="min-h-screen bg-romantic-pink/50 font-serif text-[#1a1a1a]">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-romantic-rose/10">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setView('home'); setCurrentLetter(null); }}>
            <Heart className="w-6 h-6 text-romantic-rose fill-romantic-rose/10" />
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-[#5A5A40] to-romantic-rose bg-clip-text text-transparent">Cartas del Corazón</span>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-bold text-[#5A5A40]">{user.displayName || user.email?.split('@')[0]}</span>
              <span className="text-[10px] text-romantic-rose uppercase tracking-widest font-bold">Conectado</span>
            </div>
            <button 
              onClick={handleLogout}
              className="p-2 rounded-full hover:bg-red-50 text-red-300 hover:text-red-500 transition-colors"
              title="Cerrar sesión"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {currentLetter ? (
            <LetterDisplay 
              key="display"
              content={currentLetter.content} 
              data={currentLetter.data} 
              onBack={() => setCurrentLetter(null)}
              onSaved={handleLetterSaved}
            />
          ) : view === 'generate' ? (
            <div key="form" className="max-w-2xl mx-auto">
              <button 
                onClick={() => setView('home')}
                className="mb-8 text-[#5A5A40]/60 hover:text-[#5A5A40] flex items-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4 rotate-45" />
                <span>Cancelar</span>
              </button>
              <LetterForm onGenerated={handleLetterGenerated} />
            </div>
          ) : (
            <div key="home" className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              {/* Left Side: Welcome & CTA */}
              <div className="lg:col-span-8 space-y-8">
                <section className="bg-white p-12 rounded-[40px] shadow-sm border border-romantic-rose/5 overflow-hidden relative">
                  <div className="relative z-10">
                    <h2 className="text-4xl font-bold mb-4">Bienvenido, {user.displayName?.split(' ')[0] || 'Viajero'}</h2>
                    <p className="text-lg text-[#5A5A40]/70 mb-8 max-w-xl">
                      ¿Hay alguien especial con quien hace tiempo que no hablas? 
                      Permite que te ayudemos a encontrar las palabras perfectas para reconectar.
                    </p>
                    <button 
                      onClick={() => setView('generate')}
                      className="group flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-[#5A5A40] to-romantic-rose text-white rounded-full font-bold text-lg hover:shadow-2xl hover:-translate-y-1 transition-all shadow-xl shadow-romantic-rose/20"
                    >
                      <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                      Escribir Nueva Carta
                    </button>
                  </div>
                  {/* Decorative element */}
                  <MailOpen className="absolute -bottom-10 -right-10 w-64 h-64 text-[#5A5A40]/5 -rotate-12 pointer-events-none" />
                </section>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-[#5A5A40]/5 p-8 rounded-[32px] border border-[#5A5A40]/10">
                    <h4 className="font-bold mb-2">Inspiración</h4>
                    <p className="text-sm text-[#5A5A40]/60 italic">
                      "A veces un simple hola puede cambiarlo todo. No esperes al momento perfecto."
                    </p>
                  </div>
                  <div className="bg-[#D4AF37]/5 p-8 rounded-[32px] border border-[#D4AF37]/10">
                    <h4 className="font-bold text-[#D4AF37] mb-2">Consejo</h4>
                    <p className="text-sm text-[#D4AF37]/60 italic">
                      Cuanto más detalles incluyas en tus recuerdos, más personal y mágica será la carta.
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Side: History */}
              <div className="lg:col-span-4">
                <div className="sticky top-32">
                  <LetterHistory key={refreshKey} onSelect={handleSelectHistory} />
                </div>
              </div>
            </div>
          )}
        </AnimatePresence>
      </main>

      <footer className="py-12 text-center text-[#5A5A40]/40 text-sm">
        <p>&copy; {new Date().getFullYear()} Cartas del Corazón &bull; Hecho con amor e IA</p>
      </footer>
    </div>
  );
}

