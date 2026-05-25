/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";

interface AudioVisualizerProps {
  isRecording: boolean;
  stream: MediaStream | null;
}

export function AudioVisualizer({ isRecording, stream }: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const [audioLevel, setAudioLevel] = useState<number>(0);

  useEffect(() => {
    if (!isRecording || !stream || !canvasRef.current) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      setAudioLevel(0);
      return;
    }

    let audioContext: AudioContext | null = null;
    let analyser: AnalyserNode | null = null;
    let microphone: MediaStreamAudioSourceNode | null = null;
    let javascriptNode: ScriptProcessorNode | null = null;

    try {
      audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      analyser = audioContext.createAnalyser();
      microphone = audioContext.createMediaStreamSource(stream);
      analyser.fftSize = 256;
      microphone.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      const draw = () => {
        if (!canvasRef.current || !ctx || !analyser) return;

        const width = canvas.width;
        const height = canvas.height;

        analyser.getByteFrequencyData(dataArray);

        // Clear canvas with clean white background
        ctx.fillStyle = "rgba(255, 255, 255, 1.0)";
        ctx.fillRect(0, 0, width, height);

        // Draw waveform bars
        const barWidth = (width / bufferLength) * 1.5;
        let barHeight;
        let x = 0;

        let totalScore = 0;

        for (let i = 0; i < bufferLength; i++) {
          barHeight = dataArray[i];
          totalScore += barHeight;

          // Pure #ff0000 waveform bars for contrast on white
          ctx.fillStyle = "rgba(255, 0, 0, 0.95)";
          
          // Center the waveform bars vertically (mirror effect)
          const yPos = (height - barHeight * 0.45) / 2;
          ctx.fillRect(x, yPos, barWidth - 1, barHeight * 0.45);

          x += barWidth;
        }

        const avg = totalScore / bufferLength;
        setAudioLevel(avg);

        animationRef.current = requestAnimationFrame(draw);
      };

      draw();
    } catch (e) {
      console.warn("Real-time Web Audio Analyser is blocked or unsupported. Activating simulated waveguide wave animation:", e);
      
      // Simulated waving canvas if web audio is blocked
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      let count = 0;

      const drawSimulated = () => {
        if (!canvasRef.current || !ctx) return;
        count += 0.15;
        
        const width = canvas.width;
        const height = canvas.height;

        ctx.fillStyle = "rgba(255, 255, 255, 1.0)";
        ctx.fillRect(0, 0, width, height);

        ctx.beginPath();
        ctx.strokeStyle = "rgba(255, 0, 0, 0.95)";
        ctx.lineWidth = 3;

        for (let i = 0; i < width; i++) {
          const y = (height / 2) + Math.sin(i * 0.05 + count) * 15 * Math.sin(count * 0.5);
          if (i === 0) ctx.moveTo(i, y);
          else ctx.lineTo(i, y);
        }
        ctx.stroke();

        ctx.beginPath();
        ctx.strokeStyle = "rgba(255, 0, 0, 0.4)";
        ctx.lineWidth = 1.5;
        for (let i = 0; i < width; i++) {
          const y = (height / 2) + Math.cos(i * 0.03 - count) * 10 * Math.sin(count * 0.3);
          if (i === 0) ctx.moveTo(i, y);
          else ctx.lineTo(i, y);
        }
        ctx.stroke();

        setAudioLevel(Math.abs(Math.sin(count) * 40) + 10);
        animationRef.current = requestAnimationFrame(drawSimulated);
      };

      drawSimulated();
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (audioContext) {
        audioContext.close().catch(() => {});
      }
    };
  }, [isRecording, stream]);

  return (
    <div 
      id="audio-visualizer" 
      className={`relative w-full rounded-none p-4 border transition-all duration-300 overflow-hidden ${
        isRecording 
          ? "bg-white border-[#ff0000]/30 text-slate-800 shadow-md" 
          : "bg-white border-slate-200 text-slate-800 shadow-sm"
      }`}
    >
      <div className="absolute top-3 left-3 flex items-center space-x-2 z-10">
        <span className="relative flex h-2 w-2">
          {isRecording && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-none bg-[#ff0000] opacity-75"></span>
          )}
          <span className={`relative inline-flex rounded-none h-2 w-2 ${isRecording ? "bg-[#ff0000]" : "bg-slate-400"}`}></span>
        </span>
        <span className={`text-xs font-sans font-semibold tracking-wider ${isRecording ? "text-[#ff0000]" : "text-slate-500"}`}>
          {isRecording ? "RECORDING VOCAL SIGNAL" : "MIC STANDBY (AUTO-START ACTIVE)"}
        </span>
      </div>

      <div className="absolute top-3 right-3 z-10">
        <span className={`text-xs font-sans font-bold ${isRecording ? "text-[#ff0000]" : "text-slate-400"}`}>
          {isRecording ? `Amplitude: ${Math.round(audioLevel)}dB` : "0.0dB"}
        </span>
      </div>

      <div className="h-28 w-full flex items-center justify-center">
        {isRecording ? (
          <canvas
            ref={canvasRef}
            width={600}
            height={112}
            className="w-full h-full rounded-none pointer-events-none"
          />
        ) : (
          <div className="text-center text-slate-400 space-y-2">
            <div className="flex justify-center space-x-1.5 h-6 items-center">
              {[...Array(14)].map((_, i) => (
                <div
                  key={i}
                  className="w-1.5 bg-slate-250 rounded-none transition-all duration-300"
                  style={{
                    height: `${4 + Math.sin(i * 1.1) * 6}px`
                  }}
                />
              ))}
            </div>
            <p className="text-xs font-sans font-medium text-slate-400">Standby: speak the word directly to capture automatically</p>
          </div>
        )}
      </div>
    </div>
  );
}
