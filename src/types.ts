/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Types of cognitive speech assessment

export interface SpeechEvaluationResult {
  wordConfidence: number;      // 0 - 100
  hesitationDetected: boolean;  // Atypical pauses or delay
  articulationScore: number;   // Clarity and motor coordination (0 - 100)
  prosodyFlatness: number;     // Monotone/prosody loss rating (0 - 100)
  slurringReported: boolean;   // Presence of slurring/dysarthria signs
  vocalTremorScore: number;    // Steady vs Shaky voice (0 - 100)
  neurologicalInference: string; // Detail clinical acoustic report
  transcribedText: string;     // Text captured by the engine
}

export interface VocalMetrics {
  reactionTimeMs: number;       // Latency to speak (visual cue to audio start)
  speechDurationMs: number;     // Time spent articulating the word
  pauseDurationMs: number;      // Pause before completion
  pitchVarianceHz?: number;     // Pitch fluctuations
}

export interface TrialResult {
  id: string;
  timestamp: string;
  targetWord: string;
  metrics: VocalMetrics;
  evaluation: SpeechEvaluationResult;
  riskScore: number;            // Combined scale 0 - 100 representing cognitive vocal health index
  classification: "Optimal Cognitive Voice Profile" | "Subclinical Cognitive Hesitation" | "Potential MCI Cues" | "High Dementia Decline Risk";
  audioUrl?: string;            // Local blob URL for recording playback
}

export interface PyTorchHyperparams {
  learningRate: number;
  batchSize: number;
  epochs: number;
  hiddenDim: number;
}

export interface ModelLayer {
  name: string;
  type: string;
  shape: string;
  description: string;
}
