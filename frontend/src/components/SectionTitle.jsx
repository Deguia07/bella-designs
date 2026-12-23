// Script accent line (handwritten) above a refined serif title.
export default function SectionTitle({ eyebrow, script, title, subtitle, align = 'center' }) {
  return (
    <div className={`section-title align-${align}`}>
      {script && <span className="script-accent">{script}</span>}
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2>
        <span className="title-line" aria-hidden="true" />
        {title}
        <span className="title-line" aria-hidden="true" />
      </h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}
