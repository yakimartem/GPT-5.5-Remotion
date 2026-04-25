import * as Montserrat from '@remotion/google-fonts/Montserrat';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const {fontFamily} = Montserrat.loadFont('normal', {
  weights: ['400', '500', '600', '700', '800', '900'],
  subsets: ['cyrillic', 'latin'],
});

const background = '#19191B';
const accent = '#6D28D9';
const accentBright = '#8B5CF6';
const accentSoft = '#C4B5FD';
const textSoft = 'rgba(255,255,255,0.7)';
const logoImage = staticFile('nodeplay/logo.png');
const mainSvg = staticFile('nodeplay/main.svg');
const overviewSvg = staticFile('nodeplay/server-overview.svg');

const map = (
  value: number,
  input: [number, number],
  output: [number, number],
  easing = Easing.out(Easing.cubic),
) =>
  interpolate(value, input, output, {
    easing,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

const sceneOpacity = (frame: number, start: number, end: number, fade = 22) =>
  interpolate(frame, [start, start + fade, end - fade, end], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

const springProgress = (
  frame: number,
  fps: number,
  start: number,
  config: {damping: number; stiffness: number; mass?: number} = {
    damping: 140,
    stiffness: 180,
  },
) =>
  spring({
    fps,
    frame: Math.max(0, frame - start),
    config,
  });

const float = (frame: number, speed: number, amount: number, delay = 0) =>
  Math.sin((frame + delay) / speed) * amount;

const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = map(frame, [0, 600], [0, 1], Easing.inOut(Easing.ease));

  return (
    <AbsoluteFill style={{background, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: -240,
          background: `radial-gradient(circle at ${22 + drift * 38}% ${20 + drift * 10}%, rgba(109,40,217,0.44), transparent 28%),
            radial-gradient(circle at ${78 - drift * 24}% ${76 - drift * 12}%, rgba(139,92,246,0.22), transparent 25%),
            radial-gradient(circle at 50% 52%, rgba(255,255,255,0.055), transparent 36%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(0deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
          backgroundSize: '84px 84px',
          opacity: 0.26,
          maskImage:
            'radial-gradient(circle at center, rgba(0,0,0,0.9), transparent 74%)',
          transform: `translate3d(${-drift * 26}px, ${drift * 22}px, 0)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, transparent 18%, transparent 82%, rgba(255,255,255,0.03) 100%)',
          opacity: 0.45,
        }}
      />
    </AbsoluteFill>
  );
};

const GlassTile: React.FC<{
  left: number;
  top: number;
  width: number;
  height: number;
  start: number;
  rotate?: number;
  offsetX?: number;
  offsetY?: number;
  glow?: boolean;
  children: React.ReactNode;
}> = ({
  left,
  top,
  width,
  height,
  start,
  rotate = 0,
  offsetX = 0,
  offsetY = 48,
  glow = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const progress = springProgress(frame, fps, start, {
    damping: 170,
    stiffness: 190,
  });
  const opacity = map(frame, [start, start + 16], [0, 1]);
  const blur = map(frame, [start, start + 18], [18, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        height,
        opacity,
        transform: `translate3d(${offsetX * (1 - progress)}px, ${(1 - progress) * offsetY + float(frame, 42, 6, start)}px, 0) rotate(${rotate * (1 - progress)}deg) scale(${0.9 + progress * 0.1})`,
        borderRadius: 28,
        border: '1px solid rgba(255,255,255,0.14)',
        background:
          'linear-gradient(160deg, rgba(255,255,255,0.16), rgba(255,255,255,0.04))',
        boxShadow: glow
          ? '0 30px 90px rgba(109,40,217,0.28), 0 22px 64px rgba(0,0,0,0.44), inset 0 1px rgba(255,255,255,0.16)'
          : '0 24px 72px rgba(0,0,0,0.42), inset 0 1px rgba(255,255,255,0.14)',
        backdropFilter: 'blur(12px)',
        overflow: 'hidden',
        filter: `blur(${blur}px)`,
      }}
    >
      {children}
    </div>
  );
};

const MetricTile: React.FC<{
  start: number;
  left: number;
  top: number;
  width: number;
  label: string;
  value: string;
}> = ({start, left, top, width, label, value}) => (
  <GlassTile
    glow
    height={148}
    left={left}
    start={start}
    top={top}
    width={width}
    offsetY={38}
  >
    <div style={{padding: '22px 24px'}}>
      <div
        style={{
          color: 'rgba(255,255,255,0.56)',
          fontSize: 18,
          fontWeight: 800,
          letterSpacing: 1.4,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>
      <div
        style={{
          marginTop: 10,
          color: 'white',
          fontSize: 34,
          fontWeight: 900,
          letterSpacing: -1.3,
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      <div
        style={{
          marginTop: 20,
          height: 6,
          borderRadius: 999,
          background: 'rgba(255,255,255,0.1)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: '72%',
            height: '100%',
            borderRadius: 999,
            background: `linear-gradient(90deg, ${accent}, ${accentSoft})`,
          }}
        />
      </div>
    </div>
  </GlassTile>
);

const RevealTextBlock: React.FC<{
  start: number;
  left: number;
  top: number;
  width: number;
  kicker: string;
  lines: string[];
  body?: string;
  align?: 'left' | 'right';
}> = ({start, left, top, width, kicker, lines, body, align = 'left'}) => {
  const frame = useCurrentFrame();
  const base = map(frame, [start, start + 20], [0, 1]);
  const shift = map(frame, [start, start + 18], [40, 0]);
  const blur = map(frame, [start, start + 20], [14, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        textAlign: align,
        opacity: base,
        transform: `translateY(${shift}px)`,
        filter: `blur(${blur}px)`,
      }}
    >
      <div
        style={{
          color: accentSoft,
          fontSize: 22,
          fontWeight: 850,
          letterSpacing: 3,
          textTransform: 'uppercase',
        }}
      >
        {kicker}
      </div>
      <div style={{marginTop: 14}}>
        {lines.map((line, index) => {
          const progress = map(
            frame,
            [start + index * 6, start + index * 6 + 18],
            [0, 1],
          );

          return (
            <div
              key={line}
              style={{
                overflow: 'hidden',
                height: 64,
                marginBottom: 2,
              }}
            >
              <div
                style={{
                  color: 'white',
                  fontSize: 60,
                  fontWeight: 900,
                  letterSpacing: -3,
                  lineHeight: 1,
                  transform: `translateY(${(1 - progress) * 68}px)`,
                  opacity: progress,
                }}
              >
                {line}
              </div>
            </div>
          );
        })}
      </div>
      {body ? (
        <div
          style={{
            marginTop: 18,
            color: textSoft,
            fontSize: 26,
            fontWeight: 500,
            letterSpacing: -0.6,
            lineHeight: 1.32,
          }}
        >
          {body}
        </div>
      ) : null}
    </div>
  );
};

const ScreenPanel: React.FC<{
  src: string;
  start: number;
  left: number;
  top: number;
  width: number;
  rotate?: number;
  opacity?: number;
  scaleFrom?: number;
}> = ({src, start, left, top, width, rotate = 0, opacity = 1, scaleFrom = 0.82}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const progress = springProgress(frame, fps, start, {
    damping: 160,
    stiffness: 170,
    mass: 0.8,
  });
  const appear = map(frame, [start, start + 20], [0, opacity]);
  const blur = map(frame, [start, start + 18], [16, 0]);
  const shine = map(frame, [start + 20, start + 90], [-30, 120]);
  const motion = float(frame, 48, 5, start);

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        opacity: appear,
        transform: `perspective(1900px) translateY(${(1 - progress) * 72 + motion}px) rotateX(${(1 - progress) * 8}deg) rotateZ(${rotate * (1 - progress)}deg) scale(${scaleFrom + (1 - scaleFrom) * progress})`,
        padding: 12,
        borderRadius: 40,
        background:
          'linear-gradient(150deg, rgba(255,255,255,0.22), rgba(255,255,255,0.05))',
        boxShadow:
          '0 40px 140px rgba(0,0,0,0.56), 0 0 120px rgba(109,40,217,0.18)',
        overflow: 'hidden',
        filter: `blur(${blur}px)`,
      }}
    >
      <div
        style={{
          position: 'relative',
          aspectRatio: '1914 / 855',
          overflow: 'hidden',
          borderRadius: 28,
          background: '#111318',
        }}
      >
        <Img src={src} style={{width: '100%', height: '100%'}} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(0,0,0,0.08), rgba(0,0,0,0.26))',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: -40,
            bottom: -40,
            left: `${shine}%`,
            width: '16%',
            background:
              'linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)',
            transform: 'skewX(-18deg)',
          }}
        />
      </div>
    </div>
  );
};

