import {
  createContext,
  useCallback,
  useMemo,
  useRef,
  type FunctionComponent,
} from 'react';
import {
  cancelAnimation,
  ReduceMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import type { GradientConfig } from './LinearGradient';

interface ShimmerContextType {
  progress: SharedValue<number>;
  increaseActiveShimmers: () => void;
  decreaseActiveShimmers: () => void;
  gradientConfig?: GradientConfig;
}

const ShimmerContext = createContext<ShimmerContextType | null>(null);

interface ShimmerProviderProps {
  children?: React.ReactNode;
  duration?: number;
  gradientConfig?: GradientConfig;
}

const ShimmerProvider: FunctionComponent<ShimmerProviderProps> = ({
  children,
  duration = 3000,
  gradientConfig,
}) => {
  const progress = useSharedValue(0);
  // A ref, because counting in state re-rendered the provider and every
  // Shimmer under it each time one mounted or unmounted.
  const activeShimmers = useRef(0);

  const increaseActiveShimmers = useCallback(() => {
    activeShimmers.current += 1;
    if (activeShimmers.current > 1) {
      return;
    }
    progress.value = 0;
    progress.value = withRepeat(
      withTiming(1, {
        duration: duration,
      }),
      -1,
      false,
      undefined,
      ReduceMotion.System
    );
  }, [progress, duration]);

  const decreaseActiveShimmers = useCallback(() => {
    activeShimmers.current -= 1;
    if (activeShimmers.current === 0) {
      cancelAnimation(progress);
    }
  }, [progress]);

  const value = useMemo(
    () => ({
      progress,
      gradientConfig,
      increaseActiveShimmers,
      decreaseActiveShimmers,
    }),
    [progress, gradientConfig, increaseActiveShimmers, decreaseActiveShimmers]
  );

  return (
    <ShimmerContext.Provider value={value}>{children}</ShimmerContext.Provider>
  );
};
export { ShimmerContext, ShimmerProvider };
