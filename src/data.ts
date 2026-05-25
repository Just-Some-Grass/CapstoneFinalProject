/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ModelLayer, TrialResult } from "./types";

// List of Cognitive Auditory Stimuli for Dementia & Vocal Decline Assessment
export const GOOGLE_SPEECH_COMMANDS = [
  { word: "NO IFS ANDS OR BUTS", category: "Language Repeats", difficulty: "Hard", phonetic: "/noʊ ɪfs ændz ɔːr bʌts/", testGoal: "Standard clinical evaluation for repetition anomalies, indicating conduction aphasia & early dementia decline." },
  { word: "LAVENDER", category: "Short-term Memory", difficulty: "Medium", phonetic: "/ˈlæv.ən.dər/", testGoal: "Auditory lexical recall test. Prolonged onset captures hippocampal retrieval hesitation and memory path lapses." },
  { word: "EARLY BIRD", category: "Semantic Access", difficulty: "Medium", phonetic: "/ˈɜːr.li bɜːrd/", testGoal: "Assesses automatic semantic association speed and historical linguistical schemas." },
  { word: "TOMORROW", category: "Temporal Focus", difficulty: "Easy", phonetic: "/təˈmɔːr.oʊ/", testGoal: "Tests multi-syllabic articulation flow consistency. Micro-stutters show initial structural memory processing strain." },
  { word: "SQUARE CLOCK", category: "Visuospatial Cue", difficulty: "Hard", phonetic: "/skwer klɑːk/", testGoal: "Visuospatial executive command. High reaction delay highlights frontotemporal executive path disconnects." },
  { word: "HAPPY MEMORIES", category: "Acoustic Prosody", difficulty: "Medium", phonetic: "/ˈhæp.i ˈmem.ər.iz/", testGoal: "Acoustic energy & emotional valence tracking. Flatness (monotone) suggests loss of prosodic motor modulation." },
  { word: "SENSORY MOTOR", category: "Coordination", difficulty: "Hard", phonetic: "/ˈsen.sər.i ˈmoʊ.tər/", testGoal: "Assesses bilateral motor velocity and rapid tongue transitions (early muscular apraxia / dysarthria check)." },
  { word: "SEVEN CLOVER", category: "Attention Span", difficulty: "Medium", phonetic: "/ˈsev.ən ˈkloʊ.vər/", testGoal: "Tests combined labiodental and sibilant phonetic switching under dual cognitive loads." },
  { word: "BIRD SONG", category: "Voicing Support", difficulty: "Easy", phonetic: "/bɜːrd sɔːŋ/", testGoal: "Sustained voicing energy test. Measures rapid acoustic decay or micro-tremors in vocal cord motor tension." },
  { word: "PRECISION TIME", category: "Visual-Vocal Planning", difficulty: "Hard", phonetic: "/prɪˈsɪʒ.ən taɪm/", testGoal: "Voice Onset Latency (VOT) assessment. Tracks microsecond cues in speech pre-motor preparation delays." }
];

// PyTorch Simulated Neural Network Layers for Speech Emotion & Pronunciation Assessment
export const PYTORCH_MODEL_LAYERS: ModelLayer[] = [
  {
    name: "Input Spectrogram",
    type: "MFCC Feature Map",
    shape: "[Batch, 1, 40 (coefficients), 99 (time frames)]",
    description: "Converts raw audio waves into Mel-Frequency Cepstral Coefficients (MFCCs) representing vocal acoustics."
  },
  {
    name: "Conv2D Stage 1",
    type: "nn.Conv2d + nn.BatchNorm2d + nn.ReLU",
    shape: "[Batch, 32, 20, 50]",
    description: "Extracts low-level acoustic patterns, frequency transitions, and short phonetic boundaries."
  },
  {
    name: "Conv2D Stage 2",
    type: "nn.Conv2d + nn.BatchNorm2d + nn.ReLU + nn.MaxPool2d",
    shape: "[Batch, 64, 10, 25]",
    description: "Enforces pitch and timbre invariance, recognizing larger phonemic structures safely."
  },
  {
    name: "Reshape/Flatten",
    type: "Tensor View Mapping",
    shape: "[Batch, 25, 640]",
    description: "Prepares spatial temporal feature slices for sequence learning blocks."
  },
  {
    name: "BiDirectional LSTM",
    type: "nn.LSTM(input=640, hidden=256, bidirectional=True)",
    shape: "[Batch, 25, 512]",
    description: "Tracks double-sided temporal dependencies, detecting speech pauses, hesitations, or tremors in time."
  },
  {
    name: "Global Attention Layer",
    type: "MultiHeadAttention",
    shape: "[Batch, 512]",
    description: "Aggregates key features over voice sections, highlighting hesitation gaps and articulation slurs."
  },
  {
    name: "Linear Output Classification",
    type: "nn.Linear(512, 12) + Softmax",
    shape: "[Batch, 12]",
    description: "Outputs logits classifying both Google Speech Commands classes and timing integrity parameters."
  }
];

