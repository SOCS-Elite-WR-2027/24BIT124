import React, { useMemo, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Badge, Card, Chip, DemoBanner, EmptyState } from '../components/UI';
import { ALERT_CATEGORY_META } from '../constants';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { getSeverityColor, SPACING } from '../theme';
import { MainTabParamList, RootStackParamList, SeverityLevel } from '../types';
import { formatDateTime } from '../utils/format';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Alerts'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function AlertsScreen({ navigation }: Props) {
  const { colors, t, fontScale } = useApp();
  const { alerts } = useData();
  const [priority, setPriority] = useState<'all' | SeverityLevel>('all');

  const filtered = useMemo(
    () => (priority === 'all' ? alerts : alerts.filter((a) => a.severity === priority)),
    [alerts, priority]
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: colors.text, fontSize: 22 * fontScale }]}>
          {t.alerts.title}
        </Text>
        <Text style={[styles.sub, { color: colors.textMuted, fontSize: 13 * fontScale }]}>
          {t.alerts.criticalLocked}
        </Text>

        <DemoBanner />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {(['all', 'critical', 'high', 'medium', 'low'] as const).map((lvl) => (
            <Chip
              key={lvl}
              label={lvl === 'all' ? t.common.all : lvl.toUpperCase()}
              color={lvl === 'all' ? colors.secondary : getSeverityColor(lvl, colors)}
              selected={priority === lvl}
              onPress={() => setPriority(lvl)}
            />
          ))}
        </ScrollView>

        {filtered.length === 0 ? (
          <EmptyState icon="bell-check-outline" title="No alerts for selected priority" />
        ) : (
          filtered.map((alert) => {
            const meta = ALERT_CATEGORY_META[alert.disaster_type];
            const sevColor = getSeverityColor(alert.severity, colors);
            return (
              <TouchableOpacity
                key={alert.alert_id}
                activeOpacity={0.82}
                onPress={() => navigation.navigate('AlertDetails', { alertId: alert.alert_id })}
              >
                <Card
                  style={{
                    marginBottom: SPACING.md,
                    borderLeftWidth: 4,
                    borderLeftColor: sevColor,
                  }}
                >
                  <View style={styles.rowBetween}>
                    <View style={styles.catRow}>
                      <MaterialCommunityIcons
                        name={meta.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                        size={16}
                        color={sevColor}
                      />
                      <Text style={{ color: sevColor, fontWeight: '700', fontSize: 12 }}>
                        {meta.label}
                      </Text>
                    </View>
                    <Badge label={alert.severity} color={sevColor} />
                  </View>
                  <Text
                    style={[
                      styles.alertTitle,
                      { color: colors.text, fontSize: 16 * fontScale },
                    ]}
                  >
                    {alert.title}
                  </Text>
                  <Text
                    style={[styles.alertDesc, { color: colors.textSecondary }]}
                    numberOfLines={2}
                  >
                    {alert.description}
                  </Text>
                  <View style={styles.metaFooter}>
                    <Text style={{ color: colors.textMuted, fontSize: 12, fontWeight: '600' }}>
                      {alert.affected_area}
                    </Text>
                    <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                      {formatDateTime(alert.start_time)}
                    </Text>
                  </View>
                </Card>
              </TouchableOpacity>
            );
          })
        )}

        <View style={{ height: 96 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg },
  title: { fontWeight: '800' },
  sub: { marginTop: 2, marginBottom: SPACING.md },
  chips: { gap: 8, marginBottom: SPACING.md },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  alertTitle: { fontWeight: '800', marginTop: 8 },
  alertDesc: { fontSize: 13, lineHeight: 19, marginTop: 4 },
  metaFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(128,128,128,0.25)',
  },
});
