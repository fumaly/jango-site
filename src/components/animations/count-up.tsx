export interface CountUpProps {
  to: number;
  from?: number;
  delay?: number;
  duration?: number;
  className?: string;
  separator?: string;
  decimals?: number;
}

function decimalPlaces(num: number): number {
  const str = String(num);
  if (str.includes('.')) {
    const decimals = str.split('.')[1];
    if (parseInt(decimals, 10) !== 0) return decimals.length;
  }
  return 0;
}

/**
 * Port of the marketing `CountUp`. The server renders the initial value;
 * when the element scrolls into view the controller in `src/lib/anim.ts`
 * springs it up to the target.
 */
export function CountUp({
  to,
  from = 0,
  delay = 0,
  duration = 2,
  className,
  separator = '',
  decimals,
}: CountUpProps) {
  const maxDecimals = decimals ?? Math.max(decimalPlaces(from), decimalPlaces(to));
  const formatted = Number(from.toFixed(maxDecimals)).toLocaleString('en-US', {
    useGrouping: !!separator,
    minimumFractionDigits: maxDecimals,
    maximumFractionDigits: maxDecimals,
  });
  const initial = separator
    ? formatted.replace(/,/g, separator)
    : formatted;

  return (
    <span
      data-anim="count"
      data-to={String(to)}
      data-from={String(from)}
      data-delay={String(delay)}
      data-duration={String(duration)}
      data-separator={separator}
      data-decimals={String(maxDecimals)}
      class={className}
    >
      {initial}
    </span>
  );
}
