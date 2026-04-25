import {Composition} from 'remotion';
import {HelloReady} from './HelloReady';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="HelloReady"
      component={HelloReady}
      durationInFrames={150}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