const CropCard: React.FC<{
  src: string;
  crop: {x: number; y: number; width: number; height: number};
  left: number;
  top: number;
  width: number;
  start: number;
  rotate?: number;
  fromX?: number;
  fromY?: number;
  caption?: string;
  captionSide?: 'top' | 'bottom';
}> = ({
  src,
  crop,
  left,
  top,
  width,
  start,
  rotate = 0,
  fromX = 0,
  fromY = 40,
  caption,
  captionSide = 'bottom',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const progress = springProgress(frame, fps, start, {
    damping: 170,
    stiffness: 200,
  });
  const alpha = map(frame, [start, start + 16], [0, 1]);
  const scale = width / crop.width;
  const height = crop.height * scale;
  const shine = map(frame, [start + 10, start + 54], [-28, 118]);
  const bob = float(frame, 38, 6, start);

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        height,
        opacity: alpha,
        transform: `translate3d(${fromX * (1 - progress)}px, ${fromY * (1 - progress) + bob}px, 0) rotate(${rotate * (1 - progress)}deg) scale(${0.88 + progress * 0.12})`,
        borderRadius: 26,
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.14)',
        background:
          'linear-gradient(160deg, rgba(255,255,255,0.14), rgba(255,255,255,0.04))',
        boxShadow:
          '0 24px 80px rgba(0,0,0,0.48), 0 0 80px rgba(109,40,217,0.14)',
      }}
    >
      <Img
        src={src}
        style={{
          position: 'absolute',
          left: -crop.x * scale,
          top: -crop.y * scale,
          width: 1914 * scale,
          height: 855 * scale,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.03), rgba(0,0,0,0.22))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: -20,
          bottom: -20,
          left: `${shine}%`,
          width: '20%',
          background:
            'linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent)',
          transform: 'skewX(-18deg)',
        }}
      />
      {caption ? (
        <div
          style={{
            position: 'absolute',
            [captionSide === 'top' ? 'top' : 'bottom']: 14,
            left: 14,
            padding: '10px 16px',
            borderRadius: 999,
            background: `linear-gradient(135deg, ${accent}, ${accentBright})`,
            color: 'white',
            fontSize: 18,
            fontWeight: 850,
            letterSpacing: -0.3,
            boxShadow: '0 14px 40px rgba(109,40,217,0.34)',
          }}
        >
          {caption}
        </div>
      ) : null}
    </div>
  );
};

