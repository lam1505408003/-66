
import React, { useState } from 'react';
import StarField from './components/StarField';
import InputForm from './components/InputForm';
import ResultView from './components/ResultView';
import ChatInterface from './components/ChatInterface';
import { AppState, PredictionResult, UserProfile } from './types';
import { generatePrediction, initializeChat } from './services/gemini';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.ONBOARDING);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [initialChatMessage, setInitialChatMessage] = useState<string>('');
  const [initialChatImage, setInitialChatImage] = useState<string | undefined>(undefined);

  const handleFormSubmit = async (profile: UserProfile) => {
    setIsLoading(true);
    setUserProfile(profile);
    try {
      // 1. Generate Prediction
      const result = await generatePrediction(profile);
      setPrediction(result);
      
      // 2. Initialize Chat context
      initializeChat(profile, result);

      // 3. Transition
      setAppState(AppState.RESULTS);
    } catch (error) {
      console.error(error);
      alert("天机连接中断，请重试。");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    // When going "back", we keep the userProfile so the form can be pre-filled
    setPrediction(null);
    setAppState(AppState.ONBOARDING);
    setInitialChatMessage('');
    setInitialChatImage(undefined);
  };

  const handleAskQuestion = (question: string, image?: string) => {
    setInitialChatMessage(question);
    setInitialChatImage(image);
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-mystic-900 selection:bg-mystic-accent selection:text-white">
      <StarField />

      <main className="w-full flex-1 flex flex-col items-center justify-center p-4 relative z-10">
        {appState === AppState.ONBOARDING && (
          <InputForm 
            onSubmit={handleFormSubmit} 
            isLoading={isLoading} 
            initialProfile={userProfile}
          />
        )}

        {appState === AppState.RESULTS && prediction && (
          <ResultView 
            result={prediction} 
            userPhoto={userProfile?.photo}
            onReset={handleReset} 
            onAskQuestion={handleAskQuestion}
          />
        )}
      </main>

      <ChatInterface 
        visible={appState === AppState.RESULTS} 
        initialMessage={initialChatMessage}
        initialImage={initialChatImage}
        onMessageConsumed={() => {
          setInitialChatMessage('');
          setInitialChatImage(undefined);
        }}
      />
      
      <footer className="relative z-10 py-4 text-center text-xs text-gray-600">
        <p>&copy; {new Date().getFullYear()} 紫微神諭 (ZiWei Oracle). Powered by Gemini AI.</p>
      </footer>
    </div>
  );
};

export default App;
