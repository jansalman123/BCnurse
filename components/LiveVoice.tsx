import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { createPcmBlob, decodeAudioData } from '../services/audioUtils';
import { Mic, MicOff, Volume2, XCircle } from 'lucide-react';

const LiveVoice: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string>('');
  
  // Refs for audio handling
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sessionRef = useRef<Promise<any> | null>(null);
  const sourceNodesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const cleanup = () => {
    // Stop all playing audio
    sourceNodesRef.current.forEach(node => {
        try { node.stop(); } catch(e) {}
    });
    sourceNodesRef.current.clear();

    // Close contexts
    if (audioContextRef.current?.state !== 'closed') {
      audioContextRef.current?.close();
    }
    if (inputContextRef.current?.state !== 'closed') {
      inputContextRef.current?.close();
    }
    
    // Stop mic stream
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }

    // Reset state
    setIsActive(false);
    setStatus('idle');
    sessionRef.current = null;
    nextStartTimeRef.current = 0;
  };

  const startSession = async () => {
    setStatus('connecting');
    setErrorMsg('');
    
    try {
      // 1. Setup Audio Output
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const outputNode = audioContextRef.current.createGain();
      outputNode.connect(audioContextRef.current.destination);

      // 2. Setup Audio Input
      inputContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = inputContextRef.current.createMediaStreamSource(streamRef.current);
      
      // Use ScriptProcessor for capturing raw PCM (Simpler than Worklet for this demo scope)
      const scriptProcessor = inputContextRef.current.createScriptProcessor(4096, 1, 1);
      
      // 3. Connect to Gemini Live
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            console.log("Live Session Opened");
            setStatus('connected');
            setIsActive(true);
            
            // Start processing audio from mic
            scriptProcessor.onaudioprocess = (e) => {
              if (!sessionRef.current) return;
              
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createPcmBlob(inputData);
              
              sessionRef.current.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && audioContextRef.current) {
              const ctx = audioContextRef.current;
              // Ensure we schedule after the current time
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const buffer = await decodeAudioData(
                (new Uint8Array(atob(audioData).split('').map(c => c.charCodeAt(0)))), 
                ctx, 
                24000
              );
              
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(outputNode);
              
              source.onended = () => {
                sourceNodesRef.current.delete(source);
              };
              
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourceNodesRef.current.add(source);
            }
          },
          onclose: () => {
            console.log("Live Session Closed");
            cleanup();
          },
          onerror: (err) => {
            console.error("Live Session Error:", err);
            setErrorMsg("Connection error. Please try again.");
            cleanup();
            setStatus('error');
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
          },
          systemInstruction: `You are a gentle, supportive postpartum companion. 
          Speak calmly, empathetically, and clearly. 
          Help the parent feel heard and supported. 
          If they mention medical issues, advise professional help but stay calm.`
        }
      });
      
      sessionRef.current = sessionPromise;

    } catch (err) {
      console.error("Setup Error:", err);
      setErrorMsg("Failed to access microphone or connect.");
      cleanup();
      setStatus('error');
    }
  };

  useEffect(() => {
    return () => cleanup();
  }, []);

  return (
    <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-8 animate-fade-in max-w-2xl mx-auto">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-slate-900">Voice Companion</h2>
        <p className="text-slate-500 max-w-md mx-auto">
          Talk to NurtureBC hands-free. Perfect for when you're feeding or holding your baby.
        </p>
      </div>

      <div className="relative">
        {/* Visualizer Circles */}
        {status === 'connected' && (
          <>
            <div className="absolute inset-0 bg-rose-400 rounded-full opacity-20 animate-ping"></div>
            <div className="absolute inset-[-12px] bg-rose-300 rounded-full opacity-10 animate-pulse delay-75"></div>
          </>
        )}
        
        <button
          onClick={isActive ? cleanup : startSession}
          disabled={status === 'connecting'}
          className={`relative z-10 w-32 h-32 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl ${
            isActive 
              ? 'bg-rose-500 text-white hover:bg-rose-600 scale-105' 
              : status === 'connecting'
                ? 'bg-slate-200 text-slate-400 cursor-wait'
                : 'bg-white text-rose-500 hover:bg-slate-50 hover:scale-105 border-4 border-rose-50'
          }`}
        >
          {status === 'connecting' ? (
             <div className="w-8 h-8 border-4 border-current border-t-transparent rounded-full animate-spin"></div>
          ) : isActive ? (
            <Volume2 size={48} className="animate-pulse" />
          ) : (
            <Mic size={48} />
          )}
        </button>
      </div>

      <div className="h-8">
        {status === 'connected' && (
          <div className="flex items-center gap-2 text-rose-600 font-medium animate-pulse">
            <span className="w-2 h-2 rounded-full bg-rose-600"></span>
            Listening...
          </div>
        )}
        {status === 'error' && (
           <div className="flex items-center gap-2 text-red-500 font-medium">
             <XCircle size={16} />
             {errorMsg}
           </div>
        )}
      </div>
      
      <div className="bg-blue-50 p-4 rounded-xl text-sm text-blue-800 max-w-md">
        <p className="font-semibold mb-1">Privacy Note</p>
        Audio is processed in real-time and not stored. Your conversation is private.
      </div>
    </div>
  );
};

export default LiveVoice;