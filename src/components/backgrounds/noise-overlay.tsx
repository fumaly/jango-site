/**
 * Port of the marketing `NoiseOverlay`. The tile is generated on a canvas by
 * the animation controller and painted onto `.noise-tile` as a repeating
 * background with the steps() jitter animation.
 */
export default function NoiseOverlay({ opacity = 0.085 }: { opacity?: number }) {
  return (
    <div
      class="absolute inset-0 pointer-events-none overflow-hidden"
      style={{ opacity: String(opacity) }}
    >
      <div class="noise-tile" data-anim="noise" />
    </div>
  );
}
