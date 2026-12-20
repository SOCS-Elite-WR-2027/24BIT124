import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Rect, Text as SvgText } from 'react-native-svg';
import { useApp } from '../context/AppContext';

export interface ChartDatum {
  label: string;
  value: number;
  color: string;
}

export function SimpleBarChart({
  data,
  height = 170,
}: {
  data: ChartDatum[];
  height?: number;
}) {
  const { colors } = useApp();
  const maxVal = Math.max(1, ...data.map((d) => d.value));
  const width = 320;
  const chartHeight = height - 42;
  const gap = 12;
  const barWidth = Math.max(
    18,
    (width - gap * (data.length + 1)) / Math.max(1, data.length)
  );

  return (
    <View style={styles.container}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        {data.map((item, idx) => {
          const barH = Math.max(6, (item.value / maxVal) * chartHeight);
          const x = gap + idx * (barWidth + gap);
          const y = chartHeight - barH + 20;
          return (
            <G key={item.label}>
              <Rect
                x={x}
                y={y}
                width={barWidth}
                height={barH}
                rx={6}
                fill={item.color}
              />
              <SvgText
                x={x + barWidth / 2}
                y={y - 6}
                fontSize={11}
                fontWeight="bold"
                fill={colors.text}
                textAnchor="middle"
              >
                {String(item.value)}
              </SvgText>
              <SvgText
                x={x + barWidth / 2}
                y={height - 6}
                fontSize={10}
                fill={colors.textMuted}
                textAnchor="middle"
              >
                {item.label.length > 9 ? `${item.label.slice(0, 8)}…` : item.label}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

export function SimpleDonutChart({
  data,
  size = 136,
  centerLabel,
  centerValue,
}: {
  data: ChartDatum[];
  size?: number;
  centerLabel: string;
  centerValue: string;
}) {
  const { colors } = useApp();
  const total = Math.max(1, data.reduce((acc, d) => acc + d.value, 0));
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  return (
    <View style={styles.donutWrap}>
      <Svg width={size} height={size}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={colors.surfaceAlt}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {data.map((item, index) => {
          const fraction = item.value / total;
          const dash = fraction * circumference;
          const previousFraction = data
            .slice(0, index)
            .reduce((sum, entry) => sum + entry.value / total, 0);
          const offset = -previousFraction * circumference;
          return (
            <Circle
              key={item.label}
              cx={center}
              cy={center}
              r={radius}
              stroke={item.color}
              strokeWidth={strokeWidth}
              fill="transparent"
              strokeDasharray={`${dash} ${circumference}`}
              strokeDashoffset={offset}
              rotation={-90}
              origin={`${center}, ${center}`}
            />
          );
        })}
        <SvgText
          x={center}
          y={center - 2}
          fontSize={18}
          fontWeight="bold"
          fill={colors.text}
          textAnchor="middle"
        >
          {centerValue}
        </SvgText>
        <SvgText
          x={center}
          y={center + 14}
          fontSize={10}
          fill={colors.textMuted}
          textAnchor="middle"
        >
          {centerLabel}
        </SvgText>
      </Svg>
      <View style={styles.legend}>
        {data.map((d) => (
          <View key={d.label} style={styles.legendRow}>
            <View style={[styles.legendDot, { backgroundColor: d.color }]} />
            <Text style={[styles.legendLabel, { color: colors.textSecondary }]} numberOfLines={1}>
              {d.label}
            </Text>
            <Text style={[styles.legendVal, { color: colors.text }]}>{d.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
  },
  donutWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  legend: {
    flex: 1,
    gap: 8,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  legendVal: {
    fontSize: 13,
    fontWeight: '700',
  },
});
