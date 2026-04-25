import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const greeting = 'Привет, я готов :)';

export const HelloReady: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();

  const scale = spring({
    fps,
    frame,
    config: {
      damping: 140,
      stiffness: 180,
    },
  });

  const glow = interpolate(
    frame,
    [0, durationInFrames / 2, durationInFrames - 1],
    [0.35, 1, 0.35],
    {
      easing: Easing.inOut(Easing.ease),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );

  const y = interpolate(frame, [0, 35], [70, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        background:
          'radial-gradient(circle at 50% 35%, #7dd3fc 0%, #2563eb 38%, #0f172a 100%)',
        color: 'white',
        display: 'flex',
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          background: `rgba(255, 255, 255, ${0.12 + glow * 0.08})`,
          border: '2px solid rgba(255, 255, 255, 0.34)',
          borderRadius: 48,
          boxShadow: `0 0 ${80 + glow * 60}px rgba(125, 211, 252, 0.8)`,
          fontSize: 104,
          fontWeight: 800,
          letterSpacing: -3,
          padding: '64px 88px',
          transform: `translateY(${y}px) scale(${scale})`,
        }}
      >
        {greeting}
      </div>
    </AbsoluteFill>
  );
};
