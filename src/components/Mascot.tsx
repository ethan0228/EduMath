// 原創吉祥物「P.E.」（Principal Ethan）：一隻戴眼鏡、愛算數的圓滾滾小貓頭鷹
export type Mood = 'happy' | 'cheer' | 'think' | 'wave';

export default function Mascot({ mood = 'happy', size = 96, className = '' }: { mood?: Mood; size?: number; className?: string }) {
  const eyes =
    mood === 'cheer' ? (
      <>
        <path d="M33 47 q7 -8 14 0" stroke="#3b2a1a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="M53 47 q7 -8 14 0" stroke="#3b2a1a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </>
    ) : (
      <>
        <circle cx="40" cy={mood === 'think' ? 44 : 46} r="5" fill="#3b2a1a" />
        <circle cx="60" cy={mood === 'think' ? 44 : 46} r="5" fill="#3b2a1a" />
        <circle cx="41.5" cy={mood === 'think' ? 42.5 : 44.5} r="1.6" fill="#fff" />
        <circle cx="61.5" cy={mood === 'think' ? 42.5 : 44.5} r="1.6" fill="#fff" />
      </>
    );

  const leftWing =
    mood === 'cheer' || mood === 'wave' ? (
      <path d="M20 62 q-14 -14 -8 -30 q10 8 14 24 z" fill="#f59e0b" />
    ) : (
      <path d="M20 58 q-10 10 -4 24 q8 -4 10 -16 z" fill="#f59e0b" />
    );
  const rightWing =
    mood === 'cheer' ? (
      <path d="M80 62 q14 -14 8 -30 q-10 8 -14 24 z" fill="#f59e0b" />
    ) : mood === 'think' ? (
      <path d="M78 66 q8 -6 2 -18 q-8 4 -8 14 z" fill="#f59e0b" />
    ) : (
      <path d="M80 58 q10 10 4 24 q-8 -4 -10 -16 z" fill="#f59e0b" />
    );

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={`${mood === 'cheer' ? 'animate-bounce' : ''} ${className}`}
      role="img"
      aria-label="吉祥物 P.E."
    >
      {/* 身體 */}
      {leftWing}
      {rightWing}
      <ellipse cx="50" cy="60" rx="31" ry="33" fill="#fbbf24" />
      <ellipse cx="50" cy="70" rx="20" ry="20" fill="#fef3c7" />
      {/* 肚子上的 + − × ÷ */}
      <text x="50" y="76" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#d97706">
        ÷×
      </text>
      {/* 耳羽 */}
      <path d="M24 36 l-4 -16 l14 10 z" fill="#f59e0b" />
      <path d="M76 36 l4 -16 l-14 10 z" fill="#f59e0b" />
      {/* 學士帽：帽身寫著 P.E. */}
      <path d="M31 17 h38 v11 q-19 6 -38 0 z" fill="#1e3a8a" />
      <text x="50" y="27" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fcd34d">
        P.E.
      </text>
      <path d="M10 13 L50 2 L90 13 L50 22 z" fill="#1e40af" stroke="#172554" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="50" cy="12" r="2.2" fill="#fcd34d" />
      <path d="M50 12 L84 15 V29" stroke="#fcd34d" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M81.5 29 h5 l1 6 h-7 z" fill="#fcd34d" />
      {/* 眼鏡 */}
      <circle cx="40" cy="46" r="11" fill="#fff" stroke="#0ea5e9" strokeWidth="3" />
      <circle cx="60" cy="46" r="11" fill="#fff" stroke="#0ea5e9" strokeWidth="3" />
      <path d="M51 46 h-2" stroke="#0ea5e9" strokeWidth="3" />
      {eyes}
      {/* 嘴 */}
      <path d="M46 56 l4 5 l4 -5 z" fill="#ea580c" />
      {/* 腮紅 */}
      <ellipse cx="30" cy="58" rx="4" ry="2.5" fill="#fb7185" opacity="0.5" />
      <ellipse cx="70" cy="58" rx="4" ry="2.5" fill="#fb7185" opacity="0.5" />
      {/* 腳 */}
      <path d="M40 92 l-3 5 m3 -5 l0 6 m0 -6 l3 5" stroke="#ea580c" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M60 92 l-3 5 m3 -5 l0 6 m0 -6 l3 5" stroke="#ea580c" strokeWidth="2.5" strokeLinecap="round" />
      {mood === 'think' && (
        <text x="4" y="40" fontSize="18" fontWeight="bold" fill="#0ea5e9">
          ?
        </text>
      )}
    </svg>
  );
}

/** 吉祥物說話框 */
export function MascotSays({ mood = 'happy', children, size = 80 }: { mood?: Mood; children: React.ReactNode; size?: number }) {
  return (
    <div className="flex items-center gap-3">
      <Mascot mood={mood} size={size} className="shrink-0" />
      <div className="relative rounded-2xl bg-white px-4 py-3 text-lg text-slate-700 shadow-sm ring-1 ring-amber-200">
        <span className="absolute -left-2 top-1/2 h-4 w-4 -translate-y-1/2 rotate-45 bg-white ring-1 ring-amber-200 [clip-path:polygon(0_0,0_100%,100%_100%)]" />
        {children}
      </div>
    </div>
  );
}
