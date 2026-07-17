export function EducationPatternBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#0a0f1c]">
      {/* Soft gradient overlay for a premium feel */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-[#0a0f1c]/50 to-[#0a0f1c] pointer-events-none z-10" />
      
      {/* Tileable SVG Pattern (WhatsApp / Telegram Chat Style) */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.06] z-0" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="edu-pattern" x="0" y="0" width="240" height="240" patternUnits="userSpaceOnUse">
            <g stroke="#ffffff" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
              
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
                <circle cx="12" cy="15" r="0.5" fill="#ffffff" />
                <circle cx="14" cy="18" r="0.5" fill="#ffffff" />
                <circle cx="9" cy="19" r="0.5" fill="#ffffff" />
                <circle cx="12" cy="11" r="0.5" fill="#ffffff" />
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
              <g opacity="0.5">
                <circle cx="100" cy="40" r="1.5" fill="#ffffff" />
                <circle cx="210" cy="120" r="1.5" fill="#ffffff" />
                <circle cx="30" cy="110" r="1" fill="#ffffff" />
                <path d="M120 200 v4 M118 202 h4" />
                <path d="M200 60 v4 M198 62 h4" />
              </g>

            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#edu-pattern)" />
      </svg>
    </div>
  );
}
