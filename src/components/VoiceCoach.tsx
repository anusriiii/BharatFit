import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Loader2, Volume2, Send, User, Bot, Trash2 } from 'lucide-react';
import { GoogleGenAI, Modality } from '@google/genai';
import { motion } from 'motion/react';
import { UserProfile, FitnessPlan } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

interface Props {
  profile: UserProfile;
  plan: FitnessPlan;
}

interface Message {
  role: 'user' | 'ai';
  text: string;
}

export default function VoiceCoach({ profile, plan }: Props) {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('bharatfit_chat_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [];
  });
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const recognitionRef = useRef<any>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const chatRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
      
      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };
    }

    // Initialize Chat Session
    let initialMessages = messages;
    if (initialMessages.length === 0) {
      const hasInteracted = localStorage.getItem('bharatfit_has_interacted');
      const initialMessageText = hasInteracted 
        ? "Welcome back! How did you feel about your previous plan? Did you manage to stay consistent?"
        : "Hi! I'm your BharatFit AI Coach. I've just created your personalized plan. What do you think of it?";
      
      localStorage.setItem('bharatfit_has_interacted', 'true');
      initialMessages = [{ role: 'ai', text: initialMessageText }];
      setMessages(initialMessages);
    }

    let apiHistory = initialMessages.map(msg => ({
      role: msg.role === 'ai' ? 'model' : 'user',
      parts: [{ text: msg.text }]
    }));

    if (apiHistory.length > 0 && apiHistory[0].role === 'model') {
      apiHistory = [
        { role: 'user', parts: [{ text: "Hello" }] },
        ...apiHistory
      ];
    }

    chatRef.current = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: `You are BharatFit's AI Voice Coach. The user is an Indian student with the following profile: Age ${profile.age}, Weight ${profile.weight}kg, Goal: ${profile.goal}, Diet: ${profile.preference}, Budget: ${profile.budget}. You just generated a fitness and diet plan for them. Answer their questions about the plan concisely and encouragingly. Keep responses short, conversational, and practical for an Indian student.`,
      },
      history: apiHistory
    });

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      stopAudio();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, plan]);

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('bharatfit_chat_history', JSON.stringify(messages));
    }
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      recognitionRef.current?.start();
      setIsListening(true);
      stopAudio();
    }
  };

  const stopAudio = () => {
    if (activeSourceRef.current) {
      try { activeSourceRef.current.stop(); } catch(e) {}
      activeSourceRef.current = null;
    }
    setIsSpeaking(false);
  };

  const handleClearChat = () => {
    if (window.confirm('Clear conversation history?')) {
      localStorage.removeItem('bharatfit_chat_history');
      const initialMessageText = "Hi! I'm your BharatFit AI Coach. I've just created your personalized plan. What do you think of it?";
      const initialMessages = [{ role: 'ai', text: initialMessageText }];
      setMessages(initialMessages);
      
      chatRef.current = ai.chats.create({
        model: "gemini-3-flash-preview",
        config: {
          systemInstruction: `You are BharatFit's AI Voice Coach. The user is an Indian student with the following profile: Age ${profile.age}, Weight ${profile.weight}kg, Goal: ${profile.goal}, Diet: ${profile.preference}, Budget: ${profile.budget}. You just generated a fitness and diet plan for them. Answer their questions about the plan concisely and encouragingly. Keep responses short, conversational, and practical for an Indian student.`,
        },
        history: [
          { role: 'user', parts: [{ text: "Hello" }] },
          { role: 'model', parts: [{ text: initialMessageText }] }
        ]
      });
    }
  };

  const handleSend = async () => {
    if (!transcript.trim()) return;
    
    const userText = transcript;
    setTranscript('');
    setIsListening(false);
    recognitionRef.current?.stop();
    stopAudio();
    
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setIsProcessing(true);

    try {
      // 1. Get text response from Chat
      const chatResponse = await chatRef.current.sendMessage({ message: userText });
      const aiText = chatResponse.text;
      
      setMessages(prev => [...prev, { role: 'ai', text: aiText }]);
      setIsProcessing(false);

      // 2. Generate TTS Audio
      const ttsResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: aiText }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
        },
      });

      const base64Audio = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        playAudio(base64Audio);
      }

    } catch (error) {
      console.error("Error processing query:", error);
      setIsProcessing(false);
    }
  };

  const playAudio = async (base64Audio: string) => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    const ctx = audioCtxRef.current;
    
    const binaryString = atob(base64Audio);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const pcm16 = new Int16Array(bytes.buffer);
    const audioBuffer = ctx.createBuffer(1, pcm16.length, 24000);
    const channelData = audioBuffer.getChannelData(0);
    for (let i = 0; i < pcm16.length; i++) {
      channelData[i] = pcm16[i] / 0x7FFF;
    }

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    activeSourceRef.current = source;
    
    setIsSpeaking(true);
    source.onended = () => {
      setIsSpeaking(false);
      activeSourceRef.current = null;
    };
    
    source.start(0);
  };

  return (
    <div className="bg-emerald-50 rounded-3xl border border-emerald-100 p-6 space-y-4 shadow-sm flex flex-col h-[500px]">
      <div className="flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 text-emerald-800 font-bold">
          <Volume2 size={18} />
          <h4>Interactive Voice Coach</h4>
        </div>
        <button 
          onClick={handleClearChat}
          className="text-emerald-600 hover:text-emerald-800 p-1 rounded-lg hover:bg-emerald-100 transition-colors"
          title="Clear Chat History"
        >
          <Trash2 size={16} />
        </button>
      </div>
      <p className="text-sm text-emerald-700/80 shrink-0">
        Tap the microphone to speak. Your voice will be transcribed and sent to the AI.
      </p>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-emerald-600/50 text-sm italic">
            No messages yet. Start speaking!
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-emerald-200 text-emerald-700' : 'bg-emerald-600 text-white'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`p-3 rounded-2xl max-w-[80%] text-sm ${msg.role === 'user' ? 'bg-emerald-200 text-emerald-900 rounded-tr-none' : 'bg-white border border-emerald-100 text-emerald-900 rounded-tl-none shadow-sm'}`}>
                {msg.text}
              </div>
            </div>
          ))
        )}
        
        {isProcessing && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Bot size={16} />
            </div>
            <div className="p-4 rounded-2xl bg-white border border-emerald-100 rounded-tl-none shadow-sm flex items-center gap-2">
              <Loader2 size={16} className="animate-spin text-emerald-600" />
              <span className="text-sm text-emerald-600 font-medium">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Speaking Indicator */}
      {isSpeaking && (
        <div className="bg-white rounded-2xl p-3 flex items-center justify-center gap-3 border border-emerald-100 shadow-sm shrink-0">
          <div className="flex items-center gap-1 h-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <motion.div
                key={i}
                className="w-1 bg-emerald-500 rounded-full"
                animate={{ height: ['20%', '100%', '40%', '80%', '20%'] }}
                transition={{
                  duration: 0.5 + (i * 0.1),
                  repeat: Infinity,
                  repeatType: 'mirror',
                  ease: 'easeInOut',
                }}
              />
            ))}
          </div>
          <span className="text-xs font-bold text-emerald-700">Coach is speaking...</span>
          <button onClick={stopAudio} className="ml-auto text-red-500 hover:text-red-600 p-1">
            <MicOff size={14} />
          </button>
        </div>
      )}

      {/* Input Area */}
      <div className="shrink-0 space-y-3 pt-2 border-t border-emerald-200/50">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={isListening ? "Listening..." : "Type or speak..."}
              className={`w-full px-4 py-3 rounded-xl border outline-none transition-all text-sm ${isListening ? 'border-emerald-500 bg-emerald-50/50 pr-10' : 'border-emerald-200 focus:border-emerald-500'}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSend();
              }}
            />
            {isListening && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
              </div>
            )}
          </div>
          
          <button
            onClick={toggleListening}
            className={`p-3 rounded-xl transition-all flex items-center justify-center shrink-0 ${isListening ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}
            title={isListening ? "Stop listening" : "Start speaking"}
          >
            {isListening ? <MicOff size={20} /> : <Mic size={20} />}
          </button>
          
          <button
            onClick={handleSend}
            disabled={!transcript.trim() || isProcessing}
            className="p-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white rounded-xl transition-all flex items-center justify-center shrink-0"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
