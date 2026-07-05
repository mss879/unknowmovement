/** Quiet page intro band for inner pages — eyebrow + title + optional line. */
export function PageIntro({
  eyebrow,
  title,
  description,
  className = "",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={`mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8 ${className}`}>
      {eyebrow && <p className="label text-fog">{eyebrow}</p>}
      <h1 className="display mt-3 text-[clamp(2rem,5vw,3.5rem)]">{title}</h1>
      {description && (
        <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-fog">
          {description}
        </p>
      )}
    </div>
  );
}
