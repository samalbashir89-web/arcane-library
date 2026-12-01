import { useRef, useEffect, useState, useCallback } from 'react';

const WINGS = [
  {
    id: 'mythology',   label: 'Mythology',   sub: 'Tales of Gods & Legends',          symbol: '✦', color: '#9060d0', active: true,
    iconPath: 'M12,2 L9.2,8.6 L2,9.2 L7,13.8 L5.5,21 L12,17.3 L18.5,21 L17,13.8 L22,9.2 L14.8,8.6 Z',
    roomBg: '#160820', roomLight: 'rgba(120,60,200,0.14)',
  },
  {
    id: 'science',     label: 'Science',     sub: 'Secrets of the Universe',           symbol: '⊛', color: '#4090d0',
    iconPath: 'M12,12 m-2.5,0 a2.5,2.5 0,1,0 5,0 a2.5,2.5 0,1,0,-5,0 M3,12 L21,12 M12,3 L12,21 M5.6,5.6 L18.4,18.4 M18.4,5.6 L5.6,18.4',
    roomBg: '#08101c', roomLight: 'rgba(50,90,180,0.14)',
  },
  {
    id: 'history',     label: 'History',     sub: 'Echoes of the Past',                symbol: '⌂', color: '#c09040',
    iconPath: 'M2,21 L2,10 L12,4 L22,10 L22,21 M8,21 L8,15 L12,12 L16,15 L16,21',
    roomBg: '#1c1006', roomLight: 'rgba(200,140,60,0.2)',
  },
  {
    id: 'literature',  label: 'Literature',  sub: 'Words That Endure',                 symbol: '📖', color: '#c09060',
    iconPath: 'M3,5 L3,20 L12,17 L21,20 L21,5 L12,8 Z M12,8 L12,17',
    roomBg: '#160c06', roomLight: 'rgba(180,120,50,0.16)',
  },
  {
    id: 'nature',      label: 'Nature',      sub: 'Wisdom of the Living World',        symbol: '❧', color: '#50a050',
    iconPath: 'M12,22 L12,13 M12,13 C10,11 7,9 6,5 C9,7 11,10 12,13 M12,13 C14,11 17,9 18,5 C15,7 13,10 12,13 M8,19 L16,19',
    roomBg: '#081006', roomLight: 'rgba(50,110,40,0.16)',
  },
  {
    id: 'arts',        label: 'Arts & Culture', sub: 'Expression of the Human Spirit', symbol: '♬', color: '#c07050',
    iconPath: 'M5,20 L5,8 M19,20 L19,8 M5,8 Q9,3 12,6 Q15,3 19,8 M8,8 L8,20 M12,6 L12,20 M16,8 L16,20',
    roomBg: '#180c06', roomLight: 'rgba(180,100,40,0.16)',
  },
];

const TOTAL = 6;
const RADIUS = 520;
const SNAP = 360 / TOTAL;

