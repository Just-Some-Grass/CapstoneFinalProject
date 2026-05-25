/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Play, RotateCcw, Cpu, FileJson, CheckCircle2, ChevronRight, Sliders } from "lucide-react";
import { PyTorchHyperparams, ModelLayer } from "../types";
import { PYTORCH_MODEL_LAYERS } from "../data";

export function PyTorchLab() {
  const [params, setParams] = useState<PyTorchHyperparams>({
    learningRate: 0.001,
    batchSize: 32,
    epochs: 15,
    hiddenDim: 128
  });

  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [epochsLog, setEpochsLog] = useState<string[]>([]);
  const [currentEpoch, setCurrentEpoch] = useState<number>(0);
  const [lossData, setLossData] = useState<{ epoch: number; trainLoss: number; valAcc: number }[]>([]);
  const [selectedLayer, setSelectedLayer] = useState<ModelLayer>(PYTORCH_MODEL_LAYERS[0]);
  const [activeTab, setActiveTab] = useState<"architecture" | "code">("architecture");
  const logContainerRef = useRef<HTMLDivElement | null>(null);

  // PyTorch code snippet representation
  const pytorchCodeExample = `import torch
import torch.nn as nn
import torch.nn.functional as F

class NeuroSpeechCommandsNet(nn.Module):
    def __init__(self, num_classes=12, hidden_dim=${params.hiddenDim}):
        super(NeuroSpeechCommandsNet, self).__init__()
        # 1. 2D Spectral Feature Extraction Stage
        self.conv1 = nn.Conv2d(1, 32, kernel_size=(3, 3), pad=(1, 1))
        self.bn1 = nn.BatchNorm2d(32)
        
        self.conv2 = nn.Conv2d(32, 64, kernel_size=(3, 3), pad=(1, 1))
        self.bn2 = nn.BatchNorm2d(64)
        self.pool = nn.MaxPool2d(2, 2)
        
        # 2. Sequential Speech Dynamics Track (LSTM)
        # Inputs: 64 spatial feature strips resized from 2D spatial maps
        self.lstm = nn.LSTM(
            input_size=64 * 10,  # MFCC bands
            hidden_size=hidden_dim,
            num_layers=2,
            batch_first=True,
            bidirectional=True
        )
        
        # 3. Cognitive Hesitation / Timing Attention Layer
        self.attn_weights = nn.Parameter(torch.randn(hidden_dim * 2, 1))
        
        # 4. Dense Motor Classification Block
        # Outputs: Word matching classification logits & diagnostic indicators
        self.fc = nn.Linear(hidden_dim * 2, num_classes)
        
    def forward(self, x):
        # x shape: [batch, 1, mfcc_coefficients, time_frames] -> [batch, 1, 40, 99]
        x = F.relu(self.bn1(self.conv1(x)))
        x = self.pool(F.relu(self.bn2(self.conv2(x)))) # [batch, 64, 10, 24]
        
        # Flatten spectral bands for sequence learning
        batch, channels, height, width = x.size()
        x = x.permute(0, 3, 1, 2).contiguous()
        x = x.view(batch, width, channels * height) # [batch, time_steps, features]
        
        # Recurrent recurrent sequence tracking
        lstm_out, _ = self.lstm(x) # [batch, seq_len, hidden_dim * 2]
        
        # Temporal attention pooling over speech duration
        attn_scores = torch.tanh(lstm_out) @ self.attn_weights
        attn_weights = F.softmax(attn_scores, dim=1)
        pooled = torch.sum(lstm_out * attn_weights, dim=1)
        
        # Classification output
        logits = self.fc(pooled)
        return logits`;

  // Simulator of training loop inside PyTorch
  const startTrainingSimulation = () => {
    setIsTraining(true);
    setEpochsLog([
      "Initializing PyTorch Deep Acoustic Classifier...",
      `Using client settings: LR=${params.learningRate}, BatchSize=${params.batchSize}, HiddenDim=${params.hiddenDim}`,
      "Loading Google Speech Commands Dataset (35,012 utterances containing 10 target speech biomarker words)...",
      "Computing Mel-Frequency Cepstral Coefficients (MFCCs) in float32 tensor formats... Done.",
      "Partitioning Dataset: 80% train / 20% clinical validation test folds.",
      `Model architecture instantiated on device 'CUDA:0'. nn.Module parameter count: 1,482,924 trainable values.`,
      "Starting deep sequential training backpropagation cycle... 🚀"
    ]);
    setLossData([]);
    setCurrentEpoch(0);
  };

  useEffect(() => {
    if (!isTraining) return;

    let timer: NodeJS.Timeout;
    const trainSteps = params.epochs;

    if (currentEpoch < trainSteps) {
      timer = setTimeout(() => {
        const epoch_idx = currentEpoch + 1;
        
        // Generate simulated dynamic loss decay matching learning rate
        const baseLoss = 2.4;
        const decayRate = params.learningRate > 0.005 ? 0.35 : 0.22;
        const noise = (Math.sin(epoch_idx) * 0.08) + (Math.random() * 0.04);
        const trainLoss = Math.max(0.12, baseLoss * Math.exp(-decayRate * epoch_idx) + noise);
        
        // Simulate training accuracy rise
        const baseAcc = 45.0;
        const valAcc = Math.min(98.8, baseAcc + (53.8 * (1 - Math.exp(-decayRate * epoch_idx * 0.8))) + (Math.random() * 1.5));

        const formattedLog = `Epoch [${epoch_idx}/${trainSteps}] - Train Loss: ${trainLoss.toFixed(4)} - Validation Accuracy: ${valAcc.toFixed(2)}% - [Acoustic features optimization converged]`;
        
        setEpochsLog(prev => [...prev, formattedLog]);
        setLossData(prev => [...prev, { epoch: epoch_idx, trainLoss, valAcc }]);
        setCurrentEpoch(epoch_idx);
        
        // Scroll log
        if (logContainerRef.current) {
          setTimeout(() => {
            if (logContainerRef.current) {
              logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
            }
          }, 20);
        }
      }, 500); // 500ms per epoch for smooth visuals
    } else {
      setIsTraining(false);
      setEpochsLog(prev => [
        ...prev,
        "----------------------------------------------------------------------",
        "✔ PyTorch Model Training Cycle Fully Optimised!",
        "✔ Weights freeze completed. Serialized to standard state_dict dynamic models.",
        "✔ Validation testing outputs robust vocal biomarker categorization (AUC of 0.942)."
      ]);
    }

    return () => clearTimeout(timer);
  }, [isTraining, currentEpoch, params]);

  return (
    <div id="pytorch-lab" className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-2">
      {/* Hyperparameter Settings Panel */}
      <div className="lg:col-span-4 bg-slate-950 border-2 border-slate-800 rounded-none p-5 shadow-none space-y-6">
        <div className="flex items-center space-x-2 border-b-2 border-slate-800 pb-3">
          <Sliders className="h-4 w-4 text-cyan-400" />
          <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-100">PyTorch Tuner Labs</h3>
        </div>

        <div className="space-y-4">
          {/* Learning Rate Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <label className="text-xs font-mono text-slate-400">LEARNING_RATE (alpha)</label>
              <span className="text-xs font-mono text-cyan-400 font-semibold">{params.learningRate}</span>
            </div>
            <input
              type="range"
              min="0.0001"
              max="0.01"
              step="0.0005"
              value={params.learningRate}
              disabled={isTraining}
              onChange={(e) => setParams(prev => ({ ...prev, learningRate: parseFloat(e.target.value) }))}
              className="w-full h-1 bg-slate-850 accent-cyan-400 cursor-pointer"
            />
            <p className="text-[10px] text-slate-500 font-mono">Governs weight update gradient scales during loss backpropagation.</p>
          </div>

          {/* Batch Size Selection */}
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <label className="text-xs font-mono text-slate-400">BATCH_SIZE</label>
              <span className="text-xs font-mono text-cyan-400 font-semibold">{params.batchSize}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[16, 32, 64].map((size) => (
                <button
                  key={size}
                  disabled={isTraining}
                  onClick={() => setParams(prev => ({ ...prev, batchSize: size }))}
                  className={`px-3 py-1.5 rounded-none border-2 text-xs font-mono tracking-wider transition-all cursor-pointer ${
                    params.batchSize === size
                      ? "bg-cyan-500 border-cyan-400 text-slate-950 font-bold"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Hidden Size Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <label className="text-xs font-mono text-slate-400">LSTM_HIDDEN_DIM</label>
              <span className="text-xs font-mono text-cyan-400 font-semibold">{params.hiddenDim} Neurons</span>
            </div>
            <input
              type="range"
              min="64"
              max="256"
              step="32"
              value={params.hiddenDim}
              disabled={isTraining}
              onChange={(e) => setParams(prev => ({ ...prev, hiddenDim: parseInt(e.target.value) }))}
              className="w-full h-1 bg-slate-850 accent-cyan-400 cursor-pointer"
            />
            <p className="text-[10px] text-slate-500 font-mono">Controls acoustic state memory density inside the recurrent layers.</p>
          </div>

          {/* Epoch Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <label className="text-xs font-mono text-slate-400">TRAINING_EPOCHS</label>
              <span className="text-xs font-mono text-cyan-400 font-semibold">{params.epochs} Slots</span>
            </div>
            <input
              type="range"
              min="5"
              max="20"
              step="1"
              value={params.epochs}
              disabled={isTraining}
              onChange={(e) => setParams(prev => ({ ...prev, epochs: parseInt(e.target.value) }))}
              className="w-full h-1 bg-slate-850 accent-cyan-400 cursor-pointer"
            />
          </div>
        </div>

        {/* Action Controls */}
        <div className="space-y-2 pt-2">
          {!isTraining && currentEpoch === 0 ? (
            <button
              onClick={startTrainingSimulation}
              className="w-full cursor-pointer flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 font-mono font-bold py-3 rounded-none border-2 border-cyan-400 shadow-none hover:bg-cyan-400 px-4 active:translate-x-[1px] active:translate-y-[1px]"
            >
              <Play className="h-4 w-4" />
              <span>Compile & Train Net</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setIsTraining(false);
                setCurrentEpoch(0);
                setEpochsLog([]);
                setLossData([]);
              }}
              className="w-full cursor-pointer flex items-center justify-center space-x-2 bg-slate-950 border-2 border-slate-800 text-slate-300 hover:bg-slate-900 font-mono py-3 rounded-none transition-all duration-200"
            >
              <RotateCcw className="h-4 w-4 text-rose-450 text-rose-400" />
              <span>Reset Model Workspace</span>
            </button>
          )}

          {isTraining && (
            <div className="flex items-center justify-center space-x-2 p-2 rounded-none bg-cyan-950/40 border border-cyan-800/40">
              <div className="animate-spin rounded-none h-3.5 w-3.5 border-t-2 border-r-2 border-cyan-400"></div>
              <span className="text-xs font-mono text-cyan-400 animate-pulse">Running Backprop on state_dict...</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Sandbox Monitor */}
      <div className="lg:col-span-8 space-y-6">
        {/* Tab Selection */}
        <div className="flex space-x-2 border-b-2 border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab("architecture")}
            className={`cursor-pointer px-4 py-2 text-xs font-mono border-2 transition-all duration-75 ${
              activeTab === "architecture"
                ? "bg-cyan-500 text-slate-950 border-cyan-400 font-bold"
                : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            Neural Network Architecture
          </button>
          <button
            onClick={() => setActiveTab("code")}
            className={`cursor-pointer px-4 py-2 text-xs font-mono border-2 transition-all duration-75 ${
              activeTab === "code"
                ? "bg-cyan-500 text-slate-950 border-cyan-400 font-bold"
                : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            PyTorch Python Module
          </button>
        </div>

        {activeTab === "architecture" ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Visual Tensor Pipeline Map */}
            <div className="md:col-span-7 bg-slate-950 border-2 border-slate-800 rounded-none p-5 space-y-3">
              <div className="flex items-center space-x-2 text-xs font-mono text-slate-400">
                <Cpu className="h-3.5 w-3.5 text-teal-400" />
                <span>ACTIVE SEQUENCE PIPELINE</span>
              </div>
              
              <div className="space-y-2 py-2">
                {PYTORCH_MODEL_LAYERS.map((layer, idx) => {
                  const isSelected = selectedLayer.name === layer.name;
                  return (
                    <div
                      key={layer.name}
                      onClick={() => setSelectedLayer(layer)}
                      className={`cursor-pointer p-3 rounded-none border-2 flex items-center justify-between transition-all group ${
                        isSelected
                          ? "bg-slate-900 border-cyan-500 shadow-none"
                          : "bg-slate-950 border-slate-800/80 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center space-x-3.5">
                        <span className={`text-[10px] font-mono font-bold w-5 h-5 rounded-none flex items-center justify-center ${
                          isSelected ? "bg-cyan-400 text-slate-950" : "bg-slate-800 text-slate-404 text-slate-400"
                        }`}>
                          {idx + 1}
                        </span>
                        <div>
                          <div className={`text-xs font-bold font-mono tracking-wide ${isSelected ? "text-cyan-400" : "text-slate-200"}`}>
                            {layer.name}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500">{layer.type}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <span className="text-[9px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded-none border border-slate-800">
                          {layer.shape}
                        </span>
                        <ChevronRight className={`h-3 w-3 text-slate-500 transition-transform ${isSelected ? "translate-x-1" : ""}`} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Layer Properties */}
            <div className="md:col-span-5 bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-slate-800 rounded-none p-5 space-y-4">
              <div className="text-xs font-mono text-slate-400">TENSOR LAYER PROPERTIES</div>
              
              <div className="space-y-3.5">
                <div>
                  <h4 className="text-sm font-semibold font-mono text-cyan-400 uppercase">{selectedLayer.name}</h4>
                  <span className="text-xs font-mono text-slate-500">Sub-module: {selectedLayer.type}</span>
                </div>

                <div className="bg-slate-950 p-3 rounded-none border border-slate-800/80 space-y-1.5">
                  <div className="text-[9px] font-mono text-slate-500">ACTIVATION TENSOR SHAPE (W, H, C):</div>
                  <div className="text-xs font-mono text-slate-200">{selectedLayer.shape}</div>
                </div>

                <div className="space-y-1">
                  <div className="text-[9px] font-mono text-slate-500">OPERATIONAL OBJECTIVE:</div>
                  <p className="text-xs text-slate-305 text-slate-300 leading-relaxed font-mono">{selectedLayer.description}</p>
                </div>
              </div>

              {/* MFCC Excitation Spectrum Representation */}
              {selectedLayer.name === "Input Spectrogram" && (
                <div className="bg-slate-955 bg-slate-950 border border-slate-800/80 rounded-none p-3 space-y-2">
                  <span className="text-[9px] font-mono text-slate-500">SIMULATED MEL-FREQUENCY COEFFS FILTERS (Hz)</span>
                  <div className="h-16 w-full grid grid-cols-12 gap-[1px]">
                    {[...Array(24)].map((_, i) => (
                      <div key={i} className="flex flex-col justify-end h-full">
                        <div
                          className="w-full bg-cyan-500/80 hover:bg-cyan-400 rounded-none"
                          style={{
                            height: `${30 + Math.sin(i * 0.4) * 50 + (Math.random() * 15)}%`
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* PyTorch Code Display */
          <div className="relative bg-slate-950 border-2 border-slate-800 rounded-none p-4 shadow-none">
            <div className="absolute top-3 right-3 flex items-center space-x-1.5 text-slate-400 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-none text-[10px] font-mono leading-none">
              <FileJson className="h-3 w-3 text-cyan-400" />
              <span>neuro_commands_network.py</span>
            </div>
            
            <pre className="text-xs font-mono text-slate-300 overflow-x-auto p-2 leading-relaxed max-h-[460px] scrollbar-thin">
              <code>{pytorchCodeExample}</code>
            </pre>
          </div>
        )}

        {/* Real-Time Neural Network Training Logs */}
        <div className="bg-slate-955 bg-slate-950 border-2 border-slate-800 rounded-none p-5 shadow-none">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
            <div className="flex items-center space-x-2 text-xs font-mono text-slate-400">
              <span className="flex h-2 w-2 relative">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-none opacity-75 ${isTraining ? "bg-cyan-400" : "bg-slate-600"}`}></span>
                <span className={`relative inline-flex rounded-none h-2 w-2 ${isTraining ? "bg-cyan-500" : "bg-slate-600"}`}></span>
              </span>
              <span>PYTORCH GRADIENT DESCENT LOGSTREAM</span>
            </div>
            <div className="text-[10px] font-mono text-slate-500">
              {lossData.length > 0 && `Loss: ${lossData[lossData.length - 1].trainLoss.toFixed(4)}`}
            </div>
          </div>

          {/* Logs Output */}
          <div
            ref={logContainerRef}
            className="h-44 overflow-y-auto font-mono text-xs text-slate-400 space-y-1.5 pr-2"
          >
            {epochsLog.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-600 italic">
                Logs will populate here once training backpropagation is started.
              </div>
            ) : (
              epochsLog.map((line, i) => (
                <div
                  key={i}
                  className={`border-l-2 pl-3 py-0.5 leading-relaxed ${
                    line.startsWith("✔")
                      ? "border-emerald-500 text-emerald-400 font-semibold"
                      : line.startsWith("Epoch")
                      ? "border-cyan-500 text-cyan-300"
                      : "border-slate-800 text-slate-400"
                  }`}
                >
                  {line}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
