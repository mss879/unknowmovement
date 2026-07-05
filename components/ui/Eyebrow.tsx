/** Small uppercase technical label used above headings and as tags. */
export function Eyebrow({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <p className={`label text-fog ${className}`}>{children}</p>;
}