function CorridorSVG({ wing }) {
  const G = { NL: 0, NR: 260, NT: 0, NB: 420, FL: 96, FR: 164, FT: 78, FB: 340 };
  const lerp = (a, b, t) => a + (b - a) * t;

  // Unique gradient IDs derived from wing id to avoid collisions across multiple instances
  const atmId = `stone-atm-${wing.id}`;
  const refId = `stone-ref-${wing.id}`;

  return (
    <svg viewBox="0 0 260 420" style={{ width: '100%', height: '100%', display: 'block' }} xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Subtle atmospheric tint from roomLight — opacity capped at 0.22 */}
        <radialGradient id={atmId} cx="50%" cy="55%" r="45%">
          <stop offset="0%" stopColor={wing.roomLight} stopOpacity="0.22" />
          <stop offset="70%" stopColor={wing.roomBg} stopOpacity="0" />
        </radialGradient>
        {/* Floor reflection gradient */}
        <linearGradient id={refId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(180,150,80,0.07)" stopOpacity="1" />
          <stop offset="100%" stopColor="rgba(180,150,80,0)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Outer wall — stone palette */}
      <rect x="0" y="0" width="260" height="420" fill="#111009" />

      {/* Atmospheric tint */}
      <rect x="0" y="0" width="260" height="420" fill={`url(#${atmId})`} />

      {/* Stone texture: 16 horizontal lines at 0.013 opacity */}
      {Array.from({ length: 16 }, (_, k) => (
        <line key={`htex-${k}`}
          x1="0" y1={k * 26.25}
          x2="260" y2={k * 26.25}
          stroke="rgba(255,255,255,1)" strokeWidth="0.5" strokeOpacity="0.013" />
      ))}
      {/* 3 vertical joint lines at 0.008 opacity */}
      {[65, 130, 195].map((x, k) => (
        <line key={`vtex-${k}`}
          x1={x} y1="0" x2={x} y2="420"
          stroke="rgba(255,255,255,1)" strokeWidth="0.4" strokeOpacity="0.008" />
      ))}

      {/* Left interior wall */}
      <polygon points={`0,0 ${G.FL},${G.FT} ${G.FL},${G.FB} 0,${G.NB}`} fill="#181410" />
      {/* Right interior wall */}
      <polygon points={`${G.NR},0 ${G.FR},${G.FT} ${G.FR},${G.FB} ${G.NR},${G.NB}`} fill="#181410" />
      {/* Ceiling */}
      <polygon points={`0,0 ${G.NR},0 ${G.FR},${G.FT} ${G.FL},${G.FT}`} fill="#0e0c0a" />
      {/* Floor */}
      <polygon points={`0,${G.NB} ${G.NR},${G.NB} ${G.FR},${G.FB} ${G.FL},${G.FB}`} fill="#0c0a08" />

      {/* Bookshelf lines — left wall, 6 lines converging from (0, lerp(0,420,k/7)) to (96, lerp(78,340,k/7)) */}
      {Array.from({ length: 6 }, (_, k) => (
        <line key={`bsl-${k}`}
          x1="0" y1={lerp(0, 420, k / 7)}
          x2="96" y2={lerp(78, 340, k / 7)}
          stroke="rgba(255,255,255,1)" strokeWidth="0.6" strokeOpacity="0.048" />
      ))}
      {/* Bookshelf lines — right wall, 6 lines converging from (260, lerp(0,420,k/7)) to (164, lerp(78,340,k/7)) */}
      {Array.from({ length: 6 }, (_, k) => (
        <line key={`bsr-${k}`}
          x1="260" y1={lerp(0, 420, k / 7)}
          x2="164" y2={lerp(78, 340, k / 7)}
          stroke="rgba(255,255,255,1)" strokeWidth="0.6" strokeOpacity="0.048" />
      ))}

      {/* Floor grid — 3 horizontal lines in gold */}
      {[0.72, 0.82, 0.92].map((t, i) => {
        const y = G.NB * t;
        const frac = (y - G.FB) / (G.NB - G.FB);
        const lx = lerp(G.FL, 0, frac);
        const rx = lerp(G.FR, G.NR, frac);
        return (
          <line key={`fh-${i}`}
            x1={lx} y1={y} x2={rx} y2={y}
            stroke="rgba(180,150,80,0.07)" strokeWidth="0.8" />
        );
      })}
      {/* Floor grid — 4 vertical lines in gold */}
      {[0.2, 0.4, 0.6, 0.8].map((p, i) => {
        const bx = lerp(0, G.NR, p);
        const fx = lerp(G.FL, G.FR, p);
        return (
          <line key={`fv-${i}`}
            x1={bx} y1={G.NB} x2={fx} y2={G.FB}
            stroke="rgba(180,150,80,0.07)" strokeWidth="0.8" />
        );
      })}

      {/* Floor reflection */}
      <polygon
        points={`${G.FL},${G.FB} ${G.FR},${G.FB} ${G.NR},${G.NB} 0,${G.NB}`}
        fill={`url(#${refId})`}
      />

      {/* Arch frame — evenodd, fill #100f0c, NO glow */}
      <path
        fillRule="evenodd"
        fill="#100f0c"
        d={`M 0,${G.NB} L 0,80 Q 130,-22 260,80 L 260,${G.NB} Z
            M ${G.FL},${G.FB} L ${G.FL},${G.FT + 10} Q 130,${G.FT - 18} ${G.FR},${G.FT + 10} L ${G.FR},${G.FB} Z`}
      />

      {/* Arch inner gold trim — hairline only */}
      <path
        fill="none"
        stroke="#8a7040"
        strokeWidth="0.7"
        strokeOpacity="0.32"
        d={`M ${G.FL},${G.FB} L ${G.FL},${G.FT + 10} Q 130,${G.FT - 18} ${G.FR},${G.FT + 10} L ${G.FR},${G.FB}`}
      />

      {/* Pilaster base rectangles — bottom left and right */}
      <rect x="0" y="350" width="20" height="70" fill="#181410" />
      <rect x="240" y="350" width="20" height="70" fill="#181410" />
      {/* Faint gold horizontal line at y=355 */}
      <line x1="0" y1="355" x2="260" y2="355" stroke="rgba(180,150,80,0.09)" strokeWidth="0.6" />

      {/* SVG line art icon — centered at translate(119,104), 22×22 rendered in 24×24 viewBox */}
      <g transform="translate(119,104)">
        <svg width="22" height="22" viewBox="0 0 24 24" overflow="visible">
          <path
            d={wing.iconPath}
            fill="none"
            stroke="#a08840"
            strokeWidth="1.2"
            strokeOpacity="0.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </g>
    </svg>
  );
}

