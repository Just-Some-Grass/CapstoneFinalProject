/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { TrendingUp, Clock, AlertTriangle, CheckSquare, BarChart, Trash2, ShieldCheck, Activity } from "lucide-react";
import { TrialResult } from "../types";

interface AnalyticsPanelProps {
  history: TrialResult[];
  onClearHistory: () => void;
}

export function AnalyticsPanel({ history, onClearHistory }: AnalyticsPanelProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (history.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-500 space-y-3">
        <Activity className="h-10 w-10 text-slate-700 mx-auto" />
        <p className="font-sans text-sm">No vocal history results recorded yet.</p>
        <p className="text-xs text-slate-600 font-mono">Complete voice screening trials to view neural diagnostic trends.</p>
      </div>
    );
  }

  // Calculate clinical statistics
  const totalTrials = history.length;
  const avgReactionTime = Math.round(
    history.reduce((acc, curr) => acc + curr.metrics.reactionTimeMs, 0) / totalTrials
  );
  const avgAccuracy = Math.round(
    history.reduce((acc, curr) => acc + curr.evaluation.wordConfidence, 0) / totalTrials
  );
  const avgTremor = Math.round(
    history.reduce((acc, curr) => acc + curr.evaluation.vocalTremorScore, 0) / totalTrials
  );
  const highestCognitiveRisk = Math.min(...history.map(h => h.riskScore));

  // Helper values for drawing clean trend SVG line
  const graphWidth = 560;
  const graphHeight = 160;
  const padding = 30;

  const pointsReactionTime = history.map((trial, idx) => {
    const x = padding + (idx / Math.max(1, totalTrials - 1)) * (graphWidth - padding * 2);
    // Reaction times range, e.g. 200 ms - 1500 ms
    const normalizedY =
      graphHeight -
      padding -
      ((trial.metrics.reactionTimeMs - 200) / (1500 - 200)) * (graphHeight - padding * 2);
    return { x, y: Math.max(padding, Math.min(graphHeight - padding, normalizedY)), item: trial };
  });

  const pointsAccuracy = history.map((trial, idx) => {
    const x = padding + (idx / Math.max(1, totalTrials - 1)) * (graphWidth - padding * 2);
    // Accuracy 0 - 100
    const normalizedY =
      graphHeight -
      padding -
      (trial.evaluation.wordConfidence / 100) * (graphHeight - padding * 2);
    return { x, y: Math.max(padding, Math.min(graphHeight - padding, normalizedY)), item: trial };
  });

  // Risk stratification grouping
  const riskGroups = history.reduce(
    (acc, curr) => {
      acc[curr.classification] = (acc[curr.classification] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div id="analytics-panel" className="space-y-6">
      {/* Overview Stat Widgets */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-none">
        {/* Stat 1 */}
        <div className="bg-slate-950 border-2 border-slate-800 rounded-none p-4 space-y-1 shadow-none">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-slate-400">Total Trials</span>
            <Activity className="h-3.5 w-3.5 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-100">{totalTrials}</div>
          <p className="text-[10px] text-slate-500 font-mono font-medium">Standard test units</p>
        </div>

        {/* Stat 2 */}
        <div className="bg-slate-950 border-2 border-slate-800 rounded-none p-4 space-y-1 shadow-none">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-slate-400">Avg Reaction Latency</span>
            <Clock className="h-3.5 w-3.5 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-100">{avgReactionTime} <span className="text-xs font-mono font-medium text-slate-500">ms</span></div>
          <p className={`text-[10px] font-mono ${avgReactionTime > 800 ? "text-amber-500" : "text-emerald-400"}`}>
            {avgReactionTime > 800 ? "Slowed (At risk limit)" : "Healthy initiation range"}
          </p>
        </div>

        {/* Stat 3 */}
        <div className="bg-slate-950 border-2 border-slate-800 rounded-none p-4 space-y-1 shadow-none">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-slate-400">Avg Pronunciation</span>
            <CheckSquare className="h-3.5 w-3.5 text-teal-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-100">{avgAccuracy}%</div>
          <p className={`text-[10px] font-mono ${avgAccuracy > 80 ? "text-emerald-400" : "text-amber-500"}`}>
            {avgAccuracy > 80 ? "Good articulative seal" : "Moderate slur identified"}
          </p>
        </div>

        {/* Stat 4 */}
        <div className="bg-slate-950 border-2 border-slate-800 rounded-none p-4 space-y-1 shadow-none">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-slate-400">Min Dialect Score</span>
            <TrendingUp className="h-3.5 w-3.5 text-purple-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-100">{highestCognitiveRisk} <span className="text-xs font-mono font-medium text-slate-500">/100</span></div>
          <p className="text-[10px] text-slate-500 font-mono">Cognitive Neuromotor Index</p>
        </div>
      </div>

      {/* Analytical Trends Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Trend Graph 1: Latency */}
        <div className="bg-slate-950 border-2 border-slate-800 rounded-none p-5 space-y-3 shadow-none">
          <div className="flex items-center justify-between border-b-2 border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-amber-400" />
              <h4 className="font-mono text-xs font-bold uppercase text-slate-200">Stimulus Reaction Latency (ms)</h4>
            </div>
            <span className="text-[9px] font-mono text-slate-500">TARGET REF: &lt;800ms</span>
          </div>

          <div className="relative">
            {totalTrials < 2 ? (
              <div className="h-40 flex items-center justify-center text-xs font-mono text-slate-500 italic">
                Requires at least 2 test logs to compile time series curves.
              </div>
            ) : (
              <svg className="w-full h-40 overflow-visible" viewBox={`0 0 ${graphWidth} ${graphHeight}`}>
                {/* Horizontal reference bands */}
                <line x1={padding} y1={padding + (graphHeight - padding*2)*0.4} x2={graphWidth - padding} y2={padding + (graphHeight - padding*2)*0.4} stroke="rgba(245, 158, 11, 0.2)" strokeDasharray="3 3" />
                <text x={graphWidth - padding - 80} y={padding + (graphHeight - padding*2)*0.4 - 5} fill="rgba(245, 158, 11, 0.4)" className="text-[9px] font-mono">Hesitation Border (800ms)</text>

                {/* Connection Line */}
                <path
                  d={pointsReactionTime.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ")}
                  fill="none"
                  stroke="url(#latencyGrad)"
                  strokeWidth="3.5"
                  strokeLinecap="square"
                />

                {/* Data Nodes */}
                {pointsReactionTime.map((p, i) => (
                  <g key={i}>
                    <rect
                      x={p.x - 3}
                      y={p.y - 3}
                      width={6}
                      height={6}
                      fill="#f59e0b"
                      className="cursor-pointer transition-all duration-155"
                      onMouseEnter={() => setHoveredIndex(i)}
                      onMouseLeave={() => setHoveredIndex(null)}
                    />
                    {hoveredIndex === i && (
                      <g>
                        <rect x={p.x - 45} y={p.y - 28} width={90} height={20} rx={0} fill="#0f172a" stroke="#f59e0b" strokeWidth="1" />
                        <text x={p.x} y={p.y - 15} fill="#f1f5f9" className="text-[10px] font-mono text-center" textAnchor="middle">
                          {p.item.metrics.reactionTimeMs} ms [{p.item.targetWord}]
                        </text>
                      </g>
                    )}
                  </g>
                ))}

                {/* Gradients definition */}
                <defs>
                  <linearGradient id="latencyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#ef4444" />
                  </linearGradient>
                </defs>
              </svg>
            )}
          </div>
        </div>

        {/* Trend Graph 2: Pronunciation Accuracy */}
        <div className="bg-slate-955 bg-slate-950 border-2 border-slate-800 rounded-none p-5 space-y-3 shadow-none">
          <div className="flex items-center justify-between border-b-2 border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <h4 className="font-mono text-xs font-bold uppercase text-slate-200">Pronunciation Confidence (%)</h4>
            </div>
            <span className="text-[9px] font-mono text-slate-500">TARGET REF: &gt;80%</span>
          </div>

          <div className="relative">
            {totalTrials < 2 ? (
              <div className="h-40 flex items-center justify-center text-xs font-mono text-slate-500 italic">
                Requires at least 2 test logs to compile time series curves.
              </div>
            ) : (
              <svg className="w-full h-40 overflow-visible" viewBox={`0 0 ${graphWidth} ${graphHeight}`}>
                {/* Horizontal reference bands */}
                <line x1={padding} y1={padding + (graphHeight - padding*2)*0.2} x2={graphWidth - padding} y2={padding + (graphHeight - padding*2)*0.2} stroke="rgba(16, 185, 129, 0.2)" strokeDasharray="3 3" />
                <text x={graphWidth - padding - 80} y={padding + (graphHeight - padding*2)*0.2 - 5} fill="rgba(16, 185, 129, 0.4)" className="text-[9px] font-mono">Optimal Seal (&gt;80%)</text>

                {/* Connection Line */}
                <path
                  d={pointsAccuracy.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ")}
                  fill="none"
                  stroke="url(#accuracyGrad)"
                  strokeWidth="3.5"
                  strokeLinecap="square"
                />

                {/* Data Nodes */}
                {pointsAccuracy.map((p, i) => (
                  <g key={i}>
                    <rect
                      x={p.x - 3}
                      y={p.y - 3}
                      width={6}
                      height={6}
                      fill="#10b981"
                      className="cursor-pointer transition-all duration-155"
                      onMouseEnter={() => setHoveredIndex(i)}
                      onMouseLeave={() => setHoveredIndex(null)}
                    />
                    {hoveredIndex === i && (
                      <g>
                        <rect x={p.x - 45} y={p.y - 28} width={90} height={20} rx={0} fill="#0f172a" stroke="#10b981" strokeWidth="1" />
                        <text x={p.x} y={p.y - 15} fill="#f1f5f9" className="text-[10px] font-mono" textAnchor="middle">
                          {p.item.evaluation.wordConfidence}% [{p.item.targetWord}]
                        </text>
                      </g>
                    )}
                  </g>
                ))}

                {/* Gradients definition */}
                <defs>
                  <linearGradient id="accuracyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Chronological Table of Tests */}
      <div className="bg-slate-950 border-2 border-slate-800 rounded-none p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-indigo-950/20 pb-3">
          <div className="flex items-center space-x-2">
            <BarChart className="h-4 w-4 text-cyan-400" />
            <h4 className="font-sans font-medium text-slate-100">Historic Cognitive Trial Register</h4>
          </div>
          <button
            onClick={onClearHistory}
            className="cursor-pointer flex items-center space-x-1.5 px-3 py-1.5 rounded-none border border-slate-800 bg-slate-950 hover:bg-rose-955 hover:bg-rose-950 hover:border-rose-800 text-slate-400 hover:text-rose-300 transition-all text-xs font-mono"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Wipe Records</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 uppercase tracking-wider font-mono text-[10px]">
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Command Word</th>
                <th className="py-2.5 px-3">Reaction Latency</th>
                <th className="py-2.5 px-3">Pronunciation Accuracy</th>
                <th className="py-2.5 px-3">Vocal Tremor Level</th>
                <th className="py-2.5 px-3">Class Stratification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans text-slate-300">
              {history.map((trial) => (
                <tr key={trial.id} className="hover:bg-slate-800/30 transition-all">
                  <td className="py-3 px-3 font-mono text-slate-400">
                    {new Date(trial.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-mono bg-slate-950 text-cyan-400 border border-slate-800 px-2 py-0.5 rounded-none uppercase font-semibold">
                      {trial.targetWord}
                    </span>
                  </td>
                  <td className={`py-3 px-3 font-mono ${trial.metrics.reactionTimeMs > 800 ? "text-amber-400" : "text-slate-300"}`}>
                    {trial.metrics.reactionTimeMs} ms
                  </td>
                  <td className="py-3 px-3 font-mono text-emerald-400 font-semibold">
                    {trial.evaluation.wordConfidence}%
                  </td>
                  <td className="py-3 px-3 font-mono">
                    {trial.evaluation.vocalTremorScore}%
                  </td>
                  <td className="py-3 px-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-none text-[10px] font-mono border ${
                      trial.classification === "Optimal Cognitive Voice Profile"
                        ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-400"
                        : trial.classification === "Subclinical Cognitive Hesitation"
                        ? "bg-indigo-950/40 border-indigo-500/40 text-indigo-400"
                        : "bg-rose-950/40 border-rose-500/40 text-rose-400"
                    }`}>
                      {trial.classification}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
