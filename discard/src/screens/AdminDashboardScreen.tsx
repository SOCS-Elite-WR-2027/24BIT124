import React, { useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SimpleBarChart, SimpleDonutChart } from '../components/Charts';
import { AppButton, Badge, Card, Chip, DemoBanner, EmptyState, InputField } from '../components/UI';
import { ALERT_CATEGORY_META, DISASTER_CATEGORIES, ROLE_COLORS, ROLE_LABELS } from '../constants';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { getSeverityColor, RADIUS, SPACING } from '../theme';
import { AlertCategory, SeverityLevel, UserRole } from '../types';

type AdminTab = 'overview' | 'reports' | 'alerts' | 'sos' | 'shelters' | 'users';

export function AdminDashboardScreen() {
  const { user, colors } = useApp();
  const {
    managedUsers,
    emergencyRequests,
    disasterReports,
    alerts,
    shelters,
    volunteers,
    rescueTeams,
    verifyDisasterReport,
    createDisasterAlert,
    updateSosStatus,
    updateShelterCapacity,
    updateManagedUserRole,
  } = useData();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [alertTitle, setAlertTitle] = useState('');
  const [alertArea, setAlertArea] = useState('');
  const [alertDesc, setAlertDesc] = useState('');
  const [alertType, setAlertType] = useState<AlertCategory>('flood_warning');
  const [alertSeverity, setAlertSeverity] = useState<SeverityLevel>('high');

  if (!user || user.role !== 'admin') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <EmptyState
          icon="shield-lock"
          title="Administrator Access Required"
          subtitle="Sign in with an Administrator account to manage alerts, reports, shelters, and teams."
        />
      </SafeAreaView>
    );
  }

  const activeSos = emergencyRequests.filter(
    (r) => r.status !== 'completed' && r.status !== 'cancelled'
  );
  const openShelterBeds = shelters.reduce((sum, s) => sum + s.available_capacity, 0);
  const activeTeams = rescueTeams.filter((t) => t.availability_status !== 'offline').length;

  const kpis = [
    { label: 'Users', value: managedUsers.length, color: '#1E88E5' },
    { label: 'Active SOS', value: activeSos.length, color: '#E53935' },
    { label: 'Reports', value: disasterReports.length, color: '#FF9800' },
    { label: 'Alerts', value: alerts.length, color: '#8E24AA' },
    { label: 'Open Beds', value: openShelterBeds, color: '#2EAD65' },
    { label: 'Volunteers', value: volunteers.length, color: '#00897B' },
    { label: 'Rescue Units', value: activeTeams, color: '#3949AB' },
  ];

  const reportsByType = DISASTER_CATEGORIES.slice(0, 5).map((cat) => ({
    label: cat.label.split(' ')[0],
    value: disasterReports.filter((r) => r.disaster_type === cat.value).length,
    color: cat.color,
  }));

  const sosStatusData = [
    {
      label: 'Submitted',
      value: emergencyRequests.filter((r) => r.status === 'submitted' || r.status === 'received').length,
      color: '#E53935',
    },
    {
      label: 'Assigned',
      value: emergencyRequests.filter((r) => r.status === 'team_assigned' || r.status === 'approaching').length,
      color: '#FF9800',
    },
    {
      label: 'Completed',
      value: emergencyRequests.filter((r) => r.status === 'completed').length,
      color: '#2EAD65',
    },
  ];

  const handlePublishAlert = async () => {
    if (!alertTitle.trim() || !alertArea.trim() || !alertDesc.trim()) {
      Alert.alert('Missing Fields', 'Enter title, affected area, and description.');
      return;
    }
    await createDisasterAlert({
      title: alertTitle.trim(),
      affected_area: alertArea.trim(),
      description: alertDesc.trim(),
      disaster_type: alertType,
      severity: alertSeverity,
      source: `DISCARD Admin (${user.full_name})`,
      safety_instructions: [
        'Follow instructions from local emergency authorities.',
        'Locate the nearest safe shelter using DISCARD Shelter Finder.',
      ],
    });
    setAlertTitle('');
    setAlertArea('');
    setAlertDesc('');
    Alert.alert('Alert Published', 'New disaster alert is now active in the Alerts feed.');
  };

  const handleExportReport = async () => {
    const summary = {
      generatedAt: new Date().toISOString(),
      totals: {
        users: managedUsers.length,
        activeSos: activeSos.length,
        disasterReports: disasterReports.length,
        alerts: alerts.length,
        openShelterCapacity: openShelterBeds,
        volunteers: volunteers.length,
        activeRescueTeams: activeTeams,
      },
    };
    await Share.share({ message: JSON.stringify(summary, null, 2) }).catch(() => {});
  };

  const tabs: Array<{ key: AdminTab; label: string }> = [
    { key: 'overview', label: 'Analytics' },
    { key: 'reports', label: 'Reports' },
    { key: 'alerts', label: 'Alerts' },
    { key: 'sos', label: 'SOS' },
    { key: 'shelters', label: 'Shelters' },
    { key: 'users', label: 'Users' },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <DemoBanner />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabRow}>
          {tabs.map((item) => (
            <Chip
              key={item.key}
              label={item.label}
              selected={tab === item.key}
              onPress={() => setTab(item.key)}
            />
          ))}
        </ScrollView>

        {tab === 'overview' ? (
          <>
            <View style={styles.kpiGrid}>
              {kpis.map((k) => (
                <View
                  key={k.label}
                  style={[
                    styles.kpiCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.kpiValue, { color: k.color }]}>{k.value}</Text>
                  <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>{k.label}</Text>
                </View>
              ))}
            </View>

            <Card style={{ marginBottom: SPACING.md }}>
              <Text style={[styles.chartTitle, { color: colors.text }]}>
                Disaster Reports by Category
              </Text>
              <SimpleBarChart data={reportsByType} />
            </Card>

            <Card style={{ marginBottom: SPACING.md }}>
              <Text style={[styles.chartTitle, { color: colors.text }]}>
                Emergency Requests Status
              </Text>
              <SimpleDonutChart
                data={sosStatusData}
                centerLabel="Total SOS"
                centerValue={String(emergencyRequests.length)}
              />
            </Card>

            <AppButton
              title="Export Summary Report (JSON)"
              icon="file-export-outline"
              variant="secondary"
              onPress={handleExportReport}
            />
          </>
        ) : null}

        {tab === 'reports' ? (
          disasterReports.map((rep) => (
            <Card key={rep.report_id} style={{ marginBottom: SPACING.sm }}>
              <View style={styles.rowBetween}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>{rep.report_code}</Text>
                <Badge
                  label={rep.verification_status}
                  color={
                    rep.verification_status === 'verified'
                      ? colors.success
                      : rep.verification_status === 'rejected'
                      ? colors.danger
                      : colors.warning
                  }
                />
              </View>
              <Text style={{ color: colors.textSecondary, fontSize: 13, marginVertical: 4 }}>
                {rep.description}
              </Text>
              <Text style={{ color: colors.textMuted, fontSize: 11, marginBottom: 8 }}>
                {rep.address} • Reporter: {rep.reporter_name}
              </Text>
              <View style={styles.btnRow}>
                <View style={{ flex: 1 }}>
                  <AppButton
                    title="Verify"
                    variant="success"
                    onPress={() => verifyDisasterReport(rep.report_id, 'verified')}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <AppButton
                    title="Reject"
                    variant="outline"
                    onPress={() => verifyDisasterReport(rep.report_id, 'rejected')}
                  />
                </View>
              </View>
            </Card>
          ))
        ) : null}

        {tab === 'alerts' ? (
          <Card>
            <Text style={[styles.chartTitle, { color: colors.text }]}>Publish Disaster Alert</Text>
            <InputField
              label="Alert Title"
              placeholder="e.g., Coastal Flood Warning"
              value={alertTitle}
              onChangeText={setAlertTitle}
            />
            <InputField
              label="Affected Area"
              placeholder="e.g., Adyar & Velachery Wards"
              value={alertArea}
              onChangeText={setAlertArea}
            />
            <InputField
              label="Description"
              placeholder="Safety details and expected timeframe..."
              multiline
              numberOfLines={3}
              value={alertDesc}
              onChangeText={setAlertDesc}
            />
            <Text style={[styles.subLabel, { color: colors.textSecondary }]}>Category</Text>
            <View style={styles.chipWrap}>
              {(Object.keys(ALERT_CATEGORY_META) as AlertCategory[]).map((k) => (
                <Chip
                  key={k}
                  label={ALERT_CATEGORY_META[k].label}
                  selected={alertType === k}
                  onPress={() => setAlertType(k)}
                />
              ))}
            </View>
            <Text style={[styles.subLabel, { color: colors.textSecondary }]}>Severity</Text>
            <View style={styles.chipWrap}>
              {(['low', 'medium', 'high', 'critical'] as SeverityLevel[]).map((sev) => (
                <Chip
                  key={sev}
                  label={sev.toUpperCase()}
                  color={getSeverityColor(sev, colors)}
                  selected={alertSeverity === sev}
                  onPress={() => setAlertSeverity(sev)}
                />
              ))}
            </View>
            <AppButton
              title="Broadcast Alert"
              icon="bell-plus"
              onPress={handlePublishAlert}
            />
          </Card>
        ) : null}

        {tab === 'sos' ? (
          emergencyRequests.map((req) => (
            <Card key={req.request_id} style={{ marginBottom: SPACING.sm }}>
              <View style={styles.rowBetween}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  {req.requester_name} • {req.emergency_type.replace('_', ' ')}
                </Text>
                <Badge label={req.status.replace('_', ' ')} color={colors.danger} />
              </View>
              <Text style={{ color: colors.textMuted, fontSize: 12, marginVertical: 4 }}>
                {req.address}
              </Text>
              <Text style={[styles.subLabel, { color: colors.textSecondary }]}>
                Assign Rescue Team:
              </Text>
              <View style={styles.chipWrap}>
                {rescueTeams.map((team) => (
                  <Chip
                    key={team.team_id}
                    label={team.team_name.split(' (')[0]}
                    selected={req.assigned_team_id === team.team_id}
                    onPress={() => updateSosStatus(req.request_id, 'team_assigned', team.team_id)}
                  />
                ))}
              </View>
            </Card>
          ))
        ) : null}

        {tab === 'shelters' ? (
          shelters.map((s) => (
            <Card key={s.shelter_id} style={{ marginBottom: SPACING.sm }}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>{s.shelter_name}</Text>
              <Text style={{ color: colors.textMuted, fontSize: 12, marginVertical: 4 }}>
                Open Beds: {s.available_capacity} / {s.capacity}
              </Text>
              <View style={styles.btnRow}>
                <TouchableOpacity
                  onPress={() => updateShelterCapacity(s.shelter_id, s.available_capacity - 10)}
                  style={[styles.capBtn, { backgroundColor: colors.dangerSoft }]}
                >
                  <Text style={{ color: colors.danger, fontWeight: '800' }}>-10 Beds</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => updateShelterCapacity(s.shelter_id, s.available_capacity + 10)}
                  style={[styles.capBtn, { backgroundColor: colors.successSoft }]}
                >
                  <Text style={{ color: colors.success, fontWeight: '800' }}>+10 Beds</Text>
                </TouchableOpacity>
              </View>
            </Card>
          ))
        ) : null}

        {tab === 'users' ? (
          managedUsers.map((u) => (
            <Card key={u.user_id} style={{ marginBottom: SPACING.sm }}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>{u.full_name}</Text>
                  <Text style={{ color: colors.textMuted, fontSize: 12 }}>{u.email}</Text>
                </View>
                <Badge label={ROLE_LABELS[u.role]} color={ROLE_COLORS[u.role]} />
              </View>
              <View style={[styles.chipWrap, { marginTop: 8 }]}>
                {(['citizen', 'volunteer', 'rescue_team', 'admin'] as UserRole[]).map((r) => (
                  <Chip
                    key={r}
                    label={ROLE_LABELS[r]}
                    selected={u.role === r}
                    color={ROLE_COLORS[r]}
                    onPress={() => updateManagedUserRole(u.user_id, r)}
                  />
                ))}
              </View>
            </Card>
          ))
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxxl },
  tabRow: { gap: 8, marginBottom: SPACING.md },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: SPACING.md },
  kpiCard: {
    width: '31%',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  kpiValue: { fontSize: 22, fontWeight: '900' },
  kpiLabel: { fontSize: 11, fontWeight: '700', marginTop: 2 },
  chartTitle: { fontSize: 15, fontWeight: '800', marginBottom: SPACING.md },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 14, fontWeight: '800' },
  subLabel: { fontSize: 12, fontWeight: '700', marginBottom: 6, marginTop: 6 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: SPACING.sm },
  btnRow: { flexDirection: 'row', gap: 8 },
  capBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
});
