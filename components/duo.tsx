/** The same words in English and Hindi, side by side where there is room and stacked where there is not. */
export function Duo({ as: Tag = "div", en, hi, className = "", ...rest }: {
  as?: "div" | "h1" | "h2" | "h3" | "p" | "dt" | "dd" | "span"; en: React.ReactNode; hi?: React.ReactNode; className?: string; "data-reveal"?: boolean;
}) {
  return (
    <Tag className={`duo ${className}`} {...rest}>
      <span>{en}</span>
      {hi && <span lang="hi">{hi}</span>}
    </Tag>
  );
}
