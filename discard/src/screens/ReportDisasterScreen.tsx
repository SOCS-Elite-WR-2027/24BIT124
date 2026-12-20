import React, { useState } from 'react';
import {
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppButton, Badge, Card, Chip, DemoBanner, InputField, SectionHeader } from '../components/UI';
import { DISASTER_CATEGORIES } from '../constants';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { capturePhotoWithCamera, pickMediaFromLibrary } from '../services/media';
import { getSeverityColor, RADIUS, SPACING } from '../theme';
import { DisasterCategory, DisasterMediaItem, SeverityLevel } from '../types';
import { formatCoords, formatDateTime, formatTimeAgo } from '../utils/format';

export function ReportDisasterScreen() {
  const { user, colors, t, fontScale } = useApp();
  const { userCoords, userAddress, refreshLocation, submitDisasterReport, disasterReports } =
    useData();

  const [category, setCategory] = useState<DisasterCategory>('flood');
  const [severity, setSeverity] = useState<SeverityLevel>('high');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState(userAddress);
  const [media, setMedia] = useState<DisasterMediaItem[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const handleCamera = async () => {
    try {
      const item = await capturePhotoWithCamera();
      if (item) setMedia((prev) => [...prev, item].slice(0, 4));
    } catch (err) {
      Alert.alert('Camera Error', err instanceof Error ? err.message : 'Unable to open camera.');
    }
  };

  const handleGallery = async () => {
    try {
      const items = await pickMediaFromLibrary();
      if (items.length) setMedia((prev) => [...prev, ...items].slice(0, 4));
    } catch (err) {
      Alert.alert('Media Error', err instanceof Error ? err.message : 'Unable to pick media.');
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      Alert.alert('Sign In Required', 'Please sign in to submit a disaster report.');
      return;
    }
    if (description.trim().length < 10) {
      Alert.alert('More Details Needed', 'Please provide at least 10 characters describing the disaster.');
      return;
    }

    setSubmitting(true);
    try {
      const report = await submitDisasterReport({
        user,
        disaster_type: category,
        description: description.trim(),
        mediaItems: media,
        latitude: userCoords.latitude,
        longitude: userCoords.longitude,
        address: address.trim() || userAddress,
        severity,
      });
      setDescription('');
      setMedia([]);
      Alert.alert(
        t.report.submittedTitle,
        `Report ID: ${report.report_code}\nStatus: Pending Admin Verification\n\nOnce verified by administrators, it will appear as a verified hazard marker on the Disaster Map.`
      );
    } catch (err) {
      Alert.alert('Submission Failed', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: colors.text, fontSize: 22 * fontScale }]}>
          {t.report.title}
        </Text>
        <Text style={[styles.sub, { color: colors.textMuted, fontSize: 13 * fontScale }]}>
          {t.report.subtitle}
        </Text>

        <DemoBanner />

        <Card>
          <Text style={[styles.fieldLabel, { color: colors.text }]}>{t.report.category}</Text>
          <View style={styles.chipWrap}>
            {DISASTER_CATEGORIES.map((c) => (
              <Chip
                key={c.value}
                label={c.label}
                icon={c.icon}
                color={c.color}
                selected={category === c.value}
                onPress={() => setCategory(c.value)}
              />
            ))}
          </View>

          <Text style={[styles.fieldLabel, { color: colors.text }]}>{t.report.severity}</Text>
          <View style={styles.chipWrap}>
            {(['low', 'medium', 'high', 'critical'] as SeverityLevel[]).map((sev) => (
              <Chip
                key={sev}
                label={sev.toUpperCase()}
                color={getSeverityColor(sev, colors)}
                selected={severity === sev}
                onPress={() => setSeverity(sev)}
              />
            ))}
          </View>

          <InputField
            label={`${t.report.description} *`}
            placeholder="Describe what happened, affected roads, water depth, or people needing help..."
            multiline
            numberOfLines={4}
            value={description}
            onChangeText={setDescription}
          />

          <Text style={[styles.fieldLabel, { color: colors.text }]}>{t.report.media}</Text>
          <View style={styles.mediaBtnRow}>
            <TouchableOpacity
              onPress={handleCamera}
              style={[styles.mediaBtn, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
            >
              <MaterialCommunityIcons name="camera" size={20} color={colors.primary} />
              <Text style={{ color: colors.text, fontWeight: '700' }}>{t.report.takePhoto}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleGallery}
              style={[styles.mediaBtn, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
            >
              <MaterialCommunityIcons name="image-multiple" size={20} color={colors.info} />
              <Text style={{ color: colors.text, fontWeight: '700' }}>{t.report.pickMedia}</Text>
            </TouchableOpacity>
          </View>

          {media.length > 0 ? (
            <ScrollView horizontal style={{ marginBottom: SPACING.md }} showsHorizontalScrollIndicator={false}>
              {media.map((item, idx) => (
                <View key={`${item.uri}-${idx}`} style={styles.previewWrap}>
                  <Image source={{ uri: item.uri }} style={styles.previewImg} />
                  {item.type === 'video' ? (
                    <View style={styles.videoTag}>
                      <MaterialCommunityIcons name="video" size={12} color="#FFF" />
                    </View>
                  ) : null}
                  <TouchableOpacity
                    onPress={() => setMedia((prev) => prev.filter((_, i) => i !== idx))}
                    style={styles.removeMedia}
                  >
                    <MaterialCommunityIcons name="close" size={14} color="#FFF" />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          ) : null}

          <View style={styles.rowBetween}>
            <Text style={[styles.fieldLabel, { color: colors.text, marginBottom: 4 }]}>
              {t.report.location}
            </Text>
            <TouchableOpacity
              onPress={async () => {
                const res = await refreshLocation();
                setAddress(res.address);
              }}
            >
              <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 12 }}>
                Capture GPS
              </Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.gpsMeta, { color: colors.textMuted }]}>
            {formatCoords(userCoords.latitude, userCoords.longitude)} • {formatDateTime(new Date().toISOString())}
          </Text>
          <InputField
            placeholder="Street / Landmark / Area"
            value={address}
            onChangeText={setAddress}
            icon="map-marker"
          />

          <AppButton
            title={t.report.submitReport}
            icon="send"
            loading={submitting}
            onPress={handleSubmit}
          />
        </Card>

        <SectionHeader title={`${t.report.myReports} (${disasterReports.length})`} icon="history" />
        {disasterReports.map((rep) => {
          const cat = DISASTER_CATEGORIES.find((c) => c.value === rep.disaster_type);
          const statusColor =
            rep.verification_status === 'verified'
              ? colors.success
              : rep.verification_status === 'rejected'
              ? colors.danger
              : colors.warning;
          return (
            <Card key={rep.report_id} style={{ marginBottom: SPACING.sm }}>
              <View style={styles.rowBetween}>
                <Text style={[styles.repCode, { color: colors.text }]}>{rep.report_code}</Text>
                <Badge
                  label={
                    rep.verification_status === 'verified'
                      ? t.common.verified
                      : rep.verification_status === 'rejected'
                      ? t.common.rejected
                      : t.common.pending
                  }
                  color={statusColor}
                />
              </View>
              <Text style={{ color: colors.text, fontWeight: '700', marginTop: 4 }}>
                {cat?.label} • {rep.severity.toUpperCase()}
              </Text>
              <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 2 }}>
                {rep.description}
              </Text>
              <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 6 }}>
                {rep.address} • {formatTimeAgo(rep.created_at)}
              </Text>
            </Card>
          );
        })}

        <View style={{ height: 96 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg },
  title: { fontWeight: '800', marginBottom: 4 },
  sub: { marginBottom: SPACING.md, lineHeight: 18 },
  fieldLabel: { fontSize: 14, fontWeight: '700', marginBottom: 8 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: SPACING.md },
  mediaBtnRow: { flexDirection: 'row', gap: 10, marginBottom: SPACING.md },
  mediaBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  previewWrap: { marginRight: 10, position: 'relative' },
  previewImg: { width: 76, height: 76, borderRadius: RADIUS.md },
  videoTag: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: 'rgba(0,0,0,0.65)',
    borderRadius: 6,
    padding: 2,
  },
  removeMedia: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#E53935',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  gpsMeta: { fontSize: 12, marginBottom: 6 },
  repCode: { fontSize: 13, fontWeight: '800' },
});