function KnowledgeCore() {
  return (
    <div style={{ position: 'relative', width: 120, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <style>{`
        @keyframes ring1 { to { transform: rotateY(360deg); } }
        @keyframes ring2 { to { transform: rotateX(65deg) rotateZ(360deg); } }
        @keyframes ring3 { to { transform: rotateX(-55deg) rotateY(360deg); } }
        @keyframes pulse { 0%,100%{opacity:0.7}50%{opacity:1} }
      `}</style>
      <div style={{ position: 'absolute', width: '100%', height: '100%', transformStyle: 'preserve-3d' }}>
        {[
          { size: 60, anim: 'ring1 5s linear infinite',  extra: {} },
          { size: 76, anim: 'ring2 8s linear infinite',  extra: { transform: 'rotateX(65deg)' } },
          { size: 90, anim: 'ring3 12s linear infinite', extra: { transform: 'rotateX(-55deg)' } },
        ].map((r, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: r.size, height: r.size,
            top: '50%', left: '50%',
            marginTop: -r.size / 2, marginLeft: -r.size / 2,
            borderRadius: '50%',
            border: `1.5px solid rgba(150,120,60,${[0.55, 0.42, 0.30][i]})`,
            boxShadow: '0 0 4px rgba(160,130,60,0.2)',
            animation: r.anim,
            ...r.extra,
          }} />
        ))}
        <div style={{
          position: 'absolute', width: 18, height: 18,
          top: '50%', left: '50%', marginTop: -9, marginLeft: -9,
          borderRadius: '50%',
          background: 'radial-gradient(circle, #c8a040 0%, #8a6020 50%, transparent 100%)',
          boxShadow: '0 0 8px rgba(160,130,60,0.4)',
          animation: 'pulse 3s ease-in-out infinite',
        }} />
      </div>
      <div style={{
        position: 'absolute', bottom: -40, left: '50%', transform: 'translateX(-50%)',
        textAlign: 'center', whiteSpace: 'nowrap',
      }}>
        <div style={{ fontSize: 9, letterSpacing: 3, color: '#c9a84c', opacity: 0.8, textTransform: 'uppercase' }}>Knowledge Core</div>
        <div style={{ fontSize: 7, color: '#c9a84c', opacity: 0.5, letterSpacing: 1, marginTop: 2 }}>The Light That Connects All Worlds</div>
      </div>
    </div>
  );
}

