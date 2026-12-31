/**
 * Port of the marketing `LineWaves` canvas background. Canvas animation is
 * driven by the controller in `src/lib/anim.ts` from static data attributes.
 */
export function LineWaves({
  speed = 0.1,
  lines = 12,
}: {
  speed?: number;
  lines?: number;
}) {
  return (
    <div
      data-anim="waves"
      data-speed={String(speed)}
      data-lines={String(lines)}
      class="absolute inset-0 pointer-events-none"
    >
      <canvas style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
