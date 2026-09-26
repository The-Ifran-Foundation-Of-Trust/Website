export function EducationPatternBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-slate-50 dark:bg-[#030712] transition-colors duration-300">
      {/* Soft gradient overlay for a premium feel */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-100/30 dark:from-emerald-950/25 via-transparent to-transparent pointer-events-none z-10" />
      
      {/* Tileable SVG Pattern (WhatsApp / Telegram Chat Style) */}
      <svg className="absolute inset-0 w-full h-full opacity-30 z-0" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="edu-pattern" x="0" y="0" width="240" height="240" patternUnits="userSpaceOnUse">
            <g stroke="#94a3b8" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
              
              {/* 1. Book */}
              <g transform="translate(30, 30) scale(1.5) rotate(-10)">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
              </g>

              {/* 2. Chemistry Flask with bubbles */}
              <g transform="translate(150, 40) scale(1.5) rotate(15)">
                <path d="M10 2v7.31L2 21.5a1.5 1.5 0 0 0 1.2 2.5h17.6a1.5 1.5 0 0 0 1.2-2.5L14 9.31V2" />
                <path d="M8.5 2h7" />
                <path d="M14 9.31 19 17H5l5-7.69" />
                {/* Dots / particles coming up */}
                <circle cx="12" cy="15" r="0.5" fill="#94a3b8" />
                <circle cx="14" cy="18" r="0.5" fill="#94a3b8" />
                <circle cx="9" cy="19" r="0.5" fill="#94a3b8" />
                <circle cx="12" cy="11" r="0.5" fill="#94a3b8" />
              </g>

              {/* 3. Computer Monitor */}
              <g transform="translate(40, 150) scale(1.5) rotate(5)">
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                <path d="M8 21h8" />
                <path d="M12 17v4" />
              </g>

              {/* 4. Graduation Cap */}
              <g transform="translate(160, 160) scale(1.5) rotate(-15)">
                <path d="M22 10v6" />
                <path d="M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </g>

              {/* 5. Pencil/Pen */}
              <g transform="translate(110, 100) scale(1.2) rotate(45)">
                <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                <path d="m15 5 4 4" />
              </g>

              {/* Extra Ambient Dots/Crosses to fill space like WhatsApp */}
              <circle cx="110" cy="40" r="1" fill="#94a3b8" />
              <circle cx="20" cy="200" r="1.5" fill="#94a3b8" />
              <circle cx="210" cy="210" r="1" fill="#94a3b8" />
              <circle cx="180" cy="90" r="1" fill="#94a3b8" />
              
              <g transform="translate(90, 200) scale(0.5)">
                <path d="M0 10h20M10 0v20" />
              </g>
              <g transform="translate(220, 30) scale(0.5)">
                <path d="M0 10h20M10 0v20" />
              </g>
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#edu-pattern)" />
      </svg>
    </div>
  );
}
