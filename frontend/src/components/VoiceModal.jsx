import React, { useState, useEffect, useRef } from 'react';
import { Mic, X, Globe, ShieldCheck } from 'lucide-react';

export default function VoiceModal({ isOpen, onClose, onSendTranscript }) {
  const [activeLang, setActiveLang] = useState('EN');
  const [transcript, setTranscript] = useState('');
  const [translation, setTranslation] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [browserSupported, setBrowserSupported] = useState(true);
  const [inputLevel, setInputLevel] = useState(0);
  const [waveform, setWaveform] = useState(Array(32).fill(10));
  
  const recognitionRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const micStreamRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Check SpeechRecognition support on mount
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setBrowserSupported(false);
    }
  }, []);

  // Initialize SpeechRecognition & AudioContext when modal opens
  useEffect(() => {
    if (!isOpen) return;

    // Reset states
    setTranscript('');
    setTranslation('');
    setIsRecording(false);
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = activeLang === 'EN' ? 'en-IN' : 'hi-IN';

      recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const currentTranscript = finalTranscript || interimTranscript;
        setTranscript(currentTranscript);

        // Auto-detect Hindi characters to switch translation block
        const isHindi = anyHindiChars(currentTranscript);
        if (isHindi) {
          // Simulated bilingual translation
          setTranslation(`[Translated English Query]: "Show case files related to: ${currentTranscript}"`);
        } else {
          setTranslation('');
        }
      };

      recognition.onerror = (err) => {
        console.error('Speech recognition error:', err.error);
      };

      recognition.onend = () => {
        setIsRecording(false);
        stopAudioAnalysis();
      };

      recognitionRef.current = recognition;
    }
    
    return () => {
      stopRecording();
    };
  }, [isOpen, activeLang]);

  const anyHindiChars = (str) => {
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      if (c >= 0x0900 && c <= 0x097f) return true;
    }
    return false;
  };

  // Start Real Audio Analysis with Web Audio API
  const startAudioAnalysis = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;

      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 64; // Smaller buffer size for 32 frequencies list
      source.connect(analyser);
      analyserRef.current = analyser;

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const draw = () => {
        if (!analyserRef.current) return;
        animationFrameRef.current = requestAnimationFrame(draw);
        analyserRef.current.getByteFrequencyData(dataArray);

        // Update levels and waveform
        let sum = 0;
        const normalizedData = Array.from(dataArray).map(val => {
          sum += val;
          // Scale to percentage height (between 5% and 95%)
          return Math.max(5, Math.floor((val / 255) * 90));
        });

        const avgLevel = Math.floor((sum / bufferLength / 255) * 100);
        setInputLevel(avgLevel);
        setWaveform(normalizedData.slice(0, 32));
      };

      draw();
    } catch (err) {
      console.warn('Audio visualization access denied:', err);
      // Fallback fake waveform animation if mic blocked
      const interval = setInterval(() => {
        setWaveform(Array.from({ length: 32 }, () => Math.floor(Math.random() * 80) + 10));
        setInputLevel(Math.floor(Math.random() * 35) + 30);
      }, 100);
      audioContextRef.current = interval; // Save reference to clear
    }
  };

  const stopAudioAnalysis = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
      if (typeof audioContextRef.current.close === 'function') {
        audioContextRef.current.close();
      } else {
        clearInterval(audioContextRef.current); // Clear fallback interval
      }
    }
    analyserRef.current = null;
    audioContextRef.current = null;
    micStreamRef.current = null;
    setInputLevel(0);
    setWaveform(Array(32).fill(10));
  };

  const startRecording = () => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.start();
      setIsRecording(true);
      startAudioAnalysis();
    } catch (err) {
      console.error(err);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    stopAudioAnalysis();
    setIsRecording(false);
  };

  const handleSubmit = () => {
    if (transcript.trim()) {
      onSendTranscript(transcript);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#050A0F]/85 backdrop-blur-md flex items-center justify-center z-50 p-4 select-none">
      
      {/* Container */}
      <div className="w-full max-w-lg bg-[#0D1117]/95 border border-[#30363D] hover:border-ksp-cyan/45 rounded-lg p-6 flex flex-col justify-between items-center glass-card shadow-[0_0_50px_rgba(0,188,212,0.15)] relative">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-full bg-[#161B22] border border-[#30363D] text-ksp-muted hover:text-ksp-text transition-all"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Title Block */}
        <div className="text-center w-full border-b border-[#30363D]/65 pb-3 mb-5 font-mono">
          <h3 className="text-xs font-bold text-ksp-text uppercase tracking-wider flex items-center justify-center gap-2">
            <Mic className="w-4 h-4 text-ksp-cyan" />
            <span>Voice Command Console</span>
          </h3>
          <span className="text-[9px] text-ksp-cyan/80 tracking-widest uppercase block mt-0.5">
            वॉइस कमांड
          </span>
        </div>

        {!browserSupported ? (
          <div className="text-center py-6 text-ksp-danger font-mono text-xs space-y-2">
            <p>⚠️ HTML5 SpeechRecognition is not supported on this browser.</p>
            <p className="text-ksp-muted text-[10px]">Please use Google Chrome browser to enable voice parsing features.</p>
          </div>
        ) : (
          <>
            {/* Language Selection Toggle */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => { setActiveLang('EN'); stopRecording(); }}
                className={`px-4 py-1.5 rounded text-xs font-mono font-bold flex items-center gap-1.5 transition-all border ${
                  activeLang === 'EN'
                    ? 'bg-[#00BCD4] text-[#050A0F] border-[#00BCD4] shadow-[0_0_12px_rgba(0,188,212,0.3)]'
                    : 'bg-[#161B22] text-ksp-muted border-[#30363D] hover:text-ksp-text'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>en-IN (English)</span>
              </button>
              <button
                onClick={() => { setActiveLang('HI'); stopRecording(); }}
                className={`px-4 py-1.5 rounded text-xs font-mono font-bold flex items-center gap-1.5 transition-all border ${
                  activeLang === 'HI'
                    ? 'bg-[#00BCD4] text-[#050A0F] border-[#00BCD4] shadow-[0_0_12px_rgba(0,188,212,0.3)]'
                    : 'bg-[#161B22] text-ksp-muted border-[#30363D] hover:text-ksp-text'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>hi-IN (हिंदी)</span>
              </button>
            </div>

            {/* Circular mic icon button */}
            <div className="relative w-32 h-32 flex items-center justify-center mb-6">
              {isRecording && (
                <>
                  <div className="absolute inset-0 rounded-full border border-ksp-cyan/15 animate-ping opacity-60"></div>
                  <div className="absolute inset-3 rounded-full border-2 border-ksp-cyan/35 border-t-transparent animate-spin"></div>
                </>
              )}
              <button
                onClick={isRecording ? stopRecording : startRecording}
                className={`w-20 h-20 rounded-full flex items-center justify-center border transition-all duration-200 ${
                  isRecording 
                    ? 'bg-ksp-danger/10 border-ksp-danger text-ksp-danger shadow-[0_0_20px_rgba(255,82,82,0.35)]'
                    : 'bg-[#161B22] border-ksp-cyan hover:bg-[#1c232d] text-ksp-cyan shadow-[0_0_15px_rgba(0,188,212,0.25)]'
                }`}
                title={isRecording ? "Stop Recording / रिकॉर्ड रोकें" : "Start Recording / रिकॉर्ड शुरू करें"}
              >
                <Mic className="w-8 h-8" />
              </button>
            </div>

            {/* Audio Waves - Web Audio API dynamic values */}
            <div className="h-14 flex items-end justify-center gap-[2.5px] w-full px-4 mb-4 select-none">
              {waveform.map((val, idx) => (
                <div 
                  key={idx} 
                  className={`w-[3px] rounded-t transition-all duration-100 ${
                    isRecording ? 'bg-ksp-cyan' : 'bg-ksp-muted/40'
                  }`}
                  style={{ 
                    height: `${val}%`,
                    boxShadow: isRecording ? '0 0 4px rgba(0, 188, 212, 0.4)' : undefined
                  }}
                />
              ))}
            </div>

            {/* Live level monitor */}
            <div className="w-full px-2 mb-5">
              <div className="flex justify-between text-[8px] font-mono text-ksp-muted uppercase tracking-wider mb-1">
                <span>Input Level</span>
                <span className="text-ksp-cyan">{inputLevel}%</span>
              </div>
              <div className="w-full bg-[#161B22] h-1 rounded overflow-hidden">
                <div className="bg-ksp-cyan h-full transition-all duration-100" style={{ width: `${inputLevel}%` }}></div>
              </div>
            </div>

            {/* Live transcript block */}
            <div className="w-full bg-[#050A0F] border border-[#30363D] rounded p-4 font-mono text-left space-y-3 mb-2">
              <div className="flex justify-between items-center text-[9px] text-ksp-muted uppercase border-b border-[#30363D]/40 pb-1.5">
                <span>Live Speech Transcript</span>
                <span className="text-ksp-success font-bold flex items-center gap-1">
                  <span className="h-1 w-1 rounded-full bg-ksp-success animate-ping"></span>
                  Telemetry link operational
                </span>
              </div>
              
              <div className="text-xs text-ksp-text leading-relaxed min-h-[30px]">
                {transcript || (isRecording ? 'Listening... Speak now...' : 'Tap mic to dictate query...')}
              </div>

              {translation && (
                <div className="text-[10px] text-ksp-warning border-t border-[#30363D]/20 pt-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>{translation}</span>
                </div>
              )}
            </div>

            {/* Submit query */}
            {!isRecording && transcript.trim() && (
              <button
                onClick={handleSubmit}
                className="w-full py-2 bg-ksp-cyan hover:bg-ksp-cyan-dark text-[#050A0F] font-mono font-bold text-xs uppercase tracking-wider rounded transition-all mt-4 shadow-[0_0_15px_rgba(0,188,212,0.3)]"
              >
                Submit Query
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
