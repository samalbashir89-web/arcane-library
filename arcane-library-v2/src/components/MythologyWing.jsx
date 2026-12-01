import { useState, useRef, useEffect, useCallback } from 'react';

const WORLDS = [
  {
    id: 'greek',
    label: 'Greek',
    sub: 'Olympian Legends',
    color: '#b8a878',
    glow: '#c8b888',
    bg: 'linear-gradient(160deg, #3a3020 0%, #1e1a10 60%, #0a0806 100%)',
    symbol: '⚡',
    archPath: (w, h) => `M ${w*0.27},${h} L ${w*0.27},${h*0.38} A ${w*0.23},${w*0.23} 0,0,1 ${w*0.73},${h*0.38} L ${w*0.73},${h}`,
    accent: 'rgba(200,180,120,0.15)',
    alcoveBg: 'rgba(200,175,120,0.28)',
    alcoveLight: 'rgba(220,195,140,0.18)',
  },
  {
    id: 'norse',
    label: 'Norse',
    sub: 'Tales of Asgard',
    color: '#788898',
    glow: '#90a0b0',
    bg: 'linear-gradient(160deg, #1a2030 0%, #0e1420 60%, #060810 100%)',
    symbol: '᚛',
    archPath: (w, h) => `M ${w*0.24},${h} L ${w*0.24},${h*0.44} C ${w*0.24},${h*0.12} ${w*0.5},${h*0.04} ${w*0.5},${h*0.04} C ${w*0.5},${h*0.04} ${w*0.76},${h*0.12} ${w*0.76},${h*0.44} L ${w*0.76},${h}`,
    accent: 'rgba(120,140,160,0.15)',
    alcoveBg: 'rgba(80,100,130,0.28)',
    alcoveLight: 'rgba(100,120,160,0.15)',
  },
  {
    id: 'egyptian',
    label: 'Egyptian',
    sub: 'Gods of the Nile',
    color: '#c89840',
    glow: '#e0b050',
    bg: 'linear-gradient(160deg, #3a2810 0%, #201408 60%, #0c0804 100%)',
    symbol: '𓂀',
    archPath: (w, h) => `M ${w*0.28},${h} L ${w*0.28},${h*0.18} L ${w*0.72},${h*0.18} L ${w*0.72},${h}`,
    accent: 'rgba(200,150,60,0.2)',
    alcoveBg: 'rgba(200,140,40,0.35)',
    alcoveLight: 'rgba(220,160,60,0.22)',
  },
  {
    id: 'indian',
    label: 'Indian',
    sub: 'Devas & Epics',
    color: '#c87840',
    glow: '#e09050',
    bg: 'linear-gradient(160deg, #301808 0%, #1a0e04 60%, #080402 100%)',
    symbol: '✸',
    archPath: (w, h) => `M ${w*0.25},${h} L ${w*0.25},${h*0.45} C ${w*0.15},${h*0.38} ${w*0.1},${h*0.25} ${w*0.1},${h*0.2} A ${w*0.4},${w*0.44} 0,0,1 ${w*0.9},${h*0.2} C ${w*0.9},${h*0.25} ${w*0.85},${h*0.38} ${w*0.75},${h*0.45} L ${w*0.75},${h}`,
    accent: 'rgba(200,120,60,0.15)',
    alcoveBg: 'rgba(180,100,40,0.32)',
    alcoveLight: 'rgba(200,120,60,0.2)',
  },
  {
    id: 'mesopotamian',
    label: 'Mesopotamian',
    sub: 'Ancient Sagas',
    color: '#a07848',
    glow: '#c09060',
    bg: 'linear-gradient(160deg, #281e10 0%, #160e06 60%, #080402 100%)',
    symbol: '𒀭',
    archPath: (w, h) => `M ${w*0.28},${h} L ${w*0.28},${h*0.18} L ${w*0.72},${h*0.18} L ${w*0.72},${h}`,
    accent: 'rgba(160,120,70,0.15)',
    alcoveBg: 'rgba(160,110,60,0.28)',
    alcoveLight: 'rgba(180,130,80,0.18)',
  },
  {
    id: 'celtic',
    label: 'Celtic',
    sub: 'Myths & Folklore',
    color: '#608050',
    glow: '#80a068',
    bg: 'linear-gradient(160deg, #101e08 0%, #0a1404 60%, #040802 100%)',
    symbol: '☘',
    archPath: (w, h) => `M ${w*0.26},${h} L ${w*0.26},${h*0.18} L ${w*0.74},${h*0.18} L ${w*0.74},${h}`,
    accent: 'rgba(80,120,60,0.15)',
    alcoveBg: 'rgba(60,100,50,0.32)',
    alcoveLight: 'rgba(80,120,60,0.2)',
  },
];

