import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';

/**
 * Live Hacker-style Code Terminal + Dynamic Telemetry Waveform Chart
 * Continuously ticks with real exam/submission metrics from TeacherDashboard.
 */
export default function HackerTelemetryWidget({ subs = [], testsCount = 0, avgScore = 0 }) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setTick(t => (t + 1) % 10000);
    }, 1200);
    return () => clearInterval(id);
  }, []);

  // Build real telemetry log lines from recent submissions + tests
  const logPool = useMemo(() => {
    const recent = (subs || []).slice(0, 12).map((s, idx) => {
      const total = Number(s.totalMarks) || Number(s.test?.questionsCount) || 50;
      const sc = Number(s.score ?? s.mcqScore ?? 0);
      const pct = total > 0 ? Math.min(100, Math.round((sc / total) * 100)) : 0;
      const rawName = (s.student?.name || s.studentName || `STU_${100 + idx}`).split(' ')[0];
      const code = s.testCode || s.test?.testCode || 'EXM';
      return {
        tag: pct >= 70 ? 'PASS' : pct >= 45 ? 'SYNC' : 'WARN',
        color: pct >= 70 ? '#00DA92' : pct >= 45 ? '#38bdf8' : '#a78bfa',
        text: `eval(${code}) :: user="${rawName}" -> ${sc}/${total} (${pct}%)`
      };
    });

    const sysLines = [
      { tag: 'SYS ', color: '#00DA92', text: `kernel.init(trinetra_v4) :: nodes=ONLINE | tests=${testsCount}` },
      { tag: 'DB  ', color: '#38bdf8', text: `stream.submissions(${subs.length}) :: avg=${avgScore}% | crc=OK` },
      { tag: 'SEC ', color: '#7466F6', text: `rate_limit.guard() :: status=PROTECTED | tls=1.3` },
      { tag: 'HASH', color: '#00DA92', text: `verify.merit_ledger() :: blocks=${Math.max(1, subs.length)} | sync=12ms` },
    ];

    return [...recent, ...sysLines];
  }, [subs, testsCount, avgScore]);

  // Visible scrolling 5 lines based on tick
  const visibleLogs = useMemo(() => {
    if (logPool.length === 0) return [];
    const out = [];
    for (let i = 0; i < Math.min(5, logPool.length); i++) {
      out.push(logPool[(tick + i) % logPool.length]);
    }
    return out;
  }, [logPool, tick]);

  // Dynamic waveform points (14 points shifting smoothly each tick)
  const waveData = useMemo(() => {
    const baseScores = (subs || []).slice(0, 14).map(s => {
      const total = Number(s.totalMarks) || Number(s.test?.questionsCount) || 50;
      const sc = Number(s.score ?? s.mcqScore ?? 0);
      return total > 0 ? Math.min(100, Math.max(12, Math.round((sc / total) * 100))) : 40;
    });
    const pts = [];
    for (let i = 0; i < 14; i++) {
      const seed = baseScores.length > 0 ? baseScores[(i + tick) % baseScores.length] : 35 + ((i * 19 + tick * 13) % 55);
      const jitter = ((Math.sin((tick + i) * 0.9) + 1) * 8);
      pts.push(Math.min(96, Math.max(14, Math.round(seed * 0.78 + jitter))));
    }
    return pts;
  }, [subs, tick]);

  const W = 380;
  const H = 112;
  const padX = 10;
  const padY = 12;
  const usableW = W - padX * 2;
  const usableH = H - padY * 2;

  const svgPts = waveData.map((val, i) => {
    const x = padX + (i / (waveData.length - 1)) * usableW;
    const y = padY + usableH - (val / 100) * usableH;
    return { x, y, val };
  });

  const pathD = svgPts.map((p, i) => {
    if (i === 0) return `M${p.x},${p.y}`;
    const prev = svgPts[i - 1];
    const cx = (prev.x + p.x) / 2;
    return `C${cx},${prev.y} ${cx},${p.y} ${p.x},${p.y}`;
  }).join(' ');

  const areaD = `${pathD} L${svgPts[svgPts.length - 1].x},${H - padY} L${svgPts[0].x},${H - padY} Z`;
  const lastPt = svgPts[svgPts.length - 1];
  const liveHex = ((tick * 48271 + 9187) % 65535).toString(16).toUpperCase().padStart(4, '0');
  const liveLatency = 9 + (tick % 9);

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
      gap: 10,
      width: '100%'
    }}>
      {/* LEFT: Hacker Terminal Code Stream */}
      <div style={{
        background: '#090d12',
        border: '1px solid rgba(0, 218, 146, 0.28)',
        borderRadius: 10,
        padding: '10px 12px',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        color: '#e2e8f0',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: 'inset 0 0 24px rgba(0, 218, 146, 0.06)',
        minHeight: 152,
        overflow: 'hidden'
      }}>
        {/* Terminal Top Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: 6, marginBottom: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#E10B05' }} />
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#7466F6' }} />
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#00DA92' }} />
            <span style={{ fontSize: '0.66rem', color: '#94a3b8', marginLeft: 4, fontWeight: 700 }}>
              trinetra@telemetry:~#
            </span>
          </div>
          <span style={{ fontSize: '0.62rem', color: '#00DA92', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#00DA92', animation: 'pulse 1s infinite' }} />
            0x{liveHex}
          </span>
        </div>

        {/* Scrolling Code Lines */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.68rem', lineHeight: 1.35 }}>
          {visibleLogs.map((line, idx) => (
            <motion.div
              key={`${tick}-${idx}`}
              initial={{ opacity: 0.45, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                opacity: idx === visibleLogs.length - 1 ? 1 : 0.72 + idx * 0.06
              }}
            >
              <span style={{ color: line.color, fontWeight: 800, flexShrink: 0 }}>[{line.tag}]</span>
              <span style={{ color: idx === visibleLogs.length - 1 ? '#ffffff' : '#cbd5e1', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {line.text}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Bottom Prompt Line */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, paddingTop: 5, borderTop: '1px dashed rgba(255,255,255,0.08)', fontSize: '0.64rem', color: '#00DA92' }}>
          <span>$ watch -n1 exam_stream <span style={{ animation: 'pulse 0.8s infinite' }}>█</span></span>
          <span style={{ color: '#94a3b8' }}>ping: {liveLatency}ms</span>
        </div>
      </div>

      {/* RIGHT: Live Dynamic Pulse Waveform + Equalizer Bars */}
      <div style={{
        background: '#090d12',
        border: '1px solid rgba(37, 99, 235, 0.35)',
        borderRadius: 10,
        padding: '10px 12px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundImage: 'radial-gradient(circle, rgba(0, 218, 146, 0.14) 1px, transparent 1px)',
        backgroundSize: '16px 16px',
        minHeight: 152,
        overflow: 'hidden'
      }}>
        {/* Top Metrics Strip */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, fontFamily: 'ui-monospace, monospace' }}>
          <span style={{ fontSize: '0.66rem', fontWeight: 800, color: '#38bdf8' }}>
            PULSE_GRAPH // LIVE
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <span style={{ fontSize: '0.62rem', fontWeight: 800, color: '#00DA92', background: 'rgba(0, 218, 146, 0.12)', padding: '2px 6px', borderRadius: 5 }}>
              AVG {avgScore}%
            </span>
            <span style={{ fontSize: '0.62rem', fontWeight: 800, color: '#a78bfa', background: 'rgba(116, 102, 246, 0.14)', padding: '2px 6px', borderRadius: 5 }}>
              PEAK {lastPt.val}%
            </span>
          </div>
        </div>

        {/* Live Oscilloscope SVG */}
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="96" preserveAspectRatio="none" style={{ display: 'block', overflow: 'visible' }}>
          <defs>
            <linearGradient id="hacker-wave-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00DA92" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={areaD} fill="url(#hacker-wave-grad)" />
          <path d={pathD} fill="none" stroke="#00DA92" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx={lastPt.x} cy={lastPt.y} r="4.5" fill="#00DA92" stroke="#ffffff" strokeWidth="1.5" />
        </svg>

        {/* Bottom Equalizer Micro-Bars */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 18 }}>
          {waveData.map((v, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: `${Math.max(20, v)}%`,
                borderRadius: 2,
                background: i === waveData.length - 1 ? '#00DA92' : v >= 70 ? '#2563eb' : 'rgba(116, 102, 246, 0.55)',
                transition: 'height 0.45s ease'
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
