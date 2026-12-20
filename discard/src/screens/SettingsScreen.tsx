import React from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppButton, Badge, Card, Chip } from '../components/UI';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { registerForPushNotificationsAsync } from '../services/notifications';
import { getDataModeInfo } from '../services/supabase';
import { SPACING } from '../theme';
import { LanguageCode, ThemeMode } from '../types';

export function SettingsScreen() {
  const {
    user,
    colors,
    t,
    themeMode,
    setThemeMode,
    language,
    setLanguage,
    largeText,
    setLargeText,
    notifPrefs,
    updateNotifPrefs,
    fontScale,
  } = useApp();
  const { resetDemoDatabase } = useData();
  const modeInfo = getDataModeInfo();

  const handleTestPush = async () => {
    const res = await registerForPushNotificationsAsync(user?.user_id);
    Alert.alert('Push Notification Setup', res.message);
  };

  const handleResetDemo = () => {
    Alert.alert(
      'Reset Demo Data',
      'Restore all sample alerts, shelters, reports, and SOS records to initial defaults?',
      [
        { text: t.common.cancel, style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await resetDemoDatabase();
            Alert.alert('Done', 'Demo data restored.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Appearance */}
        <Card style={{ marginBottom: SPACING.md }}>
          <Text style={[styles.heading, { color: colors.text, fontSize: 15 * fontScale }]}>
            {t.settings.appearance}
          </Text>
          <View style={styles.chipRow}>
            {(['light', 'dark', 'system'] as ThemeMode[]).map((m) => (
              <Chip
                key={m}
                label={t.settings[m]}
                selected={themeMode === m}
                onPress={() => setThemeMode(m)}
              />
            ))}
          </View>
        </Card>

        {/* Language */}
        <Card style={{ marginBottom: SPACING.md }}>
          <Text style={[styles.heading, { color: colors.text, fontSize: 15 * fontScale }]}>
            {t.settings.language}
          </Text>
          <View style={styles.chipRow}>
            {(
              [
                { code: 'en', label: 'English' },
                { code: 'ta', label: 'தமிழ் (Tamil)' },
                { code: 'hi', label: 'हिन्दी (Hindi)' },
              ] as Array<{ code: LanguageCode; label: string }>
            ).map((l) => (
              <Chip
                key={l.code}
                label={l.label}
                selected={language === l.code}
                onPress={() => setLanguage(l.code)}
              />
            ))}
          </View>
        </Card>

        {/* Accessibility */}
        <Card style={{ marginBottom: SPACING.md }}>
          <Text style={[styles.heading, { color: colors.text, fontSize: 15 * fontScale }]}>
            {t.settings.accessibility}
          </Text>
          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.toggleTitle, { color: colors.text }]}>
                {t.settings.largeText}
              </Text>
              <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                Increases font sizes across screens for readability
              </Text>
            </View>
            <Switch
              value={largeText}
              onValueChange={setLargeText}
              trackColor={{ true: colors.primary }}
            />
          </View>
        </Card>

        {/* Notifications */}
        <Card style={{ marginBottom: SPACING.md }}>
          <Text style={[styles.heading, { color: colors.text, fontSize: 15 * fontScale }]}>
            {t.settings.notifications}
          </Text>

          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={[styles.toggleTitle, { color: colors.text }]}>
                  Critical Safety Alerts
                </Text>
                <MaterialCommunityIcons name="lock" size={14} color={colors.danger} />
              </View>
              <Text style={{ color: colors.danger, fontSize: 11, fontWeight: '600' }}>
                {t.alerts.criticalLocked}
              </Text>
            </View>
            <Switch value={true} disabled trackColor={{ true: colors.danger }} />
          </View>

          <View style={styles.toggleRow}>
            <Text style={[styles.toggleTitle, { color: colors.text }]}>High-Priority Alerts</Text>
            <Switch
              value={notifPrefs.highPriorityAlerts}
              onValueChange={(v) => updateNotifPrefs({ highPriorityAlerts: v })}
              trackColor={{ true: colors.primary }}
            />
          </View>
          <View style={styles.toggleRow}>
            <Text style={[styles.toggleTitle, { color: colors.text }]}>Weather Warnings</Text>
            <Switch
              value={notifPrefs.weatherWarnings}
              onValueChange={(v) => updateNotifPrefs({ weatherWarnings: v })}
              trackColor={{ true: colors.primary }}
            />
          </View>
          <View style={styles.toggleRow}>
            <Text style={[styles.toggleTitle, { color: colors.text }]}>Report Status Updates</Text>
            <Switch
              value={notifPrefs.reportStatusUpdates}
              onValueChange={(v) => updateNotifPrefs({ reportStatusUpdates: v })}
              trackColor={{ true: colors.primary }}
            />
          </View>
          <View style={styles.toggleRow}>
            <Text style={[styles.toggleTitle, { color: colors.text }]}>Volunteer Opportunities</Text>
            <Switch
              value={notifPrefs.volunteerOpportunities}
              onValueChange={(v) => updateNotifPrefs({ volunteerOpportunities: v })}
              trackColor={{ true: colors.primary }}
            />
          </View>

          <View style={{ marginTop: SPACING.sm }}>
            <AppButton
              title="Enable / Test Push Notifications"
              icon="bell-ring-outline"
              variant="secondary"
              onPress={handleTestPush}
            />
          </View>
        </Card>

        {/* Backend Status Diagnostics */}
        <Card style={{ marginBottom: SPACING.md }}>
          <View style={styles.diagHeader}>
            <Text style={[styles.heading, { color: colors.text, marginBottom: 0 }]}>
              {t.settings.backendStatus}
            </Text>
            <Badge
              label={modeInfo.mode === 'supabase' ? 'LIVE BACKEND' : 'DEMO MODE'}
              color={modeInfo.mode === 'supabase' ? colors.success : colors.warning}
            />
          </View>
          <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 8, lineHeight: 18 }}>
            {modeInfo.message}
          </Text>
          <View style={styles.diagList}>
            <Text style={{ color: colors.textMuted, fontSize: 12 }}>
              • Supabase DB/Auth: {modeInfo.supabaseConfigured ? 'Configured' : 'Not Configured'}
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: 12 }}>
              • OpenWeather API: {modeInfo.weatherConfigured ? 'Configured' : 'Demo Weather'}
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: 12 }}>
              • FCM / EAS Push ID: {modeInfo.pushConfigured ? 'Configured' : 'Local Alerts Only'}
            </Text>
          </View>
          {modeInfo.mode === 'demo' ? (
            <AppButton
              title={t.settings.resetDemoData}
              icon="restore"
              variant="outline"
              onPress={handleResetDemo}
              style={{ marginTop: SPACING.md }}
            />
          ) : null}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxxl },
  heading: { fontWeight: '800', marginBottom: SPACING.sm },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    gap: 12,
  },
  toggleTitle: { fontWeight: '600', fontSize: 14 },
  diagHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  diagList: { marginTop: 8, gap: 3 },
});