const CATEGORIES = [
  { label: 'Creation',  sub: 'Origin Myths',        symbol: '⊕', iconPath: 'M10,2 L10,18 M2,10 L18,10 M10,10 m-5,0 a5,5 0,1,0 10,0 a5,5 0,1,0,-10,0' },
  { label: 'Gods',      sub: 'Deities & Pantheons', symbol: '☀', iconPath: 'M10,1 L11.5,7 L18,5 L13,10 L18,15 L11.5,13 L10,19 L8.5,13 L2,15 L7,10 L2,5 L8.5,7 Z' },
  { label: 'Heroes',    sub: 'Epic Heroes',         symbol: '⚔', iconPath: 'M3,17 L17,3 M7,17 L17,7 M13,3 L17,7 M3,13 L7,17' },
  { label: 'Legends',   sub: 'Timeless Tales',      symbol: '📖', iconPath: 'M2,4 L2,18 L10,15 L18,18 L18,4 L10,7 Z M10,7 L10,15' },
  { label: 'Creatures', sub: 'Mythical Beings',     symbol: '🐉', iconPath: 'M5,18 C5,18 3,10 7,6 C9,4 10,8 10,8 C10,8 11,4 13,6 C17,10 15,18 15,18' },
  { label: 'Artifacts', sub: 'Sacred Objects',      symbol: '🏺', iconPath: 'M7,4 L6,8 L4,14 L5,18 L15,18 L16,14 L14,8 L13,4 Z M7,4 L13,4 M8,2 L12,2' },
  { label: 'Rituals',   sub: 'Rites & Practices',   symbol: '🕯', iconPath: 'M10,18 C10,18 4,14 4,9 C4,5 7,3 10,3 C13,3 16,5 16,9 C16,14 10,18 10,18 M10,14 C10,14 7,12 7,9 C7,7 10,6 10,6' },
];

const TOTAL = WORLDS.length;
const RADIUS = 480;
const SNAP = 360 / TOTAL;