// Default historical sessions to populate statistics immediately for clean presentation
export const DEFAULT_TRIAL_HISTORY: TrialResult[] = [
  {
    id: "trial-1",
    timestamp: "2026-05-23T10:15:00Z",
    targetWord: "BIRD SONG",
    metrics: {
      reactionTimeMs: 440,
      speechDurationMs: 380,
      pauseDurationMs: 40
    },
    evaluation: {
      wordConfidence: 96,
      hesitationDetected: false,
      articulationScore: 92,
      prosodyFlatness: 12,
      slurringReported: false,
      vocalTremorScore: 8,
      neurologicalInference: "Highly coherent vocal coordination. Fluent, rapid motor sound activation with stable frequency lines; no acoustic dementia biomarkers detected.",
      transcribedText: "BIRD SONG"
    },
    riskScore: 95,
    classification: "Optimal Cognitive Voice Profile"
  },
  {
    id: "trial-2",
    timestamp: "2026-05-23T11:30:00Z",
    targetWord: "LAVENDER",
    metrics: {
      reactionTimeMs: 820,
      speechDurationMs: 690,
      pauseDurationMs: 140
    },
    evaluation: {
      wordConfidence: 81,
      hesitationDetected: true,
      articulationScore: 75,
      prosodyFlatness: 38,
      slurringReported: false,
      vocalTremorScore: 19,
      neurologicalInference: "Noticeable initiation delay during hippocampal memory retrieval. Slight pitch monotone suggests potential early indicators of subclinical linguistic fatigue.",
      transcribedText: "LAVENDER"
    },
    riskScore: 78,
    classification: "Subclinical Cognitive Hesitation"
  },
  {
    id: "trial-3",
    timestamp: "2026-05-23T12:45:00Z",
    targetWord: "NO IFS ANDS OR BUTS",
    metrics: {
      reactionTimeMs: 1240,
      speechDurationMs: 1150,
      pauseDurationMs: 290
    },
    evaluation: {
      wordConfidence: 62,
      hesitationDetected: true,
      articulationScore: 59,
      prosodyFlatness: 62,
      slurringReported: true,
      vocalTremorScore: 35,
      neurologicalInference: "Substantial repetition latency on MMSE phrase. Pre-motor hesitation and minor word bridging. Flat prosody and micro-tremor may indicate early signs of cognitive decline or MCI.",
      transcribedText: "NO IFS... ANDS... BUTS"
    },
    riskScore: 52,
    classification: "Potential MCI Cues"
  }
];

// Clinical documentation sections
export const ACOUSTIC_BIOMARKERS_INFO = [
  {
    title: "Vocal Latency & Processing Timing",
    indicator: "Reaction Time (Onset Latency)",
    impact: "Measures the time from stimulus presentation to initial waveform rise. Delays above 800ms on simple commands often correlate with executive processing lag, lexical retrieval slowing, or micro-apraxia.",
    biomarker: "Central Cognition / Motor Pathways"
  },
  {
    title: "Phonemic Articulation Quality",
    indicator: "Acoustic Clarity & Plosive Rise Time",
    impact: "Examines the sharpness of high-frequency transients. Slurred transitions or weak bilabial seal signals motor clumsiness of cranial nerves (VII, IX, XII) linked with early dysarthria or hypokinetic speech.",
    biomarker: "Neuromuscular Muscular Drive"
  },
  {
    title: "Spectral Energy & Prosodic Contour",
    indicator: "Pitch Stability & Prosody Flatness",
    impact: "Analyzes fundamental frequency (F0) variance. Loss of micro-pitch variations (flat prosody/monotone) is a classic acoustic symptom of Parkinsonian vocal presentation, highlighting damage to basal ganglia modulation.",
    biomarker: "Basal Ganglia Integrity"
  },
  {
    title: "Temporal Hesitation Architecture",
    indicator: "Intra-word Gaps & Stammering Count",
    impact: "Analyzes internal silence clusters. Micro-structural pauses or stutter-insertions identify silent corrections inside linguistic networks, indicating progressive aphasia or cognitive overload.",
    biomarker: "Linguistic Semantic Search"
  }
];
