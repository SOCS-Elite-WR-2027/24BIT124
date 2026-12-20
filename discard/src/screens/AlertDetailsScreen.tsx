import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppButton, Badge, Card } from '../components/UI';
import { ALERT_CATEGORY_META } from '../constants';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { getSeverityColor, SPACING } from '../theme';
import { RootStackParamList } from '../types';
import { formatDateTime } from '../utils/format';

type Props = NativeStackScreenProps<RootStackParamList, 'AlertDetails'>;

export function AlertDetailsScreen({ route, navigation }: Props) {
  const { colors, t, fontScale } = useApp();
  const { alerts } = useData();
  const alert = alerts.find((a) => a.alert_id === route.params.alertId);

  if (!alert) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <Text style={{ color: colors.text, fontWeight: '700' }}>Alert not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const sevColor = getSeverityColor(alert.severity, colors);
  const meta = ALERT_CATEGORY_META[alert.disaster_type];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={{ borderTopWidth: 5, borderTopColor: sevColor, marginBottom: SPACING.md }}>
          <View style={styles.rowBetween}>
            <Badge label={alert.severity} color={sevColor} />
            {alert.is_demo ? <Badge label="DEMO DATA" color={colors.warning} /> : null}
          </View>
          <View style={styles.catRow}>
            <MaterialCommunityIcons
              name={meta.icon as keyof typeof MaterialCommunityIcons.glyphMap}
              size={22}
              color={sevColor}
            />
            <Text style={{ color: sevColor, fontWeight: '800', fontSize: 13 }}>{meta.label}</Text>
          </View>
          <Text style={[styles.title, { color: colors.text, fontSize: 21 * fontScale }]}>
            {alert.title}
          </Text>
          <Text style={[styles.desc, { color: colors.textSecondary, fontSize: 14 * fontScale }]}>
            {alert.description}
          </Text>

          <View style={styles.metaList}>
            <Text style={[styles.metaItem, { color: colors.textSecondary }]}>
              <Text style={{ fontWeight: '700', color: colors.text }}>{t.alerts.affectedArea}: </Text>
              {alert.affected_area}
            </Text>
            <Text style={[styles.metaItem, { color: colors.textSecondary }]}>
              <Text style={{ fontWeight: '700', color: colors.text }}>Issued: </Text>
              {formatDateTime(alert.start_time)}
            </Text>
            <Text style={[styles.metaItem, { color: colors.textSecondary }]}>
              <Text style={{ fontWeight: '700', color: colors.text }}>{t.alerts.source}: </Text>
              {alert.source}
            </Text>
          </View>
        </Card>

        <Card style={{ marginBottom: SPACING.lg }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t.alerts.safetyInstructions}
          </Text>
          {alert.safety_instructions.map((step, i) => (
            <View key={i} style={styles.stepRow}>
              <View style={[styles.stepNum, { backgroundColor: colors.primarySoft }]}>
                <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 12 }}>
                  {i + 1}
                </Text>
              </View>
              <Text style={[styles.stepText, { color: colors.text, fontSize: 14 * fontScale }]}>
                {step}
              </Text>
            </View>
          ))}
        </Card>

        <View style={{ gap: 10 }}>
          <AppButton
            title="Find Nearest Safe Shelter"
            icon="home-heart"
            variant="success"
            onPress={() => navigation.navigate('ShelterFinder')}
          />
          <AppButton
            title="Open Emergency SOS"
            icon="alert-decagram"
            onPress={() => navigation.navigate('Sos')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxxl },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  title: { fontWeight: '900', marginTop: 6 },
  desc: { lineHeight: 21, marginTop: 8 },
  metaList: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(128,128,128,0.25)',
    gap: 5,
  },
  metaItem: { fontSize: 13 },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: SPACING.md },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { flex: 1, lineHeight: 20 },
});
