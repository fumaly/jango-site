export interface AuroraProps {
  /** 'default' uses the brand red ramp; 'gray' the monochrome variant. */
  stops?: 'default' | 'gray';
  glowColor?: string;
  amplitude?: number;
  blend?: number;
}

/**
 * Port of the marketing `Aurora` background. The element only declares its
 * parameters; the WebGL renderer (same fragment shader as the original, run
 * by `src/lib/anim.ts`) mounts into it in the browser, fades the layer in on
 * the first frames and pauses while off-screen.
 */
export default function Aurora({
  stops = 'default',
  glowColor = '#e0234e',
  amplitude = 1.0,
  blend = 0.5,
}: AuroraProps) {
  return (
    <div
      data-anim="aurora"
      data-stops={stops}
      data-glow={glowColor}
      data-amplitude={String(amplitude)}
      data-blend={String(blend)}
      class="w-full h-full absolute"
      style={{ opacity: '0' }}
    >
      {/* The canvas is part of the VNode tree (not appended by the
          controller) so the DOM patcher's child matching stays intact. */}
      <canvas
        style={{
          backgroundColor: 'transparent',
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
    </div>
  );
}
