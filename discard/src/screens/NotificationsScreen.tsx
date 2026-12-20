import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Badge, Card, EmptyState } from '../components/UI';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { getSeverityColor, SPACING } from '../theme';
import { RootStackParamList } from '../types';
import { formatTimeAgo } from '../utils/format';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;

export function NotificationsScreen({ navigation }: Props) {
  const { colors, t } = useApp();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useData();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.topRow}>
          <Text style={[styles.count, { color: colors.textMuted }]}>
            {notifications.filter((n) => !n.read).length} unread
          </Text>
          <TouchableOpacity onPress={markAllNotificationsRead}>
            <Text style={{ color: colors.primary, fontWeight: '700' }}>Mark all read</Text>
          </TouchableOpacity>
        </View>

        {notifications.length === 0 ? (
          <EmptyState icon="bell-sleep-outline" title={t.common.noData} />
        ) : (
          notifications.map((n) => {
            const sevColor = getSeverityColor(n.priority, colors);
            return (
              <TouchableOpacity
                key={n.id}
                activeOpacity={0.8}
                onPress={async () => {
                  await markNotificationRead(n.id);
                  if (n.category === 'alert' && n.related_id) {
                    navigation.navigate('AlertDetails', { alertId: n.related_id });
                  } else if (n.category === 'sos' && n.related_id) {
                    navigation.navigate('SosConfirmation', { requestId: n.related_id });
                  }
                }}
              >
                <Card
                  style={{
                    marginBottom: SPACING.sm,
                    borderLeftWidth: 4,
                    borderLeftColor: n.read ? colors.border : sevColor,
                    opacity: n.read ? 0.8 : 1,
                  }}
                >
                  <View style={styles.rowBetween}>
                    <View style={styles.titleRow}>
                      {!n.read ? (
                        <View style={[styles.dot, { backgroundColor: sevColor }]} />
                      ) : null}
                      <MaterialCommunityIcons
                        name={
                          n.category === 'sos'
                            ? 'alert-decagram'
                            : n.category === 'alert'
                            ? 'bell-alert'
                            : n.category === 'report'
                            ? 'file-check'
                            : 'information'
                        }
                        size={16}
                        color={sevColor}
                      />
                      <Badge label={n.priority} color={sevColor} />
                    </View>
                    <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                      {formatTimeAgo(n.created_at)}
                    </Text>
                  </View>
                  <Text style={[styles.title, { color: colors.text }]}>{n.title}</Text>
                  <Text style={[styles.body, { color: colors.textSecondary }]}>{n.body}</Text>
                </Card>
              </TouchableOpacity>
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
  topRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.md },
  count: { fontSize: 13, fontWeight: '600' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  title: { fontWeight: '800', fontSize: 14, marginTop: 6 },
  body: { fontSize: 13, marginTop: 3, lineHeight: 18 },
});