export default function HallOfWorlds({ onEnterMythology }) {
  const [angle, setAngle] = useState(0);
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef({ startX: 0, startAngle: 0 });
  const autoRef = useRef(null);
  const idleRef = useRef(null);

  const snap = useCallback((targetIdx) => {
    setActive(targetIdx);
    setAngle(targetIdx * SNAP);
  }, []);

  // Auto-rotate
  useEffect(() => {
    function tick() {
      setAngle(a => {
        const next = a + 0.012;
        const nearest = Math.round(next / SNAP);
        setActive(((nearest % TOTAL) + TOTAL) % TOTAL);
        return next;
      });
      autoRef.current = requestAnimationFrame(tick);
    }
    autoRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(autoRef.current);
  }, []);

  function pauseAuto() {
    cancelAnimationFrame(autoRef.current);
    clearTimeout(idleRef.current);
  }

  function navigate(dir) {
    pauseAuto();
    const next = ((active - dir) % TOTAL + TOTAL) % TOTAL;
    snap(next);
    idleRef.current = setTimeout(() => {
      autoRef.current = requestAnimationFrame(function tick() {
        setAngle(a => { const n = a + 0.012; setActive(((Math.round(n / SNAP)) % TOTAL + TOTAL) % TOTAL); return n; });
        autoRef.current = requestAnimationFrame(tick);
      });
    }, 4000);
  }

  function onMouseDown(e) {
    pauseAuto();
    setDragging(true);
    dragRef.current = { startX: e.clientX, startAngle: angle };
  }

  function onMouseMove(e) {
    if (!dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const newAngle = dragRef.current.startAngle - dx * 0.25;
    setAngle(newAngle);
    setActive(((Math.round(newAngle / SNAP) % TOTAL) + TOTAL) % TOTAL);
  }

  function onMouseUp() {
    if (!dragging) return;
    setDragging(false);
    const snapped = Math.round(angle / SNAP);
    snap(((snapped % TOTAL) + TOTAL) % TOTAL);
  }

  const currentWing = WINGS[active % TOTAL];

  return (
    <div
      style={{ width: '100vw', height: '100vh', background: '#06050a', overflow: 'hidden', position: 'relative', userSelect: 'none' }}
      onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp}
    >
      <style>{`
        @keyframes camDrift {
          0%   { perspective-origin: 50.0% 42.0%; }
          20%  { perspective-origin: 51.4% 41.2%; }
          40%  { perspective-origin: 51.8% 42.6%; }
          60%  { perspective-origin: 50.0% 43.2%; }
          80%  { perspective-origin: 48.4% 41.8%; }
          100% { perspective-origin: 50.0% 42.0%; }
        }
        @keyframes shimmer { 0%,100%{opacity:0.3}50%{opacity:0.6} }
        @keyframes dustFloat {
          0%   { transform: translateY(0) translateX(0); opacity:0; }
          15%  { opacity:0.2; }
          85%  { opacity:0.15; }
          100% { transform: translateY(-80px) translateX(20px); opacity:0; }
        }
      `}</style>

      {/* Dome top */}
      <div style={{
        position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
        width: 900, height: 280, pointerEvents: 'none',
        background: 'radial-gradient(ellipse at 50% 0%, rgba(255,235,180,0.07) 0%, transparent 70%)',
        zIndex: 2,
      }} />

      {/* Dust particles — 12 particles, halved opacity */}
      {[...Array(12)].map((_, i) => (
        <div key={i} style={{
          position: 'absolute',
          width: 2 + Math.random(), height: 2 + Math.random(),
          borderRadius: '50%',
          background: 'rgba(255,230,160,0.25)',
          left: `${5 + (i * 5.2) % 90}%`,
          top: `${20 + (i * 7.3) % 60}%`,
          animation: `dustFloat ${8 + (i * 1.7) % 12}s ${(i * 0.9) % 8}s ease-in-out infinite`,
          pointerEvents: 'none', zIndex: 3,
        }} />
      ))}

      {/* Light shafts — reduced to 0.03 opacity */}
      {[-200, 0, 200].map((offset, i) => (
        <div key={i} style={{
          position: 'absolute', top: 0,
          left: `calc(50% + ${offset}px)`,
          transform: 'translateX(-50%)',
          width: 180, height: '85vh',
          clipPath: 'polygon(28% 0%, 72% 0%, 92% 100%, 8% 100%)',
          background: 'linear-gradient(to bottom, rgba(255,235,175,0.03) 0%, transparent 80%)',
          pointerEvents: 'none', zIndex: 2,
        }} />
      ))}

      {/* 3D rotunda */}
      <div style={{
        position: 'absolute', inset: 0,
        perspective: 900,
        animation: 'camDrift 20s ease-in-out infinite',
        zIndex: 4,
      }}>
        <div style={{
          position: 'absolute',
          top: '50%', left: '50%',
          width: 0, height: 0,
          transformStyle: 'preserve-3d',
          transform: `rotateY(${-angle}deg)`,
          transition: dragging ? 'none' : 'transform 0.05s linear',
        }}>
          {WINGS.map((wing, i) => {
            const rot = i * SNAP;
            const isActive = i === active % TOTAL;
            return (
              <div
                key={wing.id}
                style={{
                  position: 'absolute',
                  width: 260, height: 420,
                  marginLeft: -130, marginTop: -210,
                  transform: `rotateY(${rot}deg) translateZ(${-RADIUS}px)`,
                  transformStyle: 'preserve-3d',
                  cursor: isActive ? 'pointer' : 'default',
                  transition: 'opacity 0.4s',
                }}
                onClick={() => {
                  if (isActive && wing.id === 'mythology') onEnterMythology();
                  else if (!isActive) navigate(0);
                }}
              >
                <CorridorSVG wing={wing} />
                {/* Wing label */}
                <div style={{
                  position: 'absolute', top: 24, left: 0, right: 0, textAlign: 'center',
                  pointerEvents: 'none',
                  opacity: isActive ? 1 : 0.4,
                  transition: 'opacity 0.4s',
                }}>
                  <div style={{
                    fontSize: 10, letterSpacing: 3,
                    color: isActive ? '#c9a84c' : 'rgba(201,168,76,0.35)',
                    textTransform: 'uppercase',
                    transition: 'color 0.4s',
                  }}>
                    {wing.label}
                  </div>
                  <div style={{ fontSize: 7, color: 'rgba(255,255,255,0.5)', letterSpacing: 2, marginTop: 4, textTransform: 'uppercase' }}>
                    {wing.sub}
                  </div>
                </div>
                {isActive && (
                  <div style={{
                    position: 'absolute', inset: 0,
                    border: '1px solid rgba(201,168,76,0.18)',
                    boxShadow: 'inset 0 0 12px rgba(201,168,76,0.06)',
                    pointerEvents: 'none',
                  }} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Knowledge Core */}
      <div style={{
        position: 'absolute', bottom: '28%', left: '50%', transform: 'translateX(-50%)',
        zIndex: 10, pointerEvents: 'none',
      }}>
        <KnowledgeCore />
      </div>

      {/* Floor reflection circle */}
      <div style={{
        position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)',
        width: 700, height: 200,
        background: 'radial-gradient(ellipse at 50% 100%, rgba(201,168,76,0.08) 0%, transparent 70%)',
        pointerEvents: 'none', zIndex: 5,
      }} />

      {/* Floor rings */}
      <svg
        style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: 900, height: 300, pointerEvents: 'none', zIndex: 6 }}
        viewBox="0 0 900 300"
      >
        {[320, 250, 180, 110].map((rx, i) => (
          <ellipse key={i} cx="450" cy="300" rx={rx} ry={rx * 0.28}
            fill="none" stroke="rgba(201,168,76,0.1)" strokeWidth="1" />
        ))}
        {/* Wing labels on floor — uniform gold, active uses #c9a84c */}
        {WINGS.map((w, i) => {
          const a = (i * 60 - angle) * Math.PI / 180;
          const r = 260;
          const cx = 450 + Math.sin(a) * r;
          const cy = 300 - Math.cos(a) * r * 0.28;
          const isAct = i === active % TOTAL;
          return (
            <g key={w.id}>
              <text x={cx} y={cy - 6} textAnchor="middle"
                fill={isAct ? '#c9a84c' : 'rgba(201,168,76,0.4)'}
                fontSize="9" fontFamily="serif" letterSpacing="1"
                style={{ textTransform: 'uppercase', transition: 'fill 0.4s' }}>
                {w.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Top left title */}
      <div style={{ position: 'absolute', top: 28, left: 32, zIndex: 20, pointerEvents: 'none' }}>
        <div style={{ fontSize: 11, letterSpacing: 6, color: '#c9a84c', textTransform: 'uppercase', opacity: 0.9 }}>✦ Arcane Library</div>
        <div style={{ fontSize: 9, letterSpacing: 4, color: 'rgba(201,168,76,0.5)', textTransform: 'uppercase', marginTop: 4 }}>Hall of Worlds</div>
        <div style={{ marginTop: 12, fontSize: 10, color: 'rgba(255,255,255,0.45)', lineHeight: 1.7, maxWidth: 220 }}>
          A boundless repository of human knowledge.<br />Explore. Learn. Remember.
        </div>
      </div>

      {/* Top right nav */}
      <div style={{ position: 'absolute', top: 28, right: 32, zIndex: 20, display: 'flex', gap: 24 }}>
        {['Collection', 'Journal', 'Achievements', 'Settings', 'Guide'].map(n => (
          <div key={n} style={{ textAlign: 'center', cursor: 'pointer', opacity: 0.6 }}>
            <div style={{ fontSize: 14, color: '#c9a84c' }}>⊙</div>
            <div style={{ fontSize: 8, letterSpacing: 1.5, color: '#c9a84c', textTransform: 'uppercase', marginTop: 3 }}>{n}</div>
          </div>
        ))}
      </div>

      {/* Nav arrows */}
      {[-1, 1].map(dir => (
        <button key={dir} onClick={() => navigate(dir)} style={{
          position: 'absolute', top: '50%', [dir === -1 ? 'left' : 'right']: 28,
          transform: 'translateY(-50%)',
          width: 44, height: 44, borderRadius: '50%',
          border: '1px solid rgba(201,168,76,0.3)',
          color: '#c9a84c', fontSize: 18,
          background: 'rgba(6,5,10,0.7)',
          zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {dir === -1 ? '‹' : '›'}
        </button>
      ))}

      {/* Wing name overlay */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%', transform: 'translateX(-50%)',
        marginTop: -280, zIndex: 15, textAlign: 'center', pointerEvents: 'none',
        transition: 'opacity 0.4s',
        opacity: currentWing.id === 'mythology' ? 1 : 0,
      }}>
        <div style={{ fontSize: 10, letterSpacing: 4, color: '#c9a84c', textTransform: 'uppercase', marginBottom: 6 }}>
          Enter Wing
        </div>
      </div>

      {/* Dots */}
      <div style={{ position: 'absolute', bottom: 56, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 8, zIndex: 20 }}>
        {WINGS.map((_, i) => (
          <div key={i} onClick={() => { pauseAuto(); snap(i); }} style={{
            width: i === active % TOTAL ? 20 : 6,
            height: 6, borderRadius: 3,
            background: i === active % TOTAL ? '#c9a84c' : 'rgba(201,168,76,0.3)',
            cursor: 'pointer', transition: 'all 0.3s',
          }} />
        ))}
      </div>

      {/* Bottom nav */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 44,
        borderTop: '1px solid rgba(201,168,76,0.1)',
        background: 'rgba(6,5,10,0.85)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 32px', zIndex: 20,
      }}>
        <div style={{ display: 'flex', gap: 32 }}>
          {['My Library', 'Bookmarks', 'Messages'].map(n => (
            <span key={n} style={{ fontSize: 9, letterSpacing: 2, color: 'rgba(201,168,76,0.5)', textTransform: 'uppercase', cursor: 'pointer' }}>{n}</span>
          ))}
        </div>
        <span style={{ fontSize: 9, letterSpacing: 3, color: 'rgba(201,168,76,0.35)', textTransform: 'uppercase' }}>
          Drag or Use ⊙ to Rotate
        </span>
        <div style={{ display: 'flex', gap: 32 }}>
          {['Search', 'Exit'].map(n => (
            <span key={n} style={{ fontSize: 9, letterSpacing: 2, color: 'rgba(201,168,76,0.5)', textTransform: 'uppercase', cursor: 'pointer' }}>{n}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
