import { Platform } from 'react-native';

export const colors = {
  bg: '#F8F5EF',
  surface: '#FFFFFF',
  surfaceMuted: '#F1ECE2',
  border: '#E5DFD3',
  borderStrong: '#D3CABA',
  ink: '#1C242B',
  inkSecondary: '#54606A',
  inkMuted: '#7B858D',
  teal: '#0F5C5E',
  tealLight: '#E6F1F1',
  tealDark: '#0A4042',
  ochre: '#C26D3B',
  ochreLight: '#F9ECE4',
  sage: '#2D7A56',
  sageLight: '#E7F3ED',
  amber: '#B7791F',
  amberLight: '#FBF2E1',
  crimson: '#B43C3C',
  crimsonLight: '#F9E8E8',
};

export const fonts = {
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: 'monospace',
  }),
  serif: Platform.select({
    ios: 'Georgia',
    android: 'serif',
    default: 'Georgia',
  }),
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
};
