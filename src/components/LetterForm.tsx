import React, { useState } from 'react';
import { Send, Sparkles, Loader2, Save } from 'lucide-react';
import { motion } from 'motion/react';
import { auth, db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface LetterFormProps {
  onGenerated: (letter: string, data: any) => void;
}

export default function LetterForm({ onGenerated }: LetterFormProps) {
  const [recipient, setRecipient] = useState('');
  const [relation, setRelation] = useState('');
  const [timeApart, setTimeApart] = useState('');
  const [specialMemory, setSpecialMemory] = useState('');
  const [additionalMessage, setAdditionalMessage] = useState('');
  const [tone, setTone] = useState('Nostálgico y Emotivo');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/generate-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipient,
          relation,
          timeApart,
          specialMemory,
          additionalMessage,
          tone
        })
      });

      const data = await response.json();
      if (data.letter) {
        onGenerated(data.letter, {
          recipient,
          relation,
          timeApart,
          specialMemory,
          additionalMessage,
          tone
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white p-8 rounded-[32px] shadow-sm border border-[#5A5A40]/10"
    >
      <div className="flex items-center gap-3 mb-6">
        <Sparkles className="w-5 h-5 text-romantic-rose" />
        <h2 className="text-xl font-bold text-[#1a1a1a]">Crea tu Carta con Corazón</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#5A5A40]/70 mb-2">¿A quién le escribes?</label>
            <input
              type="text"
              placeholder="Ej: Carmen Hernández"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-[#5A5A40]/20 focus:border-[#5A5A40] outline-none transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#5A5A40]/70 mb-2">¿Cuál es tu relación?</label>
            <select
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-[#5A5A40]/20 focus:border-[#5A5A40] outline-none transition-colors appearance-none"
              required
            >
              <option value="">Selecciona una relación</option>
              <option value="Madre">Madre</option>
              <option value="Padre">Padre</option>
              <option value="Amigo/a">Amigo/a</option>
              <option value="Pareja">Pareja</option>
              <option value="Hermano/a">Hermano/a</option>
              <option value="Familiar">Otro Familiar</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#5A5A40]/70 mb-2">¿Cuánto tiempo hace que no habláis?</label>
          <input
            type="text"
            placeholder="Ej: 3 años y medio"
            value={timeApart}
            onChange={(e) => setTimeApart(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl border border-[#5A5A40]/20 focus:border-[#5A5A40] outline-none transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#5A5A40]/70 mb-2">Un recuerdo especial compartido</label>
          <textarea
            placeholder="Ej: El olor a café por las mañanas y cómo nos reíamos cantando en el coche..."
            value={specialMemory}
            onChange={(e) => setSpecialMemory(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl border border-[#5A5A40]/20 focus:border-[#5A5A40] outline-none transition-colors min-h-[100px] resize-none"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#5A5A40]/70 mb-2">Mensaje adicional (opcional)</label>
          <input
            type="text"
            placeholder="Cualquier otro detalle que quieras incluir..."
            value={additionalMessage}
            onChange={(e) => setAdditionalMessage(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl border border-[#5A5A40]/20 focus:border-[#5A5A40] outline-none transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#5A5A40]/70 mb-2">Tono de la carta</label>
          <div className="flex flex-wrap gap-2">
            {['Alegre', 'Melancólico', 'Sincero', 'Nostálgico y Emotivo'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTone(t)}
                className={`px-4 py-2 rounded-full text-sm transition-all ${
                  tone === t 
                    ? 'bg-romantic-rose text-white shadow-md' 
                    : 'bg-romantic-rose/5 text-romantic-rose hover:bg-romantic-rose/10'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-gradient-to-r from-[#5A5A40] to-romantic-rose text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all transform active:scale-95 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Sparkles className="w-5 h-5" />
          )}
          {loading ? 'Redactando magia...' : 'Generar Mi Carta de Amor'}
        </button>
      </form>
    </motion.div>
  );
}
