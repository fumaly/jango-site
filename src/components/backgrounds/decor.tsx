/**
 * Ports of the marketing `Particles` and `LineWaves` canvas backgrounds and
 * the `Orb` gradient effect. Canvas animation is driven by the controller in
 * `src/lib/anim.ts` from static data attributes.
 */

export function Particles({
  alphaParticles = true,
  speed = 0.05,
  count = 140,
  className = '',
}: {
  alphaParticles?: boolean;
  speed?: number;
  count?: number;
  className?: string;
}) {
  return (
    <div
      data-anim="particles"
      data-alpha={alphaParticles ? '1' : '0'}
      data-speed={String(speed)}
      data-count={String(count)}
      class={`absolute inset-0 pointer-events-none ${className}`}
    >
      <canvas style={{ width: '100%', height: '100%' }} />
    </div>
  );
}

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

/**
 * Port of the marketing `Orb` effect: a large glowing gradient orb rendered
 * with layered radial gradients. Pure CSS, no controller needed.
 */
export function Orb({ className = '' }: { className?: string }) {
  return (
    <div
      class={`relative ${className}`}
      style={{
        background:
          'radial-gradient(circle at 30% 30%, rgba(234, 40, 69, 0.35), rgba(120, 15, 32, 0.25) 40%, transparent 70%), radial-gradient(circle at 70% 60%, rgba(255, 255, 255, 0.08), transparent 45%)',
        filter: 'blur(40px)',
      }}
    />
  );
}
