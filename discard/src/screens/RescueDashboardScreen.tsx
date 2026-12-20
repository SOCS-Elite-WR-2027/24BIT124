import React from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppButton, Badge, Card, Chip, DemoBanner, EmptyState, SectionHeader } from '../components/UI';
import { EMERGENCY_CATEGORIES } from '../constants';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { getSeverityColor, RADIUS, SPACING } from '../theme';
import { AvailabilityStatus, SosStatus } from '../types';
import { callPhoneNumber, formatTimeAgo, openDirections } from '../utils/format';

export function RescueDashboardScreen() {
  const { user, colors } = useApp();
  const { emergencyRequests, rescueTeams, updateSosStatus, updateRescueTeamStatus } = useData();

  if (!user || (user.role !== 'rescue_team' && user.role !== 'admin')) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <EmptyState
          icon="shield-lock"
          title="Authorized Rescue Personnel Only"
          subtitle="Sensitive SOS requester details are restricted to Rescue Team and Administrator roles."
        />
      </SafeAreaView>
    );
  }

  const activeTeam = rescueTeams[0];
  const pendingOrActive = emergencyRequests.filter((r) => r.status !== 'cancelled');

  const advanceStatus = (current: SosStatus): SosStatus => {
    if (current === 'submitted') return 'received';
    if (current === 'received') return 'team_assigned';
    if (current === 'team_assigned') return 'approaching';
    return 'completed';
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <DemoBanner />

        {activeTeam ? (
          <Card style={{ marginBottom: SPACING.md }}>
            <Text style={[styles.teamName, { color: colors.text }]}>{activeTeam.team_name}</Text>
            <Text style={{ color: colors.textMuted, fontSize: 12, marginBottom: SPACING.sm }}>
              Base: {activeTeam.base_area} • {activeTeam.members.length} members
            </Text>
            <Text style={[styles.statusHeading, { color: colors.textSecondary }]}>
              Unit Availability Status
            </Text>
            <View style={styles.chipRow}>
              {(['available', 'busy', 'offline'] as AvailabilityStatus[]).map((st) => (
                <Chip
                  key={st}
                  label={st.toUpperCase()}
                  selected={activeTeam.availability_status === st}
                  color={
                    st === 'available'
                      ? colors.success
                      : st === 'busy'
                      ? colors.warning
                      : colors.textMuted
                  }
                  onPress={() => updateRescueTeamStatus(activeTeam.team_id, st)}
                />
              ))}
            </View>
          </Card>
        ) : null}

        <SectionHeader
          title={`Incoming SOS Queue (${pendingOrActive.length})`}
          icon="ambulance"
        />

        {pendingOrActive.length === 0 ? (
          <EmptyState icon="check-decagram" title="No active SOS requests" />
        ) : (
          pendingOrActive.map((req) => {
            const cat = EMERGENCY_CATEGORIES.find((c) => c.value === req.emergency_type);
            const sevColor = getSeverityColor(req.severity, colors);
            const nextStatus = advanceStatus(req.status);
            return (
              <Card
                key={req.request_id}
                style={{
                  marginBottom: SPACING.md,
                  borderLeftWidth: 4,
                  borderLeftColor: sevColor,
                }}
              >
                <View style={styles.rowBetween}>
                  <Badge label={req.severity} color={sevColor} />
                  <Badge label={req.status.replace('_', ' ')} color={colors.info} />
                </View>

                <Text style={[styles.reqTitle, { color: colors.text }]}>
                  {cat?.label || req.emergency_type} • {req.requester_name}
                </Text>
                <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 3 }}>
                  {req.description}
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 6 }}>
                  {req.address} • {formatTimeAgo(req.created_at)}
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }}>
                  Contact: {req.requester_phone}
                </Text>

                <View style={styles.actionRow}>
                  <TouchableOpacity
                    onPress={() => openDirections(req.latitude, req.longitude, req.address)}
                    style={[styles.smallBtn, { backgroundColor: colors.secondary }]}
                  >
                    <MaterialCommunityIcons name="navigation" size={16} color="#FFF" />
                    <Text style={styles.smallBtnText}>Navigate</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => callPhoneNumber(req.requester_phone)}
                    style={[styles.smallBtn, { backgroundColor: colors.success }]}
                  >
                    <MaterialCommunityIcons name="phone" size={16} color="#FFF" />
                    <Text style={styles.smallBtnText}>Call</Text>
                  </TouchableOpacity>
                </View>

                {req.status !== 'completed' ? (
                  <View style={styles.workflowRow}>
                    <View style={{ flex: 1 }}>
                      <AppButton
                        title={
                          req.status === 'submitted'
                            ? 'Accept Task'
                            : req.status === 'received'
                            ? 'Assign My Team'
                            : req.status === 'team_assigned'
                            ? 'Mark Approaching'
                            : 'Mark Completed'
                        }
                        icon="check-circle"
                        variant={nextStatus === 'completed' ? 'success' : 'primary'}
                        onPress={() =>
                          updateSosStatus(req.request_id, nextStatus, activeTeam?.team_id)
                        }
                      />
                    </View>
                    {req.status === 'submitted' ? (
                      <TouchableOpacity
                        onPress={() =>
                          Alert.alert('Reject Task', 'Return this SOS request to unassigned queue?', [
                            { text: 'Cancel', style: 'cancel' },
                            {
                              text: 'Reject',
                              style: 'destructive',
                              onPress: () => updateSosStatus(req.request_id, 'cancelled'),
                            },
                          ])
                        }
                        style={[styles.rejectBtn, { borderColor: colors.danger }]}
                      >
                        <Text style={{ color: colors.danger, fontWeight: '700' }}>Reject</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                ) : (
                  <Text style={{ color: colors.success, fontWeight: '800', marginTop: 10 }}>
                    Rescue Operation Completed
                  </Text>
                )}
              </Card>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxxl },
  teamName: { fontSize: 17, fontWeight: '800' },
  statusHeading: { fontSize: 12, fontWeight: '700', marginBottom: 6 },
  chipRow: { flexDirection: 'row', gap: 8 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reqTitle: { fontSize: 15, fontWeight: '800', marginTop: 8 },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: SPACING.md },
  smallBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  smallBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  workflowRow: { flexDirection: 'row', gap: 8, marginTop: 10, alignItems: 'center' },
  rejectBtn: {
    height: 48,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