const LogoRibbon: React.FC<{start: number}> = ({start}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const progress = springProgress(frame, fps, start, {
    damping: 150,
    stiffness: 180,
  });
  const alpha = map(frame, [start, start + 18], [0, 1]);

  return (
    <div
      style={{
        position: 'absolute',
        left: 96,
        top: 124,
        width: 780,
        height: 170,
        opacity: alpha,
        transform: `translateY(${(1 - progress) * 42}px) scale(${0.92 + progress * 0.08})`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 999,
          background:
            'linear-gradient(90deg, rgba(109,40,217,0.26), rgba(255,255,255,0.04), rgba(109,40,217,0.14))',
          filter: 'blur(0px)',
          boxShadow: '0 24px 90px rgba(109,40,217,0.22)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          paddingLeft: 30,
        }}
      >
        <Img
          src={logoImage}
          style={{
            width: 236,
            filter: 'drop-shadow(0 18px 50px rgba(109,40,217,0.4))',
          }}
        />
        <div
          style={{
            color: 'white',
            fontSize: 34,
            fontWeight: 700,
            letterSpacing: -1,
          }}
        >
          Control every server surface with
          <br />
          fluent motion and product-grade clarity
        </div>
      </div>
    </div>
  );
};

const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = sceneOpacity(frame, 0, 132, 20);

  return (
    <AbsoluteFill style={{opacity}}>
      <LogoRibbon start={6} />
      <RevealTextBlock
        start={18}
        kicker="NodePlay"
        left={100}
        top={330}
        width={660}
        lines={['Панель,', 'которая двигает', 'продукт вперёд']}
        body="Управление, запуск, мониторинг и сценарии сервера — в одном ритме, без визуального шума."
      />
      <MetricTile start={40} left={1240} top={188} width={320} label="Deploy" value="1 click" />
      <MetricTile start={54} left={1450} top={348} width={280} label="Status" value="Online" />
      <MetricTile start={68} left={1170} top={542} width={360} label="Flow" value="Connected UI" />
      <GlassTile
        height={92}
        left={1272}
        start={78}
        top={742}
        width={298}
        rotate={-4}
        offsetX={30}
        offsetY={28}
      >
        <div
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: 24,
            fontWeight: 850,
          }}
        >
          Fluent motion system
        </div>
      </GlassTile>
    </AbsoluteFill>
  );
};

