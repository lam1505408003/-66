
import React, { useState, useRef } from 'react';
import { UserProfile } from '../types';
import { Sparkles, ArrowRight, Upload, Image as ImageIcon, X } from 'lucide-react';

interface InputFormProps {
  onSubmit: (profile: UserProfile) => void;
  isLoading: boolean;
  initialProfile?: UserProfile | null;
}

const ZODIACS = [
  "白羊座 (Aries)", "金牛座 (Taurus)", "双子座 (Gemini)", "巨蟹座 (Cancer)", 
  "狮子座 (Leo)", "处女座 (Virgo)", "天秤座 (Libra)", "天蝎座 (Scorpio)", 
  "射手座 (Sagittarius)", "摩羯座 (Capricorn)", "水瓶座 (Aquarius)", "双鱼座 (Pisces)"
];

const InputForm: React.FC<InputFormProps> = ({ onSubmit, isLoading, initialProfile }) => {
  const [formData, setFormData] = useState<UserProfile>(initialProfile || {
    name: '',
    birthDate: '',
    birthTime: '',
    zodiac: ZODIACS[0],
    photo: undefined
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoading) onSubmit(formData);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const clearPhoto = () => {
    setFormData(prev => ({ ...prev, photo: undefined }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="relative z-10 w-full max-w-md p-8 bg-mystic-800/50 backdrop-blur-xl rounded-2xl border border-mystic-700 shadow-2xl animate-float">
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-mystic-gold/10 mb-4">
          <Sparkles className="w-8 h-8 text-mystic-gold" />
        </div>
        <h1 className="text-3xl font-serif font-bold text-white mb-2">紫微神諭</h1>
        <p className="text-gray-300 font-light text-sm">融合紫微斗数与面相学的命运指引</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">姓名</label>
          <input
            type="text"
            required
            className="w-full bg-mystic-900/80 border border-mystic-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-mystic-accent transition-colors"
            placeholder="请输入您的姓名"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">出生日期</label>
            <input
              type="date"
              required
              className="w-full bg-mystic-900/80 border border-mystic-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-mystic-accent transition-colors"
              value={formData.birthDate}
              onChange={(e) => setFormData({...formData, birthDate: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">出生时间</label>
            <input
              type="time"
              required
              className="w-full bg-mystic-900/80 border border-mystic-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-mystic-accent transition-colors"
              value={formData.birthTime}
              onChange={(e) => setFormData({...formData, birthTime: e.target.value})}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">星座</label>
          <select
            className="w-full bg-mystic-900/80 border border-mystic-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-mystic-accent transition-colors appearance-none"
            value={formData.zodiac}
            onChange={(e) => setFormData({...formData, zodiac: e.target.value})}
          >
            {ZODIACS.map(z => <option key={z} value={z}>{z}</option>)}
          </select>
        </div>

        {/* Photo Upload Section */}
        <div>
           <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">照片分析 (可选)</label>
           {!formData.photo ? (
             <div 
               onClick={() => fileInputRef.current?.click()}
               className="w-full border-2 border-dashed border-mystic-700 hover:border-mystic-accent rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors bg-mystic-900/40 group"
             >
               <Upload className="w-6 h-6 text-gray-500 group-hover:text-mystic-accent mb-2" />
               <span className="text-xs text-gray-400 group-hover:text-gray-200 text-center leading-relaxed">
                 上传 <strong className="text-white">面部</strong> 或 <strong className="text-white">耳朵</strong> 特写<br/>
                 <span className="opacity-70">解锁面相、痣相及耳相运势分析</span>
               </span>
             </div>
           ) : (
             <div className="relative w-full h-32 bg-mystic-900/80 rounded-lg border border-mystic-700 overflow-hidden flex items-center justify-center">
               <img src={formData.photo} alt="Preview" className="h-full w-full object-cover opacity-80" />
               <button 
                 type="button"
                 onClick={clearPhoto}
                 className="absolute top-2 right-2 p-1 bg-black/50 rounded-full hover:bg-red-500/80 text-white transition-colors"
               >
                 <X className="w-4 h-4" />
               </button>
               <div className="absolute bottom-2 left-2 flex items-center gap-2 bg-black/60 px-2 py-1 rounded text-xs text-white">
                  <ImageIcon className="w-3 h-3" />
                  <span>已启用相术分析</span>
               </div>
             </div>
           )}
           <input 
             type="file" 
             ref={fileInputRef} 
             onChange={handleFileChange} 
             accept="image/*" 
             className="hidden" 
           />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-mystic-800 to-mystic-accent hover:from-mystic-700 hover:to-purple-500 text-white font-bold py-4 rounded-lg shadow-lg transform transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group mt-2"
        >
          {isLoading ? (
            <span className="animate-pulse">正在沟通星辰...</span>
          ) : (
            <>
              揭示命运 <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default InputForm;
