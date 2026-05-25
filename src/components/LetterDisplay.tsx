import React from 'react';
import { Download, Share2, Save, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface LetterDisplayProps {
  content: string;
  data: any;
  isSaved?: boolean;
  onBack: () => void;
  onSaved?: () => void;
}

export default function LetterDisplay({ content, data, isSaved = false, onBack, onSaved }: LetterDisplayProps) {
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(isSaved);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (auth?.currentUser && db) {
        await addDoc(collection(db, 'letters'), {
          userId: auth.currentUser.uid,
          ...data,
          generatedContent: content,
          createdAt: serverTimestamp()
        });
      } else {
        const history = JSON.parse(localStorage.getItem('cartas_del_corazon_history') || '[]');
        const newLetter = {
          id: crypto.randomUUID(),
          ...data,
          generatedContent: content,
          createdAt: new Date().toISOString()
        };
        history.unshift(newLetter);
        localStorage.setItem('cartas_del_corazon_history', JSON.stringify(history));
      }
      setSaved(true);
      if (onSaved) onSaved();
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `Carta_para_${data.recipient}.txt`;
    document.body.appendChild(element);
    element.click();
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-[#5A5A40]/60 hover:text-[#5A5A40] mb-6 transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span>Volver</span>
      </button>

      <div className="bg-white p-12 rounded-[40px] shadow-2xl border border-[#5A5A40]/5 relative overflow-hidden">
        {/* Subtle decorative background */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-romantic-pink rounded-bl-full pointer-events-none opacity-50" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-romantic-rose/5 rounded-tr-full pointer-events-none" />
        
        <div className="prose prose-stone max-w-none">
          <div className="whitespace-pre-wrap font-serif text-lg leading-relaxed text-[#2c2c2c] italic">
            {content}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap gap-4 pt-8 border-t border-[#5A5A40]/10">
          <button 
            onClick={handleDownload}
            className="flex items-center gap-2 px-6 py-2 bg-[#5A5A40]/5 text-[#5A5A40] rounded-full hover:bg-[#5A5A40]/10 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Descargar</span>
          </button>
          
          <button 
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: 'Mi Carta del Corazón',
                  text: content
                });
              }
            }}
            className="flex items-center gap-2 px-6 py-2 bg-[#5A5A40]/5 text-[#5A5A40] rounded-full hover:bg-[#5A5A40]/10 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>Compartir</span>
          </button>

          {!saved && (
            <button 
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-[#5A5A40] to-romantic-rose text-white rounded-full hover:shadow-lg transition-all ml-auto"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Guardando...' : 'Guardar en mi Historial'}</span>
            </button>
          )}

          {saved && (
            <div className="flex items-center gap-2 px-6 py-2 bg-romantic-rose/10 text-romantic-rose rounded-full ml-auto">
              <span className="text-sm font-bold uppercase tracking-wider">Guardado</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