const DashboardScene: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = sceneOpacity(frame, 108, 318, 22);

  return (
    <AbsoluteFill style={{opacity}}>
      <RevealTextBlock
        start={118}
        kicker="Dashboard"
        left={76}
        top={88}
        width={430}
        lines={['Главный', 'экран', 'по слоям']}
        body="Контейнеры, карточки и действия двигаются отдельно, но собираются в один понятный интерфейс."
      />
      <ScreenPanel
        src={mainSvg}
        start={136}
        left={514}
        top={214}
        width={1248}
        rotate={-1.8}
      />
      <CropCard
        caption="server hero"
        crop={{x: 189, y: 156, width: 1144, height: 202}}
        left={842}
        start={156}
        top={108}
        width={500}
        fromX={40}
        fromY={20}
        rotate={-2}
        src={mainSvg}
        captionSide="top"
      />
      <CropCard
        caption="game library"
        crop={{x: 1365, y: 136, width: 359, height: 181}}
        left={1410}
        start={170}
        top={164}
        width={250}
        fromX={48}
        fromY={26}
        rotate={4}
        src={mainSvg}
      />
      <CropCard
        caption="templates"
        crop={{x: 189, y: 682, width: 1144, height: 276}}
        left={780}
        start={184}
        top={780}
        width={440}
        fromX={0}
        fromY={40}
        rotate={1.5}
        src={mainSvg}
      />
      <MetricTile start={148} left={76} top={488} width={304} label="Servers" value="All in one" />
      <MetricTile start={164} left={120} top={674} width={322} label="Action" value="Open control" />
      <GlassTile
        height={92}
        left={908}
        start={178}
        top={174}
        width={252}
        rotate={0}
        offsetY={22}
      >
        <div
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: 22,
            fontWeight: 850,
          }}
        >
          connected screen
        </div>
      </GlassTile>
    </AbsoluteFill>
  );
};

const TransitionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const opacity = sceneOpacity(frame, 280, 392, 18);
  const mainProgress = springProgress(frame, fps, 286, {
    damping: 170,
    stiffness: 180,
  });
  const overviewProgress = springProgress(frame, fps, 302, {
    damping: 170,
    stiffness: 180,
  });

  return (
    <AbsoluteFill style={{opacity}}>
      <ScreenPanel
        src={mainSvg}
        start={0}
        left={map(mainProgress, [0, 1], [500, 162])}
        top={map(mainProgress, [0, 1], [178, 276])}
        width={map(mainProgress, [0, 1], [1240, 700])}
        opacity={map(mainProgress, [0, 1], [1, 0.22])}
        rotate={-2}
        scaleFrom={1}
      />
      <ScreenPanel
        src={overviewSvg}
        start={0}
        left={map(overviewProgress, [0, 1], [860, 332])}
        top={map(overviewProgress, [0, 1], [264, 146])}
        width={map(overviewProgress, [0, 1], [680, 1256])}
        opacity={map(overviewProgress, [0, 1], [0.22, 1])}
        rotate={2.2}
        scaleFrom={1}
      />
      <GlassTile
        height={92}
        left={720}
        start={304}
        top={82}
        width={480}
        offsetY={18}
      >
        <div
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: 24,
            fontWeight: 850,
          }}
        >
          container transform: dashboard → server overview
        </div>
      </GlassTile>
    </AbsoluteFill>
  );
};

