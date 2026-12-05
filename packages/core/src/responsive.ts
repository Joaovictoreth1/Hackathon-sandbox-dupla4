import { useWindowDimensions } from 'react-native';

const BASE_WIDTH = 375;

export function scale(value: number, width: number = BASE_WIDTH): number {
  const factor = Math.min(width / BASE_WIDTH, 1.25);
  return Math.round(value * factor);
}

export function useResponsiveScale() {
  const { width } = useWindowDimensions();
  return (value: number) => scale(value, width);
}
