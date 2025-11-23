
import React, { useEffect, useState, useRef } from 'react';
import { PredictionResult } from '../types';
import { generateAuraImage } from '../services/gemini';
import { ArrowLeft, Moon, Sun, Send, Sparkles, Eye, ScanFace, Image as ImageIcon, X, Ear } from 'lucide-react';

interface ResultViewProps {
  result: PredictionResult;
  userPhoto?: string; 
  onReset: () => void;
  onAskQuestion: (question: string, image?: string) => void;
}

const ResultView: React.FC<ResultViewProps> = ({ result, userPhoto, onReset, onAskQuestion }) => {
  const [auraImage, setAuraImage] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(true);
  const [inputQuestion, setInputQuestion] = useState('');
  const [inputImage, setInputImage] = useState<string | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchImage = async () => {
      setLoadingImage(true);
      const imgUrl = await generateAuraImage(result.auraDescription);
      setAuraImage(imgUrl);
      setLoadingImage(false);
    };
    fetchImage();
  }, [result.auraDescription]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputQuestion.trim() || inputImage) {
      onAskQuestion(inputQuestion, inputImage);
      setInputQuestion('');
      setInputImage(undefined);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setInputImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto p-6 animate-float">
      <button 
        onClick={onReset}
        className="absolute -top-12 left-0 text-gray-400 hover:text-white flex items-center gap-2 text-sm transition-colors group"
      >
        <div className="p-2 bg-white/5 rounded-full group-hover:bg-white/10 transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </div>
        <span>返回</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        
        {/* Left Column: Text Results */}
        <div className="space-y-6">
          {/* Card 1: Personality */}
          <div className="bg-mystic-800/60 backdrop-blur-md border border-mystic-700 p-6 rounded-2xl shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-indigo-500/20 rounded-lg">
                <Moon className="w-5 h-5 text-indigo-300" />
              </div>
              <h2 className="font-serif text-xl text-white">本命性格</h2>
            </div>
            <p className="text-gray-300 leading-relaxed font-light text-sm md:text-base">
              {result.personalityAnalysis}
            </p>
          </div>

          {/* Card 2: Past & Future */}
          <div className="bg-mystic-800/60 backdrop-blur-md border border-mystic-700 p-6 rounded-2xl shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-amber-500/20 rounded-lg">
                <Sun className="w-5 h-5 text-amber-300" />
              </div>
              <h2 className="font-serif text-xl text-white">命运轨迹</h2>
            </div>
            <div className="space-y-4">
                <div>
                    <h3 className="text-xs uppercase tracking-widest text-gray-500 mb-1">过往</h3>
                    <p className="text-gray-300 font-light text-sm">{result.pastSummary}</p>
                </div>
                <div className="w-full h-px bg-mystic-700"></div>
                <div>
                    <h3 className="text-xs uppercase tracking-widest text-gray-500 mb-1">未来</h3>
                    <p className="text-gray-300 font-light text-sm whitespace-pre-line leading-relaxed">
                      {result.futurePrediction}
                    </p>
                </div>
            </div>
          </div>
          
           {/* Card 3: Face & Ear Reading (Conditional) */}
           {userPhoto && result.faceAnalysis && (
            <div className="bg-mystic-800/60 backdrop-blur-md border border-mystic-700 p-6 rounded-2xl shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <ScanFace className="w-5 h-5 text-purple-300" />
                </div>
                <h2 className="font-serif text-xl text-white">相术分析</h2>
              </div>
              
              <div className="flex gap-4 mb-4">
                <div className="w-20 h-20 shrink-0 rounded-lg overflow-hidden border border-mystic-600">
                   <img src={userPhoto} alt="User Upload" className="w-full h-full object-cover" />
                </div>
                <p className="text-gray-300 font-light text-sm italic self-center">
                  "{result.faceAnalysis.summary}"
                </p>
              </div>

              <div className="space-y-4">
                 {/* Face Features */}
                 <div>
                     <h3 className="text-xs uppercase tracking-widest text-gray-500 mb-1 flex items-center gap-1"><Eye className="w-3 h-3" /> 面部特征</h3>
                     <p className="text-gray-300 font-light text-sm">{result.faceAnalysis.features}</p>
                 </div>

                 {/* Ear Analysis Section */}
                 {result.faceAnalysis.ear && result.faceAnalysis.ear.type !== "无" && (
                   <div className="bg-mystic-900/50 rounded-lg p-3 border border-mystic-700/50">
                       <h3 className="text-xs uppercase tracking-widest text-mystic-gold mb-2 flex items-center gap-1">
                         <Ear className="w-3 h-3" /> 耳相揭秘: <span className="text-white ml-1">{result.faceAnalysis.ear.type}</span>
                       </h3>
                       <div className="space-y-2">
                          <div>
                            <span className="text-xs text-gray-400 block">寓意</span>
                            <p className="text-gray-300 font-light text-sm">{result.faceAnalysis.ear.meaning}</p>
                          </div>
                          <div>
                            <span className="text-xs text-gray-400 block">叮嘱</span>
                            <p className="text-gray-300 font-light text-sm">{result.faceAnalysis.ear.note}</p>
                          </div>
                       </div>
                   </div>
                 )}

                 {/* Moles */}
                 {result.faceAnalysis.moles && result.faceAnalysis.moles !== "None" && (
                   <>
                    <div className="w-full h-px bg-mystic-700"></div>
                    <div>
                        <h3 className="text-xs uppercase tracking-widest text-gray-500 mb-1">痣相解析</h3>
                        <p className="text-gray-300 font-light text-sm">{result.faceAnalysis.moles}</p>
                    </div>
                   </>
                 )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Visuals */}
        <div className="space-y-6 flex flex-col">
           {/* Aura Card */}
           <div className="flex-1 bg-mystic-900 border border-mystic-700 rounded-2xl overflow-hidden shadow-2xl relative group min-h-[400px]">
              <div className="absolute inset-0 bg-gradient-to-t from-mystic-900 via-transparent to-transparent z-10"></div>
              
              {loadingImage ? (
                <div className="w-full h-full flex flex-col items-center justify-center space-y-4 animate-pulse">
                   <div className="w-16 h-16 rounded-full border-2 border-mystic-accent border-t-transparent animate-spin"></div>
                   <p className="text-mystic-accent text-sm tracking-widest uppercase">正在显化灵气...</p>
                </div>
              ) : (
                <img 
                  src={auraImage || ''} 
                  alt="Soul Aura" 
                  className="w-full h-full object-cover transition-transform duration-[10s] group-hover:scale-110 absolute inset-0"
                />
              )}

              <div className="absolute bottom-0 left-0 w-full p-6 z-20">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-widest text-gray-400 mb-1">您的灵魂底色</p>
                        <h3 className="font-serif text-3xl text-white" style={{ color: result.luckyColorHex }}>
                            {result.luckyColorName}
                        </h3>
                    </div>
                    <div className="w-12 h-12 rounded-full border-2 border-white/20 shadow-[0_0_20px_rgba(255,255,255,0.3)]" style={{ backgroundColor: result.luckyColorHex }}></div>
                </div>
                <div className="mt-4 p-3 bg-black/40 backdrop-blur-sm rounded-lg border border-white/10">
                    <p className="text-xs text-gray-300 italic opacity-80">"{result.auraDescription}"</p>
                </div>
              </div>
           </div>
        </div>
      </div>

      {/* Quick Chat Input Area */}
      <div className="w-full bg-mystic-800/80 backdrop-blur-lg border border-mystic-700 rounded-2xl p-2 shadow-2xl ring-1 ring-white/10 hover:ring-mystic-accent/50 transition-all group flex flex-col">
        {inputImage && (
          <div className="px-4 pt-2 pb-1 flex">
             <div className="relative h-16 w-16 rounded-lg overflow-hidden border border-mystic-600 group/img">
               <img src={inputImage} alt="Preview" className="w-full h-full object-cover" />
               <button
                 onClick={() => { setInputImage(undefined); if(fileInputRef.current) fileInputRef.current.value = ''; }}
                 className="absolute top-0.5 right-0.5 bg-black/60 rounded-full p-0.5 text-white hover:bg-red-500 transition-colors"
               >
                 <X className="w-3 h-3" />
               </button>
             </div>
          </div>
        )}
        <div className="flex items-center gap-2">
          <div className="pl-4 pr-2">
            <Sparkles className="w-5 h-5 text-mystic-gold animate-pulse" />
          </div>
          <form onSubmit={handleSubmit} className="flex-1 flex items-center">
            <input 
              type="text" 
              value={inputQuestion}
              onChange={(e) => setInputQuestion(e.target.value)}
              placeholder="向大师追问更多细节..."
              className="w-full bg-transparent border-none text-white placeholder-gray-400 focus:outline-none focus:ring-0 py-3"
            />
            
            <input 
              type="file" 
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-mystic-accent/70 hover:text-mystic-accent hover:bg-mystic-accent/10 rounded-lg transition-colors"
              title="上传图片"
            >
              <ImageIcon className="w-5 h-5" />
            </button>

            <button 
              type="submit"
              disabled={!inputQuestion.trim() && !inputImage}
              className="p-3 bg-mystic-accent text-white rounded-xl hover:bg-purple-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ml-2"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResultView;