function CatIcon({ path, isCenter }) {
  const stroke = isCenter ? 'rgba(200,170,240,0.85)' : 'rgba(180,140,220,0.6)';
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" style={{ display: 'block' }}>
      <path
        d={path}
        fill="none"
        stroke={stroke}
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PortalSVG({ world, isCenter }) {
  const W = 220, H = 400;
  const archD = world.archPath(W, H);
  const outerD = `M 0,${H} L 0,0 L ${W},0 L ${W},${H} Z`;

  const atmGradId = `atm-${world.id}`;
  const figLightId = `fig-${world.id}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '100%', display: 'block' }} xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Atmospheric interior gradient — world-specific, radialGradient from top-center, max opacity 0.35 */}
        <radialGradient id={atmGradId} cx="50%" cy="20%" r="60%">
          <stop offset="0%" stopColor={world.alcoveBg} stopOpacity="0.35" />
          <stop offset="100%" stopColor={world.alcoveBg} stopOpacity="0" />
        </radialGradient>
        {/* Figure lighting — tall centered lighter zone suggesting backlighting, max 0.2 opacity */}
        <radialGradient id={figLightId} cx="50%" cy="35%" r="35%">
          <stop offset="0%" stopColor={world.alcoveLight} stopOpacity="0.2" />
          <stop offset="100%" stopColor={world.alcoveLight} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 1. Stone background */}
      <rect width={W} height={H} fill="#121010" />

      {/* 2. Stone texture lines — 12 horizontal at 0.013 opacity */}
      {Array.from({ length: 12 }, (_, k) => (
        <line key={`st-${k}`}
          x1="0" y1={k * (H / 12)}
          x2={W} y2={k * (H / 12)}
          stroke="rgba(255,255,255,1)" strokeWidth="0.5" strokeOpacity="0.013" />
      ))}

      {/* 3. Atmospheric interior gradient — BEFORE arch frame */}
      <rect width={W} height={H} fill={`url(#${atmGradId})`} />

      {/* 4. Figure lighting — tall centered lighter zone */}
      <rect width={W} height={H} fill={`url(#${figLightId})`} />

      {/* 6. Stone pilasters — left and right, slightly lighter #1a1814 */}
      <rect x="0" y="0" width="18" height={H} fill="#1a1814" />
      <rect x={W - 18} y="0" width="18" height={H} fill="#1a1814" />

      {/* 5. Steps at base — 3 rects centered, each wider/taller (stone platform) */}
      <rect x={W * 0.35} y={H * 0.82} width={W * 0.30} height={H * 0.06} fill="#1a1814" />
      <rect x={W * 0.30} y={H * 0.88} width={W * 0.40} height={H * 0.06} fill="#1c1a16" />
      <rect x={W * 0.24} y={H * 0.94} width={W * 0.52} height={H * 0.06} fill="#1e1c18" />

      {/* 7. Arch frame — evenodd, fill #121010, NO glow */}
      <path fillRule="evenodd" fill="#121010"
        d={`${outerD} ${archD} Z`} />

      {/* 8. Arch inner gold trim */}
      <path fill="none" stroke="#8a7040" strokeWidth="0.8" strokeOpacity="0.28"
        d={archD} />

      {/* 9. Stone courses on outer frame — 2-3 very faint horizontal lines */}
      {[0.25, 0.5, 0.75].map((t, i) => (
        <line key={`sc-${i}`}
          x1="0" y1={H * t} x2="18" y2={H * t}
          stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
      ))}
      {[0.25, 0.5, 0.75].map((t, i) => (
        <line key={`scr-${i}`}
          x1={W - 18} y1={H * t} x2={W} y2={H * t}
          stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
      ))}

      {/* 10. World label (isCenter only) */}
      {isCenter && (
        <text x={W / 2} y={H * 0.88} textAnchor="middle"
          fill={world.glow} fillOpacity="0.65" fontSize="11" fontFamily="serif" letterSpacing="2">
          {world.label.toUpperCase()}
        </text>
      )}
    </svg>
  );
}

function ConstellationDome() {
  const stars = Array.from({ length: 60 }, (_, i) => ({
    cx: 10 + (i * 13.7) % 80,
    cy: 5 + (i * 7.3) % 85,
    r: 0.4 + (i % 3) * 0.3,
    opacity: 0.3 + (i % 5) * 0.12,
  }));

  const lines = [
    [0, 5], [5, 12], [12, 18], [18, 3],
    [20, 27], [27, 34], [34, 40], [40, 20],
    [45, 50], [50, 55], [55, 58], [58, 45],
  ];

  return (
    <div style={{
      position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
      width: 800, height: 260,
      borderRadius: '0 0 400px 400px',
      overflow: 'hidden',
      pointerEvents: 'none', zIndex: 2,
    }}>
      <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
        <defs>
          <radialGradient id="domeBg" cx="50%" cy="0%" r="100%">
            <stop offset="0%" stopColor="#180830" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#0c0520" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#060310" stopOpacity="0.6" />
          </radialGradient>
          <radialGradient id="domeGlow" cx="50%" cy="30%" r="40%">
            <stop offset="0%" stopColor="#6030c0" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#6030c0" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="50" cy="0" rx="50" ry="100" fill="url(#domeBg)" />
        <ellipse cx="50" cy="20" rx="30" ry="28" fill="url(#domeGlow)" />
        {lines.map(([a, b], i) => (
          <line key={i}
            x1={stars[a].cx} y1={stars[a].cy}
            x2={stars[b].cx} y2={stars[b].cy}
            stroke="rgba(180,140,255,0.2)" strokeWidth="0.3" />
        ))}
        {stars.map((s, i) => (
          <circle key={i} cx={s.cx} cy={s.cy} r={s.r}
            fill="white" fillOpacity={s.opacity} />
        ))}
        {/* Zodiac ring */}
        <ellipse cx="50" cy="8" rx="36" ry="7"
          fill="none" stroke="rgba(180,130,255,0.25)" strokeWidth="0.6" />
        <text x="50" y="10" textAnchor="middle" fontSize="2.5"
          fill="rgba(180,140,255,0.4)" fontFamily="serif" letterSpacing="0.8">
          {'♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓'}
        </text>
      </svg>
    </div>
  );
}

function RitualCircle() {
  return (
    <div style={{
      position: 'absolute', bottom: '12%', left: '50%', transform: 'translateX(-50%)',
      width: 280, height: 140, pointerEvents: 'none', zIndex: 8,
    }}>
      <svg viewBox="0 0 280 140" style={{ width: '100%', height: '100%' }}>
        <defs>
          <radialGradient id="ritGlow" cx="50%" cy="80%" r="50%">
            <stop offset="0%" stopColor="#7030c0" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#7030c0" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="140" cy="120" rx="130" ry="36" fill="url(#ritGlow)" />
        {[110, 80, 55].map((rx, i) => (
          <ellipse key={i} cx="140" cy="120" rx={rx} ry={rx * 0.28}
            fill="none" stroke="rgba(140,80,220,0.25)" strokeWidth="0.8" />
        ))}
        {/* Open book */}
        <g transform="translate(110, 80)">
          <rect x="0" y="0" width="60" height="42" rx="2"
            fill="#1a1410" stroke="rgba(180,140,80,0.4)" strokeWidth="0.8" />
          <line x1="30" y1="2" x2="30" y2="40" stroke="rgba(180,140,80,0.5)" strokeWidth="0.8" />
          {[8, 14, 20, 26, 32].map(y => (
            <g key={y}>
              <line x1="4" y1={y} x2="26" y2={y} stroke="rgba(255,255,255,0.12)" strokeWidth="0.5" />
              <line x1="34" y1={y} x2="56" y2={y} stroke="rgba(255,255,255,0.12)" strokeWidth="0.5" />
            </g>
          ))}
        </g>
        <ellipse cx="140" cy="120" rx="18" ry="5"
          fill="rgba(180,80,220,0.3)" />
      </svg>
    </div>
  );
}

export default function MythologyWing({ onBack, onOpenWorld }) {
  const [angle, setAngle] = useState(0);
  const [active, setActive] = useState(2); // Egyptian center
  const [hovered, setHovered] = useState(null);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef({ startX: 0, startAngle: 0 });
  const autoRef = useRef(null);

  const pauseAuto = useCallback(() => cancelAnimationFrame(autoRef.current), []);

  function navigate(dir) {
    pauseAuto();
    const next = ((active - dir) % TOTAL + TOTAL) % TOTAL;
    setActive(next);
    setAngle(next * SNAP);
  }

  function onMouseDown(e) {
    pauseAuto();
    setDragging(true);
    dragRef.current = { startX: e.clientX, startAngle: angle };
  }

  function onMouseMove(e) {
    if (!dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const newAngle = dragRef.current.startAngle - dx * 0.22;
    setAngle(newAngle);
    setActive(((Math.round(newAngle / SNAP) % TOTAL) + TOTAL) % TOTAL);
  }

  function onMouseUp() {
    if (!dragging) return;
    setDragging(false);
    const snapped = Math.round(angle / SNAP);
    const next = ((snapped % TOTAL) + TOTAL) % TOTAL;
    setActive(next);
    setAngle(snapped * SNAP);
  }

  const activeWorld = WORLDS[active % TOTAL];

  return (
    <div
      style={{
        width: '100vw', height: '100vh',
        background: 'radial-gradient(ellipse at 50% 0%, #1a0a3a 0%, #0a0518 40%, #050210 100%)',
        overflow: 'hidden', position: 'relative', userSelect: 'none',
      }}
      onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp}
    >
      <style>{`
        @keyframes twinkle { 0%,100%{opacity:0.3}50%{opacity:0.7} }
        @keyframes dustMythFloat {
          0%   { transform:translateY(0) translateX(0); opacity:0; }
          15%  { opacity:0.25; }
          85%  { opacity:0.18; }
          100% { transform:translateY(-60px) translateX(15px); opacity:0; }
        }
        @keyframes bookGlow { 0%,100%{opacity:0.5}50%{opacity:0.9} }
      `}</style>

      {/* Constellation dome ceiling */}
      <ConstellationDome />

      {/* Ambient dust — 20 particles, slightly reduced opacity */}
      {[...Array(20)].map((_, i) => (
        <div key={i} style={{
          position: 'absolute',
          width: 1.5, height: 1.5, borderRadius: '50%',
          background: 'rgba(180,140,255,0.5)',
          left: `${8 + (i * 4.6) % 84}%`,
          top: `${15 + (i * 6.1) % 55}%`,
          animation: `dustMythFloat ${10 + (i * 1.3) % 10}s ${(i * 1.1) % 7}s ease-in-out infinite`,
          pointerEvents: 'none', zIndex: 3,
        }} />
      ))}

      {/* Side pillar light shafts */}
      {[-300, 0, 300].map((offset, i) => (
        <div key={i} style={{
          position: 'absolute', top: 0,
          left: `calc(50% + ${offset}px)`, transform: 'translateX(-50%)',
          width: 140, height: '80vh',
          clipPath: 'polygon(30% 0%, 70% 0%, 88% 100%, 12% 100%)',
          background: 'linear-gradient(to bottom, rgba(140,80,220,0.05) 0%, transparent 75%)',
          pointerEvents: 'none', zIndex: 2,
        }} />
      ))}

      {/* 3D portal ring */}
      <div style={{
        position: 'absolute', inset: 0,
        perspective: 850,
        perspectiveOrigin: '50% 44%',
        zIndex: 5,
      }}>
        <div style={{
          position: 'absolute',
          top: '50%', left: '50%',
          width: 0, height: 0,
          transformStyle: 'preserve-3d',
          transform: `rotateY(${-angle}deg)`,
          transition: dragging ? 'none' : 'transform 0.05s linear',
        }}>
          {WORLDS.map((world, i) => {
            const rot = i * SNAP;
            const isActive = i === active % TOTAL;
            const dist = Math.min(
              Math.abs(i - active % TOTAL),
              TOTAL - Math.abs(i - active % TOTAL)
            );
            const scales = [1.0, 0.82, 0.68];
            const sc = scales[Math.min(dist, 2)];
            const yOff = [0, 8, 16][Math.min(dist, 2)];
            const br = [1.0, 0.55, 0.35][Math.min(dist, 2)];

            return (
              <div
                key={world.id}
                style={{
                  position: 'absolute',
                  width: 220, height: 400,
                  marginLeft: -110, marginTop: -200,
                  transform: `rotateY(${rot}deg) translateZ(${-RADIUS}px)`,
                  transformStyle: 'preserve-3d',
                  transition: 'filter 0.3s, opacity 0.3s',
                  filter: `brightness(${br})`,
                  cursor: isActive ? 'pointer' : 'default',
                  opacity: dist > 2 ? 0 : 1,
                }}
                onMouseEnter={() => isActive && setHovered(world.id)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => isActive && onOpenWorld(world)}
              >
                <div style={{
                  width: '100%', height: '100%',
                  transform: `scale(${sc}) translateY(${yOff}px)`,
                  transformOrigin: 'bottom center',
                  transition: 'transform 0.4s',
                }}>
                  <PortalSVG world={world} isCenter={isActive} hovered={hovered === world.id} />
                </div>

                {/* World label above portal */}
                <div style={{
                  position: 'absolute', top: -44, left: 0, right: 0, textAlign: 'center',
                  pointerEvents: 'none',
                  opacity: dist === 0 ? 1 : dist === 1 ? 0.5 : 0.25,
                }}>
                  <div style={{
                    fontSize: isActive ? 11 : 9,
                    letterSpacing: 3, textTransform: 'uppercase',
                    color: world.glow,
                    textShadow: `0 0 12px ${world.glow}`,
                  }}>
                    {world.label}
                  </div>
                  <div style={{ fontSize: 7.5, color: 'rgba(255,255,255,0.4)', letterSpacing: 1.5, marginTop: 3 }}>
                    {world.sub}
                  </div>
                </div>

                {/* Enter hint for active */}
                {isActive && hovered === world.id && (
                  <div style={{
                    position: 'absolute', bottom: -28, left: 0, right: 0, textAlign: 'center',
                    fontSize: 8, letterSpacing: 3, color: world.glow,
                    textTransform: 'uppercase', opacity: 0.8,
                    pointerEvents: 'none',
                  }}>
                    Enter Wing
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Ritual circle + open book */}
      <RitualCircle />

      {/* Floor reflection — uses alcoveBg for subtle tint */}
      <div style={{
        position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)',
        width: 700, height: 200,
        background: `radial-gradient(ellipse at 50% 100%, ${activeWorld.alcoveBg?.replace(/,[\d.]+\)$/, ',0.12)') || 'rgba(180,140,60,0.12)'} 0%, transparent 70%)`,
        pointerEvents: 'none', zIndex: 4,
        transition: 'background 0.6s',
      }} />

      {/* Floor ellipses */}
      <svg
        style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: 900, height: 280, pointerEvents: 'none', zIndex: 4 }}
        viewBox="0 0 900 280"
      >
        {[350, 270, 190, 120].map((rx, i) => (
          <ellipse key={i} cx="450" cy="280" rx={rx} ry={rx * 0.3}
            fill="none" stroke="rgba(140,80,220,0.15)" strokeWidth="0.8" />
        ))}
      </svg>

      {/* Top left — mythology label at fontSize 16 */}
      <div style={{ position: 'absolute', top: 28, left: 32, zIndex: 20, pointerEvents: 'none' }}>
        <div style={{ fontSize: 16, letterSpacing: 5, color: '#c9a8e8', textTransform: 'uppercase', fontWeight: 'normal' }}>Mythology</div>
        <div style={{ fontSize: 9, letterSpacing: 3, color: 'rgba(200,168,232,0.5)', textTransform: 'uppercase', marginTop: 4 }}>Tales of Gods & Legends</div>
        <div style={{ marginTop: 12, fontSize: 10, color: 'rgba(255,255,255,0.4)', lineHeight: 1.8, maxWidth: 240 }}>
          Explore the myths, legends and sacred stories<br />that shaped civilizations across the ages.
        </div>
      </div>

      {/* Top right nav */}
      <div style={{ position: 'absolute', top: 28, right: 32, zIndex: 20, display: 'flex', gap: 28 }}>
        {['Library', 'Journal', 'Search', 'Settings', 'Exit'].map(n => (
          <div key={n} style={{ textAlign: 'center', cursor: 'pointer', opacity: 0.6 }}
            onClick={n === 'Library' ? onBack : undefined}>
            <div style={{ fontSize: 13, color: '#c9a8e8' }}>⊙</div>
            <div style={{ fontSize: 8, letterSpacing: 1.5, color: '#c9a8e8', textTransform: 'uppercase', marginTop: 3 }}>{n}</div>
          </div>
        ))}
      </div>

      {/* Nav arrows */}
      {[-1, 1].map(dir => (
        <button key={dir} onClick={() => navigate(dir)} style={{
          position: 'absolute', top: '50%', [dir === -1 ? 'left' : 'right']: 24,
          transform: 'translateY(-50%)',
          width: 44, height: 44, borderRadius: '50%',
          border: '1px solid rgba(180,120,255,0.3)',
          color: '#c9a8e8', fontSize: 18,
          background: 'rgba(10,5,24,0.7)',
          zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
        }}>
          {dir === -1 ? '‹' : '›'}
        </button>
      ))}

      {/* Category icons bar */}
      <div style={{
        position: 'absolute', bottom: 48, left: '50%', transform: 'translateX(-50%)',
        display: 'flex', gap: 0, zIndex: 20, alignItems: 'flex-end',
      }}>
        {CATEGORIES.map((cat, i) => {
          const isCenter = i === 3;
          return (
            <div key={cat.label} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              padding: '10px 16px',
              cursor: 'pointer',
              opacity: isCenter ? 1 : 0.55,
            }}>
              <div style={{
                width: isCenter ? 44 : 34,
                height: isCenter ? 44 : 34,
                borderRadius: '50%',
                border: `1px solid rgba(180,120,255,${isCenter ? 0.5 : 0.2})`,
                background: isCenter ? 'rgba(100,40,180,0.3)' : 'rgba(40,20,80,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: isCenter ? '0 0 16px rgba(140,80,220,0.4)' : 'none',
                transition: 'all 0.3s',
              }}>
                <CatIcon path={cat.iconPath} isCenter={isCenter} />
              </div>
              <div style={{
                fontSize: isCenter ? 9 : 8, letterSpacing: 2,
                color: isCenter ? '#c9a8e8' : 'rgba(180,140,220,0.45)',
                textTransform: 'uppercase', marginTop: 6,
              }}>
                {cat.label}
              </div>
              <div style={{
                fontSize: 7, color: 'rgba(180,140,220,0.3)',
                letterSpacing: 0.5, marginTop: 2,
                display: isCenter ? 'block' : 'none',
              }}>
                {cat.sub}
              </div>
            </div>
          );
        })}
      </div>

      {/* Dots */}
      <div style={{ position: 'absolute', bottom: 18, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 7, zIndex: 20 }}>
        {WORLDS.map((_, i) => (
          <div key={i} onClick={() => { pauseAuto(); setActive(i); setAngle(i * SNAP); }} style={{
            width: i === active % TOTAL ? 18 : 5,
            height: 5, borderRadius: 3,
            background: i === active % TOTAL ? '#c9a8e8' : 'rgba(180,140,220,0.3)',
            cursor: 'pointer', transition: 'all 0.3s',
          }} />
        ))}
      </div>

      {/* Bottom bar */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 38,
        borderTop: '1px solid rgba(140,80,220,0.15)',
        background: 'rgba(5,2,16,0.85)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 15,
      }}>
        <span style={{ fontSize: 9, letterSpacing: 3, color: 'rgba(180,140,220,0.35)', textTransform: 'uppercase' }}>
          Drag or Use ⊙ to Rotate
        </span>
      </div>
    </div>
  );
}
