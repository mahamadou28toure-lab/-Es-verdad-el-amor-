import React, { useState } from 'react';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword 
} from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Heart, Mail, Lock, User as UserIcon } from 'lucide-react';
import { motion } from 'motion/react';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    if (!auth || !auth.app) {
      setError("La configuración de Firebase no está completa. Por favor, acepta los términos en la ventana emergente que aparecerá.");
      return;
    }
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      await setDoc(doc(db, 'users', result.user.uid), {
        displayName: result.user.displayName,
        email: result.user.email,
        createdAt: serverTimestamp()
      }, { merge: true });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
      setError("Esperando configuración de Firebase...");
      return;
    }
    setLoading(true);
    setError('');
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, 'users', result.user.uid), {
          displayName: displayName || email.split('@')[0],
          email: email,
          createdAt: serverTimestamp()
        });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-romantic-pink p-4 font-serif">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-[32px] shadow-xl max-w-sm w-full border border-romantic-rose/10"
      >
        <div className="text-center mb-8">
          <motion.div 
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="inline-block p-4 bg-romantic-rose/10 rounded-full mb-4"
          >
            <Heart className="w-8 h-8 text-romantic-rose fill-romantic-rose/20" />
          </motion.div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-[#5A5A40] to-romantic-rose bg-clip-text text-transparent mb-2">Cartas del Corazón</h1>
          <p className="text-sm text-[#5A5A40]/70 italic">Inicia sesión para guardar tus sentimientos</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-500 text-xs rounded-xl border border-red-100 italic">
            {error}
          </div>
        )}

        {(!auth || !auth.app) && !error && (
          <div className="mb-4 p-3 bg-amber-50 text-amber-600 text-xs rounded-xl border border-amber-100 italic text-center">
            Configuración de cuenta pendiente. Usa el "Modo Local" o espera al asistente.
          </div>
        )}

        <div className="mt-8 space-y-4">
          <button 
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full py-4 flex items-center justify-center gap-3 bg-white border-2 border-romantic-rose/20 rounded-2xl hover:bg-romantic-pink hover:border-romantic-rose transition-all group shadow-sm hover:shadow-md"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="font-bold text-[#5A5A40]">Conectar con Google</span>
          </button>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-romantic-rose/10"></div>
            <span className="mx-4 text-[10px] text-romantic-rose/40 uppercase tracking-widest font-bold">o usa tu contraseña</span>
            <div className="flex-grow border-t border-romantic-rose/10"></div>
          </div>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
            <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-romantic-rose/40" />
              <input
                type="text"
                placeholder="Tu nombre"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-romantic-rose/20 focus:border-romantic-rose outline-none transition-colors text-sm"
                required
              />
            </div>
          )}
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-romantic-rose/40" />
            <input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-romantic-rose/20 focus:border-romantic-rose outline-none transition-colors text-sm"
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-romantic-rose/40" />
            <input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-romantic-rose/20 focus:border-romantic-rose outline-none transition-colors text-sm"
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-[#5A5A40] to-romantic-rose text-white rounded-2xl font-bold hover:shadow-lg transition-all disabled:opacity-50"
          >
            {loading ? 'Cargando...' : isLogin ? 'Entrar' : 'Empezar a escribir'}
          </button>

          <button 
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('guest-login'))}
            className="w-full py-2 text-xs text-[#5A5A40]/40 hover:text-romantic-rose transition-colors font-medium"
          >
            Continuar sin cuenta (Modo Local)
          </button>
        </form>

        <p className="mt-8 text-center text-xs text-[#5A5A40]/60">
          {isLogin ? '¿Es tu primera vez?' : '¿Ya tienes una cuenta?'}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="ml-2 font-bold text-romantic-rose hover:underline"
          >
            {isLogin ? 'Únete aquí' : 'Inicia sesión'}
          </button>
        </p>
      </motion.div>
    </div>
  );
}
