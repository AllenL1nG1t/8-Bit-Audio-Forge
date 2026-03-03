import React, { useState, useRef, useEffect } from 'react';
import { Upload, Download, Settings, Music, Cpu, Activity, Play, Square, Loader2 } from 'lucide-react';
import { decodeAudio, applyBitcrusher, audioBufferToWav } from './utils/audio';

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [originalBuffer, setOriginalBuffer] = useState<AudioBuffer | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [bitDepth, setBitDepth] = useState<number>(6);
  const [downsampleFactor, setDownsampleFactor] = useState<number>(4);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setProcessedUrl(null);
    
    // Create URL for original audio playback
    const url = URL.createObjectURL(selectedFile);
    setOriginalUrl(url);

    try {
      setIsProcessing(true);
      const buffer = await decodeAudio(selectedFile);
      setOriginalBuffer(buffer);
    } catch (err) {
      console.error("Error decoding audio:", err);
      alert("Failed to decode audio file. Please try a valid MP3 or WAV file.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleProcess = async () => {
    if (!originalBuffer) return;

    setIsProcessing(true);
    
    // Use setTimeout to allow UI to update before heavy processing blocks the main thread
    setTimeout(async () => {
      try {
        const processedBuffer = applyBitcrusher(originalBuffer, bitDepth, downsampleFactor);
        const wavBlob = audioBufferToWav(processedBuffer);
        const url = URL.createObjectURL(wavBlob);
        
        if (processedUrl) {
          URL.revokeObjectURL(processedUrl);
        }
        
        setProcessedUrl(url);
      } catch (err) {
        console.error("Error processing audio:", err);
        alert("Failed to process audio.");
      } finally {
        setIsProcessing(false);
      }
    }, 50);
  };

  return (
    <div className="min-h-screen p-6 md:p-12 max-w-6xl mx-auto">
      <header className="mb-12 border-b border-white/10 pb-6">
        <h1 className="text-3xl md:text-5xl font-pixel text-neon-green tracking-tighter mb-2">
          8-BIT FORGE
        </h1>
        <p className="font-mono text-sm text-gray-400 uppercase tracking-widest">
          Audio Degradation & Synthesis Module
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Input */}
        <div className="space-y-6">
          <div className="bg-panel-bg border border-white/10 rounded-xl p-6">
            <h2 className="flex items-center gap-2 font-mono text-sm uppercase text-gray-400 mb-4">
              <Upload size={16} /> Input Source
            </h2>
            
            <div 
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer
                ${file ? 'border-neon-green/50 bg-neon-green/5' : 'border-white/20 hover:border-white/40'}`}
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="audio/*" 
                className="hidden" 
              />
              {file ? (
                <div className="space-y-2">
                  <Music className="mx-auto text-neon-green mb-2" size={32} />
                  <p className="font-mono text-sm text-white truncate px-4">{file.name}</p>
                  <p className="font-mono text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="mx-auto text-gray-400 mb-2" size={32} />
                  <p className="font-mono text-sm text-gray-300">Click to select audio file</p>
                  <p className="font-mono text-xs text-gray-500">MP3, WAV, OGG supported</p>
                </div>
              )}
            </div>

            {originalUrl && (
              <div className="mt-6 pt-6 border-t border-white/10">
                <p className="font-mono text-xs text-gray-500 mb-2 uppercase">Original Audio</p>
                <audio controls src={originalUrl} className="w-full h-10 rounded" />
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Controls & Output */}
        <div className="space-y-6">
          <div className="bg-panel-bg border border-white/10 rounded-xl p-6">
            <h2 className="flex items-center gap-2 font-mono text-sm uppercase text-gray-400 mb-6">
              <Settings size={16} /> Processing Parameters
            </h2>

            <div className="space-y-8">
              {/* Bit Depth Control */}
              <div>
                <div className="flex justify-between items-end mb-2">
                  <label className="flex items-center gap-2 font-mono text-sm text-gray-300">
                    <Activity size={14} /> Bit Depth
                  </label>
                  <span className="font-pixel text-neon-green text-xs">{bitDepth}-BIT</span>
                </div>
                <input 
                  type="range" 
                  min="2" 
                  max="16" 
                  step="1" 
                  value={bitDepth} 
                  onChange={(e) => setBitDepth(parseInt(e.target.value))}
                  disabled={isProcessing}
                />
                <div className="flex justify-between mt-1 font-mono text-[10px] text-gray-500">
                  <span>CRUNCHY (2)</span>
                  <span>CLEAN (16)</span>
                </div>
              </div>

              {/* Downsample Control */}
              <div>
                <div className="flex justify-between items-end mb-2">
                  <label className="flex items-center gap-2 font-mono text-sm text-gray-300">
                    <Cpu size={14} /> Sample Rate Reduction
                  </label>
                  <span className="font-pixel text-neon-green text-xs">{downsampleFactor}X</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="16" 
                  step="1" 
                  value={downsampleFactor} 
                  onChange={(e) => setDownsampleFactor(parseInt(e.target.value))}
                  disabled={isProcessing}
                />
                <div className="flex justify-between mt-1 font-mono text-[10px] text-gray-500">
                  <span>SUBTLE (1x)</span>
                  <span>EXTREME (16x)</span>
                </div>
              </div>

              <button
                onClick={handleProcess}
                disabled={!originalBuffer || isProcessing}
                className={`w-full py-4 rounded-lg font-pixel text-xs flex items-center justify-center gap-3 transition-all
                  ${!originalBuffer 
                    ? 'bg-white/5 text-gray-500 cursor-not-allowed' 
                    : 'bg-neon-green text-black hover:bg-[#00CC33] hover:shadow-[0_0_15px_rgba(0,255,65,0.4)]'
                  }`}
              >
                {isProcessing ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    PROCESSING...
                  </>
                ) : (
                  <>
                    <Cpu size={16} />
                    APPLY 8-BIT EFFECT
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Output Section */}
          <div className={`bg-panel-bg border rounded-xl p-6 transition-colors duration-500
            ${processedUrl ? 'border-neon-green/50' : 'border-white/10'}`}>
            <h2 className="flex items-center gap-2 font-mono text-sm uppercase text-gray-400 mb-4">
              <Download size={16} /> Output
            </h2>
            
            {processedUrl ? (
              <div className="space-y-4">
                <audio controls src={processedUrl} className="w-full h-10 rounded" />
                <a 
                  href={processedUrl} 
                  download={`8bit_${file?.name || 'audio.wav'}`}
                  className="block w-full py-3 text-center border border-neon-green text-neon-green font-mono text-sm rounded hover:bg-neon-green/10 transition-colors"
                >
                  DOWNLOAD WAV
                </a>
              </div>
            ) : (
              <div className="h-24 flex items-center justify-center border border-dashed border-white/10 rounded-lg">
                <p className="font-mono text-xs text-gray-600">Awaiting processing...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
