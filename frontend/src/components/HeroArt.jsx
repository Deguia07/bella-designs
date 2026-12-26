/* Decorative, purely visual graphics for the homepage hero.
   Everything here is aria-hidden; motion is switched off for
   people who prefer reduced motion (see .ha-* in v5.css). */

// Hand-drawn swash that "writes" itself under a word in the headline.
export function Swash() {
  return (
    <svg className="ha-swash" viewBox="0 0 220 24" preserveAspectRatio="none" aria-hidden="true">
      <path d="M4 16 C 40 6, 90 4, 130 10 S 200 18, 216 8" />
    </svg>
  );
}

// A soft botanical sprig drawn with thin lines.
function Sprig({ className }) {
  return (
    <svg className={`ha-sprig ${className}`} viewBox="0 0 120 160" aria-hidden="true">
      <path className="stem" d="M60 158 C 58 120, 62 80, 58 8" />
      {[
        [58, 130, -1], [60, 108, 1], [59, 86, -1], [60, 64, 1], [59, 44, -1], [58, 26, 1],
      ].map(([x, y, side], i) => (
        <path
          key={i}
          className="leaf"
          style={{ animationDelay: `${0.6 + i * 0.12}s` }}
          d={side < 0
            ? `M${x} ${y} C ${x - 20} ${y - 4}, ${x - 30} ${y - 18}, ${x - 26} ${y - 26} C ${x - 14} ${y - 22}, ${x - 4} ${y - 12}, ${x} ${y}`
            : `M${x} ${y} C ${x + 20} ${y - 4}, ${x + 30} ${y - 18}, ${x + 26} ${y - 26} C ${x + 14} ${y - 22}, ${x + 4} ${y - 12}, ${x} ${y}`}
        />
      ))}
      <circle className="bud" cx="58" cy="8" r="4" />
    </svg>
  );
}

// Four-point sparkle.
function Sparkle({ className, style }) {
  return (
    <svg className={`ha-spark ${className}`} style={style} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0 C 13 8, 16 11, 24 12 C 16 13, 13 16, 12 24 C 11 16, 8 13, 0 12 C 8 11, 11 8, 12 0 Z" />
    </svg>
  );
}


export default function HeroArt() {
  return (
    <div className="ha" aria-hidden="true">
      <span className="ha-blob b1" />
      <span className="ha-blob b2" />
      <span className="ha-blob b3" />
      <Sprig className="s1" />
      <Sprig className="s2" />
      <Sparkle className="k1" />
      <Sparkle className="k2" style={{ animationDelay: '1.2s' }} />
      <Sparkle className="k3" style={{ animationDelay: '2.1s' }} />
      <Sparkle className="k4" style={{ animationDelay: '.6s' }} />
      {Array.from({ length: 7 }, (_, i) => (
        <span key={i} className={`ha-petal p${i + 1}`} />
      ))}
    </div>
  );
}