const OverviewScene: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = sceneOpacity(frame, 344, 562, 22);

  return (
    <AbsoluteFill style={{opacity}}>
      <ScreenPanel
        src={overviewSvg}
        start={352}
        left={70}
        top={258}
        width={1032}
        rotate={1.6}
      />
      <RevealTextBlock
        start={364}
        kicker="Server overview"
        left={1218}
        top={88}
        width={440}
        lines={['Управление', 'сервером', 'по сценарию']}
        body="Графики, действия и аналитика выходят отдельно, но остаются связаны с главным экраном."
      />
      <CropCard
        caption="top control bar"
        crop={{x: 453, y: 142, width: 1248, height: 72}}
        left={658}
        start={380}
        top={122}
        width={492}
        fromX={30}
        fromY={12}
        rotate={-1.6}
        src={overviewSvg}
        captionSide="top"
      />
      <CropCard
        caption="server details"
        crop={{x: 453, y: 310, width: 616, height: 387}}
        left={186}
        start={394}
        top={760}
        width={306}
        fromX={-30}
        fromY={34}
        rotate={2.8}
        src={overviewSvg}
      />
      <CropCard
        caption="performance chart"
        crop={{x: 1085, y: 310, width: 616, height: 387}}
        left={634}
        start={408}
        top={94}
        width={304}
        fromX={16}
        fromY={22}
        rotate={-3}
        src={overviewSvg}
        captionSide="top"
      />
      <CropCard
        caption="analytics"
        crop={{x: 453, y: 777, width: 1248, height: 86}}
        left={616}
        start={422}
        top={820}
        width={384}
        fromX={0}
        fromY={40}
        rotate={0}
        src={overviewSvg}
      />
      <MetricTile start={386} left={1374} top={350} width={282} label="Performance" value="CPU / RAM" />
      <MetricTile start={402} left={1324} top={548} width={318} label="Actions" value="Restart / Stop" />
      <GlassTile
        height={92}
        left={1172}
        start={416}
        top={750}
        width={300}
        rotate={-3}
        offsetX={30}
        offsetY={22}
      >
        <div
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: 22,
            fontWeight: 850,
          }}
        >
          console & files
        </div>
      </GlassTile>
    </AbsoluteFill>
  );
};

const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = sceneOpacity(frame, 528, 600, 18);
  const {fps} = useVideoConfig();
  const progress = springProgress(frame, fps, 536, {
    damping: 150,
    stiffness: 180,
  });

  return (
    <AbsoluteFill style={{opacity}}>
      <div
        style={{
          position: 'absolute',
          left: 188,
          top: 196,
          width: 1544,
          height: 688,
          borderRadius: 44,
          background:
            'linear-gradient(160deg, rgba(255,255,255,0.16), rgba(255,255,255,0.04))',
          border: '1px solid rgba(255,255,255,0.14)',
          boxShadow:
            '0 36px 120px rgba(0,0,0,0.54), 0 0 120px rgba(109,40,217,0.2)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `translateY(${(1 - progress) * 44}px) scale(${0.94 + progress * 0.06})`,
        }}
      >
        <Img
          src={logoImage}
          style={{
            width: 540,
            filter: 'drop-shadow(0 26px 72px rgba(109,40,217,0.42))',
          }}
        />
        <div
          style={{
            marginTop: 34,
            color: 'white',
            fontSize: 74,
            fontWeight: 900,
            letterSpacing: -3.4,
            lineHeight: 1.02,
            textAlign: 'center',
          }}
        >
          NodePlay makes every server screen
          <br />
          feel like a premium product
        </div>
        <div
          style={{
            marginTop: 22,
            color: textSoft,
            fontSize: 28,
            fontWeight: 500,
            letterSpacing: -0.5,
          }}
        >
          Microsoft-inspired motion, connected transitions, clean hierarchy.
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const NodePlayPromo: React.FC = () => {
  return (
    <AbsoluteFill style={{fontFamily, overflow: 'hidden'}}>
      <Background />
      <IntroScene />
      <DashboardScene />
      <TransitionScene />
      <OverviewScene />
      <OutroScene />
    </AbsoluteFill>
  );
};
