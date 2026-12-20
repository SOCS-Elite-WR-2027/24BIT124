import React from 'react';
import { SafeAreaView, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppButton, Badge, Card } from '../components/UI';
import { EMERGENCY_CATEGORIES, EMERGENCY_NUMBERS, SOS_STATUS_STEPS } from '../constants';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { RADIUS, SPACING } from '../theme';
import { callPhoneNumber, formatCoords, formatDateTime } from '../utils/format';

export function SosConfirmationScreen() {
  const params = useLocalSearchParams<{ requestId?: string }>();
  const router = useRouter();
  const requestId = Array.isArray(params.requestId) ? params.requestId[0] : params.requestId;
  const { colors, t, fontScale } = useApp();
  const { emergencyRequests } = useData();
  const request = emergencyRequests.find((r) => r.request_id === requestId);

  if (!request) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <Text style={{ color: colors.text, fontWeight: '700', marginBottom: 16 }}>
            SOS request not found.
          </Text>
          <AppButton title="Go Home" onPress={() => router.replace('/home')} />
        </View>
      </SafeAreaView>
    );
  }

  const catMeta = EMERGENCY_CATEGORIES.find((c) => c.value === request.emergency_type);
  const currentStepIdx = Math.max(
    0,
    SOS_STATUS_STEPS.findIndex((s) => s.value === request.status)
  );

  const handleShare = async () => {
    await Share.share({
      message: `EMERGENCY SOS (${catMeta?.label || request.emergency_type})\nLocation: ${request.address}\nGPS: ${formatCoords(
        request.latitude,
        request.longitude
      )}\nMap: https://maps.google.com/?q=${request.latitude},${request.longitude}\nDetails: ${request.description}`,
    }).catch(() => {});
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Honest Delivery Banner */}
        <View
          style={[
            styles.deliveryBanner,
            {
              backgroundColor: request.delivered_to_backend
                ? colors.successSoft
                : colors.dangerSoft,
              borderColor: request.delivered_to_backend ? colors.success : colors.danger,
            },
          ]}
        >
          <MaterialCommunityIcons
            name={request.delivered_to_backend ? 'check-decagram' : 'alert-octagon'}
            size={28}
            color={request.delivered_to_backend ? colors.success : colors.danger}
          />
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.deliveryTitle,
                {
                  color: request.delivered_to_backend ? colors.success : colors.danger,
                  fontSize: 15 * fontScale,
                },
              ]}
            >
              {request.delivered_to_backend
                ? 'Confirmed by Backend'
                : 'NOT SENT TO AUTHORITIES (DEMO ONLY)'}
            </Text>
            <Text style={[styles.deliveryBody, { color: colors.text, fontSize: 13 * fontScale }]}>
              {request.delivered_to_backend
                ? t.sos.deliveredConfirmed
                : t.sos.notDeliveredWarning}
            </Text>
          </View>
        </View>

        {/* Direct Call CTA */}
        <AppButton
          title={`CALL ${EMERGENCY_NUMBERS[0].number} EMERGENCY NOW`}
          icon="phone-alert"
          onPress={() => callPhoneNumber(EMERGENCY_NUMBERS[0].number)}
          style={{ marginBottom: SPACING.md, minHeight: 54 }}
        />

        {/* Request Details */}
        <Card style={{ marginBottom: SPACING.md }}>
          <View style={styles.rowBetween}>
            <Text style={[styles.heading, { color: colors.text }]}>Request Details</Text>
            <Badge label={request.severity} color={colors.danger} />
          </View>
          <Text style={[styles.metaRow, { color: colors.textSecondary }]}>
            ID: <Text style={{ fontWeight: '700', color: colors.text }}>{request.request_id}</Text>
          </Text>
          <Text style={[styles.metaRow, { color: colors.textSecondary }]}>
            Type: <Text style={{ fontWeight: '700', color: colors.text }}>{catMeta?.label}</Text>
          </Text>
          <Text style={[styles.metaRow, { color: colors.textSecondary }]}>
            Location: <Text style={{ fontWeight: '700', color: colors.text }}>{request.address}</Text>
          </Text>
          <Text style={[styles.metaRow, { color: colors.textSecondary }]}>
            GPS: <Text style={{ fontWeight: '700', color: colors.text }}>{formatCoords(request.latitude, request.longitude)}</Text>
          </Text>
          <Text style={[styles.metaRow, { color: colors.textSecondary }]}>
            Submitted: <Text style={{ fontWeight: '700', color: colors.text }}>{formatDateTime(request.created_at)}</Text>
          </Text>
          {request.assigned_team_name ? (
            <Text style={[styles.metaRow, { color: colors.success, fontWeight: '700' }]}>
              Assigned Team: {request.assigned_team_name}
            </Text>
          ) : null}
        </Card>

        {/* Status Tracker */}
        <Card style={{ marginBottom: SPACING.lg }}>
          <Text style={[styles.heading, { color: colors.text, marginBottom: SPACING.md }]}>
            {t.sos.statusTracker}
          </Text>
          {SOS_STATUS_STEPS.map((step, idx) => {
            const done = idx <= currentStepIdx;
            const current = idx === currentStepIdx;
            return (
              <View key={step.value} style={styles.stepRow}>
                <View style={styles.stepTimeline}>
                  <View
                    style={[
                      styles.stepDot,
                      {
                        backgroundColor: done ? colors.success : colors.surfaceAlt,
                        borderColor: current ? colors.primary : done ? colors.success : colors.border,
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={step.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                      size={14}
                      color={done ? '#FFFFFF' : colors.textMuted}
                    />
                  </View>
                  {idx < SOS_STATUS_STEPS.length - 1 ? (
                    <View
                      style={[
                        styles.stepLine,
                        { backgroundColor: idx < currentStepIdx ? colors.success : colors.border },
                      ]}
                    />
                  ) : null}
                </View>
                <View style={{ flex: 1, paddingBottom: 16 }}>
                  <Text
                    style={[
                      styles.stepLabel,
                      {
                        color: done ? colors.text : colors.textMuted,
                        fontWeight: current ? '800' : '600',
                      },
                    ]}
                  >
                    {step.label}
                  </Text>
                  {current ? (
                    <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '700' }}>
                      Current Status
                    </Text>
                  ) : null}
                </View>
              </View>
            );
          })}
        </Card>

        <View style={{ gap: 10 }}>
          <AppButton
            title={t.sos.shareLocation}
            icon="share-variant"
            variant="secondary"
            onPress={handleShare}
          />
          <AppButton
            title="Return to Home Dashboard"
            variant="outline"
            onPress={() => router.replace('/home')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxxl },
  deliveryBanner: {
    flexDirection: 'row',
    gap: 12,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    marginBottom: SPACING.md,
  },
  deliveryTitle: { fontWeight: '900', marginBottom: 4 },
  deliveryBody: { lineHeight: 19 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  heading: { fontSize: 16, fontWeight: '800' },
  metaRow: { fontSize: 13, marginTop: 6, lineHeight: 18 },
  stepRow: { flexDirection: 'row', gap: 12 },
  stepTimeline: { alignItems: 'center', width: 28 },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLine: { width: 2, flex: 1, minHeight: 20 },
  stepLabel: { fontSize: 14, marginTop: 4 },
});
