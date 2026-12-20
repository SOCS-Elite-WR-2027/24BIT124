import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Badge, Card, Chip } from '../components/UI';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { SAFETY_GUIDELINES } from '../data/safetyGuidelines';
import { RADIUS, SPACING } from '../theme';

type PhaseTab = 'before' | 'during' | 'after';

export function SafetyGuidelinesScreen() {
  const { colors, t, language, fontScale } = useApp();
  const { checkedChecklistIds, toggleChecklistItem } = useData();
  const [selectedId, setSelectedId] = useState(SAFETY_GUIDELINES[0].id);
  const [phase, setPhase] = useState<PhaseTab>('during');

  const guide = SAFETY_GUIDELINES.find((g) => g.id === selectedId) || SAFETY_GUIDELINES[0];
  const steps = phase === 'before' ? guide.before : phase === 'during' ? guide.during : guide.after;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <Badge label={t.common.offlineAvailable} color={colors.success} icon="wifi-off" />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
          {SAFETY_GUIDELINES.map((g) => (
            <Chip
              key={g.id}
              label={g.title[language]}
              icon={g.icon}
              color={g.color}
              selected={selectedId === g.id}
              onPress={() => setSelectedId(g.id)}
            />
          ))}
        </ScrollView>

        <Card style={{ borderTopWidth: 4, borderTopColor: guide.color, marginBottom: SPACING.md }}>
          <View style={styles.titleRow}>
            <View style={[styles.iconBox, { backgroundColor: `${guide.color}1E` }]}>
              <MaterialCommunityIcons
                name={guide.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                size={28}
                color={guide.color}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.text, fontSize: 19 * fontScale }]}>
                {guide.title[language]}
              </Text>
              <Text style={[styles.summary, { color: colors.textSecondary, fontSize: 13 * fontScale }]}>
                {guide.summary[language]}
              </Text>
            </View>
          </View>
        </Card>

        {/* Before / During / After tabs */}
        <View style={[styles.tabs, { backgroundColor: colors.surfaceAlt }]}>
          {(['before', 'during', 'after'] as PhaseTab[]).map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setPhase(tab)}
              style={[
                styles.tabBtn,
                phase === tab ? { backgroundColor: colors.surface } : null,
              ]}
            >
              <Text
                style={{
                  color: phase === tab ? guide.color : colors.textMuted,
                  fontWeight: '800',
                  fontSize: 13 * fontScale,
                }}
              >
                {t.safety[tab]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Card style={{ marginBottom: SPACING.md }}>
          {steps.map((line, idx) => (
            <View key={idx} style={styles.bulletRow}>
              <View style={[styles.bulletNum, { backgroundColor: `${guide.color}22` }]}>
                <Text style={{ color: guide.color, fontWeight: '800', fontSize: 12 }}>{idx + 1}</Text>
              </View>
              <Text style={[styles.bulletText, { color: colors.text, fontSize: 14 * fontScale }]}>
                {line}
              </Text>
            </View>
          ))}
        </Card>

        <Card style={{ marginBottom: SPACING.md }}>
          <Text style={[styles.subTitle, { color: colors.text }]}>{t.safety.precautions}</Text>
          {guide.precautions.map((p, idx) => (
            <View key={idx} style={styles.precautionRow}>
              <MaterialCommunityIcons name="shield-alert-outline" size={16} color={colors.warning} />
              <Text style={[styles.precautionText, { color: colors.textSecondary, fontSize: 13 * fontScale }]}>
                {p}
              </Text>
            </View>
          ))}
        </Card>

        <Card>
          <Text style={[styles.subTitle, { color: colors.text }]}>{t.safety.checklist}</Text>
          {guide.checklist.map((item) => {
            const checked = Boolean(checkedChecklistIds[item.id]);
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => toggleChecklistItem(item.id)}
                style={styles.checkRow}
                activeOpacity={0.75}
              >
                <MaterialCommunityIcons
                  name={checked ? 'checkbox-marked' : 'checkbox-blank-outline'}
                  size={22}
                  color={checked ? colors.success : colors.textMuted}
                />
                <Text
                  style={[
                    styles.checkText,
                    {
                      color: checked ? colors.textMuted : colors.text,
                      textDecorationLine: checked ? 'line-through' : 'none',
                      fontSize: 14 * fontScale,
                    },
                  ]}
                >
                  {item.label[language]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxxl },
  headerRow: { marginBottom: SPACING.sm },
  catRow: { gap: 8, marginBottom: SPACING.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  title: { fontWeight: '800' },
  summary: { marginTop: 3, lineHeight: 18 },
  tabs: { flexDirection: 'row', borderRadius: RADIUS.md, padding: 4, marginBottom: SPACING.md },
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.sm, alignItems: 'center' },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  bulletNum: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  bulletText: { flex: 1, lineHeight: 20 },
  subTitle: { fontSize: 15, fontWeight: '800', marginBottom: SPACING.sm },
  precautionRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 8 },
  precautionText: { flex: 1, lineHeight: 19 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7 },
  checkText: { flex: 1, fontWeight: '600' },
});
