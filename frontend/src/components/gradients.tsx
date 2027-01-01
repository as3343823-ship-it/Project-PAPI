import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

type Rgba = { r: number; g: number; b: number; a: number };

function parseColor(input: string): Rgba {
  const value = input.trim();
  if (value === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  if (value.startsWith('#')) {
    const hex = value.slice(1);
    const full =
      hex.length === 3
        ? hex
            .split('')
            .map((char) => char + char)
            .join('')
        : hex;
    return {
      r: parseInt(full.slice(0, 2), 16),
      g: parseInt(full.slice(2, 4), 16),
      b: parseInt(full.slice(4, 6), 16),
      a: full.length === 8 ? parseInt(full.slice(6, 8), 16) / 255 : 1,
    };
  }
  const match = value.match(/rgba?\(([^)]+)\)/i);
  if (match) {
    const parts = match[1].split(',').map((part) => parseFloat(part.trim()));
    return { r: parts[0] ?? 0, g: parts[1] ?? 0, b: parts[2] ?? 0, a: parts[3] ?? 1 };
  }
  return { r: 0, g: 0, b: 0, a: 1 };
}

function mixColor(from: Rgba, to: Rgba, amount: number): string {
  const r = Math.round(from.r + (to.r - from.r) * amount);
  const g = Math.round(from.g + (to.g - from.g) * amount);
  const b = Math.round(from.b + (to.b - from.b) * amount);
  const a = from.a + (to.a - from.a) * amount;
  return `rgba(${r},${g},${b},${Number(a.toFixed(3))})`;
}

/**
 * Aproximação nativa de um gradiente vertical. O React Native não inclui
 * gradientes no runtime e o projecto não usa `expo-linear-gradient`; uma
 * sequência curta de bandas estáticas resolve a profundidade visual sem
 * dependências, animação ou custo de GPU.
 */
export function VerticalGradient({
  colors,
  steps = 14,
  style,
}: {
  colors: string[];
  steps?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const stops = colors.length >= 2 ? colors : [colors[0] ?? 'transparent', colors[0] ?? 'transparent'];
  const bands = Math.max(2, steps);
  const parsed = stops.map(parseColor);
  const bandColors: string[] = [];
  for (let index = 0; index < bands; index += 1) {
    const position = index / (bands - 1);
    const scaled = position * (parsed.length - 1);
    const segment = Math.min(parsed.length - 2, Math.floor(scaled));
    bandColors.push(mixColor(parsed[segment], parsed[segment + 1], scaled - segment));
  }

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      {bandColors.map((color, index) => (
        <View key={`band-${index}`} style={[styles.band, { backgroundColor: color }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  band: { flex: 1 },
});
