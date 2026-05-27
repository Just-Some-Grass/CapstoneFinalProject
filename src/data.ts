/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ModelLayer, TrialResult } from "./types";

// List of Cognitive Auditory Stimuli for Dementia & Vocal Decline Assessment using official Google Speech Commands
export const GOOGLE_SPEECH_COMMANDS = [
  { word: "YES", category: "Binary Choice", difficulty: "Easy", phonetic: "/jɛs/", testGoal: "Assesses primary motor action activation speed. Prolonged or hesitant voice onset suggests processing lag." },
  { word: "NO", category: "Binary Choice", difficulty: "Easy", phonetic: "/noʊ/", testGoal: "Measures vocal negation latency, testing negative phonetic-motor feedback response loops in temporal lobes." },
  { word: "UP", category: "Spatio-Directional", difficulty: "Easy", phonetic: "/ʌp/", testGoal: "Evaluates rapid voiceless plosive release coordination, checking cranial nerve motor integrity." },
  { word: "DOWN", category: "Spatio-Directional", difficulty: "Easy", phonetic: "/daʊn/", testGoal: "Diphthong glide evaluation. Tracks motor larynx transition consistency and stability." },
  { word: "LEFT", category: "Spatio-Directional", difficulty: "Easy", phonetic: "/lɛft/", testGoal: "Blended consonant-onset verification. Tests fine articulation velocity and lingual focus." },
  { word: "RIGHT", category: "Spatio-Directional", difficulty: "Easy", phonetic: "/raɪt/", testGoal: "Retroflex 'R' initiation tracking. Assesses complex neuromuscular tongue retraction integrity." },
  { word: "ON", category: "State Command", difficulty: "Easy", phonetic: "/ɑːn/", testGoal: "Open vowel resonance test. Measures fundamental frequency power and tone control." },
  { word: "OFF", category: "State Command", difficulty: "Easy", phonetic: "/ɔːf/", testGoal: "Unvoiced dental-labial transition checking. High breathiness indicates potential motor decline." },
  { word: "STOP", category: "Urgent Command", difficulty: "Easy", phonetic: "/stɑːp/", testGoal: "Consonant cluster (/st/) followed by sudden stop. Evaluates rapid motor stop-signal pathways." },
  { word: "GO", category: "Action Command", difficulty: "Easy", phonetic: "/ɡoʊ/", testGoal: "Velar plosive initiation. Micro-hesitation tracks pre-motor cortex semantic mapping." },
  { word: "ZERO", category: "Numeric Recall", difficulty: "Medium", phonetic: "/ˈzɪr.oʊ/", testGoal: "Sibilant fricative onset. High voice-onset lag can indicate parietal lobes lexical retrieval block." },
  { word: "ONE", category: "Numeric Recall", difficulty: "Easy", phonetic: "/wʌn/", testGoal: "Labiovelar glide coordination. Serves as reference acoustic anchor for natural word flow." },
  { word: "TWO", category: "Numeric Recall", difficulty: "Easy", phonetic: "/tuː/", testGoal: "Alveolar stop consonant precision. Flat or weak dental seals reveal muscular tone deterioration." },
  { word: "THREE", category: "Numeric Recall", difficulty: "Medium", phonetic: "/θriː/", testGoal: "Interdental fricative with r-blend. Assesses complex muscular dyspraxia or lisp tremors." },
  { word: "FOUR", category: "Numeric Recall", difficulty: "Easy", phonetic: "/fɔːr/", testGoal: "Labiodental glide with vocal r-coloring. Tracks long vocalization tone flatness/decay." },
  { word: "FIVE", category: "Numeric Recall", difficulty: "Easy", phonetic: "/faɪv/", testGoal: "Double fricative (/f/ and /v/) envelope validation. Measures coordination of rapid vocal fold closures." },
  { word: "SIX", category: "Numeric Recall", difficulty: "Medium", phonetic: "/sɪks/", testGoal: "Double sibilant sequence. High sibilance decay checks respiratory pressure and tone control." },
  { word: "SEVEN", category: "Numeric Recall", difficulty: "Medium", phonetic: "/ˈsɛv.ən/", testGoal: "Disyllabic focal rhythm. Unstable secondary syllable envelope alerts to potential coordination slippage." },
  { word: "EIGHT", category: "Numeric Recall", difficulty: "Easy", phonetic: "/eɪt/", testGoal: "Vowel glide ending in a stop. Verifies rapid tongue elevation and acoustic amplitude cutoff." },
  { word: "NINE", category: "Numeric Recall", difficulty: "Easy", phonetic: "/naɪn/", testGoal: "High nasal resonance. Checks velopharyngeal port closure integrity under short memory pressure." },
  { word: "BED", category: "Noun/Object Recall", difficulty: "Easy", phonetic: "/bɛd/", testGoal: "Bilabial stop followed by voiced alveolar stop. Evaluates precise temporal coordination of the vocal tract." },
  { word: "BIRD", category: "Noun/Object Recall", difficulty: "Easy", phonetic: "/bɜːrd/", testGoal: "Assesses vowel color changes and secondary voicing continuation, pointing to motor stability." },
  { word: "CAT", category: "Noun/Object Recall", difficulty: "Easy", phonetic: "/kæt/", testGoal: "Velar plosive with low front vowel. Ideal for tracking throat muscle flexibility and articulation." },
  { word: "DOG", category: "Noun/Object Recall", difficulty: "Easy", phonetic: "/dɔːɡ/", testGoal: "Voiced alveolar to velar stop. Prolonged voice onset indicates minor pre-motor hesitancy." },
  { word: "HAPPY", category: "Acoustic Prosody", difficulty: "Medium", phonetic: "/ˈhæp.i/", testGoal: "Glottal fricative with high final pitch. Flatness suggests decline in acoustic emotional valence." },
  { word: "HOUSE", category: "Noun/Object Recall", difficulty: "Easy", phonetic: "/haʊs/", testGoal: "Glottal transition into diphthong and sibilant. Evaluates lung pressure and coordination." },
  { word: "MARVIN", category: "Proper Name Recall", difficulty: "Medium", phonetic: "/ˈmɑːr.vɪn/", testGoal: "Bilabial nasal to labiodental fricative. Assesses complex facial motor fluency and sound production." },
  { word: "SHEILA", category: "Proper Name Recall", difficulty: "Medium", phonetic: "/ˈʃiː.lə/", testGoal: "Palato-alveolar fricative leading to lateral liquid vowel. Tracks tongue positioning precision." },
  { word: "TREE", category: "Noun/Object Recall", difficulty: "Medium", phonetic: "/triː/", testGoal: "Voiceless alveolar stop paired with retroflex/liquid. Fine-motor timing index check." },
  { word: "WOW", category: "Acoustic Prosody", difficulty: "Medium", phonetic: "/waʊ/", testGoal: "Exclamatory vocal glide. Evaluates maximum pitch variation bounds and frequency excursion limit." },
  { word: "BACKWARD", category: "Navigational/Motion", difficulty: "Hard", phonetic: "/ˈbækwərd/", testGoal: "Vocal control over complex disyllabic command. Tracks pre-planning delays in speech onset." },
  { word: "FORWARD", category: "Navigational/Motion", difficulty: "Hard", phonetic: "/ˈfɔːrwərd/", testGoal: "Checks labiodental transition followed by r-coloring and terminal alveolar stop. High latency indicates memory-motor gap." },
  { word: "FOLLOW", category: "Action Command", difficulty: "Medium", phonetic: "/ˈfɑːloʊ/", testGoal: "Labiodental fricative and lateral liquid sequence. Evaluates rapid lingual-dental speed." },
  { word: "LEARN", category: "Cognitive State", difficulty: "Medium", phonetic: "/lɜːrn/", testGoal: "Voiced liquid to retroflex and nasal transition. Prolonged articulation shows lexical fatigue cues." },
  { word: "VISUAL", category: "Cognitive State", difficulty: "Hard", phonetic: "/ˈvɪʒ.u.əl/", testGoal: "Voiced sibilant /ʒ/ followed by lateral liquid. Complex multi-stage motor planning and sound execution check." }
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
    targetWord: "BIRD",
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
      transcribedText: "BIRD"
    },
    riskScore: 95,
    classification: "Optimal Cognitive Voice Profile"
  },
  {
    id: "trial-2",
    timestamp: "2026-05-23T11:30:00Z",
    targetWord: "HAPPY",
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
      neurologicalInference: "Noticeable initiation delay during vocal prosody production. Slight tone flattening suggests potential early indicators of subclinical linguistic fatigue.",
      transcribedText: "HAPPY"
    },
    riskScore: 78,
    classification: "Subclinical Cognitive Hesitation"
  },
  {
    id: "trial-3",
    timestamp: "2026-05-23T12:45:00Z",
    targetWord: "VISUAL",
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
      neurologicalInference: "Substantial repetition latency on targeted multi-phonemic command. Pre-motor hesitation and minor word bridging. Flat prosody and micro-tremor may indicate early signs of cognitive decline or MCI.",
      transcribedText: "VIS-U... AL"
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
