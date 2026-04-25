import {Composition} from 'remotion';
import {HelloReady} from './HelloReady';
import {NodePlayPromo} from './NodePlayPromo';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="NodePlayPromo"
        component={NodePlayPromo}
        durationInFrames={600}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="HelloReady"
        component={HelloReady}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
