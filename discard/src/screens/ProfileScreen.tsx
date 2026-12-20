import React, { useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppButton, Badge, Card, InputField, SectionHeader } from '../components/UI';
import { ROLE_COLORS, ROLE_LABELS } from '../constants';
import { useApp } from '../context/AppContext';
import { RADIUS, SPACING } from '../theme';
import { MainTabParamList, RootStackParamList } from '../types';
import { callPhoneNumber } from '../utils/format';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Profile'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function ProfileScreen({ navigation }: Props) {
  const {
    user,
    colors,
    t,
    addEmergencyContact,
    removeEmergencyContact,
    logout,
    fontScale,
  } = useApp();

  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [phone, setPhone] = useState('');

  const handleAddContact = async () => {
    if (!name.trim() || !phone.trim()) {
      Alert.alert('Required Fields', 'Please enter contact name and phone number.');
      return;
    }
    await addEmergencyContact({
      name: name.trim(),
      relation: relation.trim() || 'Emergency Contact',
      phone: phone.trim(),
    });
    setName('');
    setRelation('');
    setPhone('');
    setShowAdd(false);
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to sign out of DISCARD?', [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        },
      },
    ]);
  };

  if (!user) return null;

  const menuLinks = [
    ...(user.role === 'admin'
      ? [{ label: t.roles.adminDashboard, icon: 'shield-crown', color: colors.danger, screen: 'AdminDashboard' as const }]
      : []),
    ...(user.role === 'rescue_team' || user.role === 'admin'
      ? [{ label: t.roles.rescueDashboard, icon: 'ambulance', color: colors.warning, screen: 'RescueDashboard' as const }]
      : []),
    { label: t.roles.volunteerDashboard, icon: 'hand-heart', color: colors.success, screen: 'VolunteerDashboard' as const },
    { label: 'Emergency Shelter Finder', icon: 'home-heart', color: colors.success, screen: 'ShelterFinder' as const },
    { label: 'Offline Safety Guidelines', icon: 'book-open-variant', color: colors.info, screen: 'SafetyGuidelines' as const },
    { label: 'Notifications', icon: 'bell-outline', color: '#5E35B1', screen: 'Notifications' as const },
    { label: 'Settings (Language / Theme)', icon: 'cog-outline', color: colors.textSecondary, screen: 'Settings' as const },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={{ alignItems: 'center', marginBottom: SPACING.md }}>
          <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
            <Text style={styles.avatarText}>
              {user.full_name
                .split(' ')
                .slice(0, 2)
                .map((p) => p[0])
                .join('')
                .toUpperCase()}
            </Text>
          </View>
          <Text style={[styles.name, { color: colors.text, fontSize: 20 * fontScale }]}>
            {user.full_name}
          </Text>
          <Text style={[styles.sub, { color: colors.textMuted }]}>
            {user.email || user.phone || 'Registered User'}
          </Text>
          <View style={{ marginTop: 8 }}>
            <Badge label={ROLE_LABELS[user.role]} color={ROLE_COLORS[user.role]} />
          </View>
        </Card>

        {/* Personal Emergency Contacts */}
        <SectionHeader
          title="Personal Emergency Contacts"
          icon="account-heart"
          actionLabel={showAdd ? t.common.close : '+ Add'}
          onAction={() => setShowAdd((v) => !v)}
        />
        {showAdd ? (
          <Card style={{ marginBottom: SPACING.sm }}>
            <InputField label="Name" value={name} onChangeText={setName} placeholder="Full name" />
            <InputField label="Relation" value={relation} onChangeText={setRelation} placeholder="Father, Spouse, Friend..." />
            <InputField label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+91 98400..." />
            <AppButton title="Save Contact" icon="check" onPress={handleAddContact} />
          </Card>
        ) : null}

        {user.emergency_contacts.length === 0 ? (
          <Card style={{ marginBottom: SPACING.sm }}>
            <Text style={{ color: colors.textMuted, fontSize: 13 }}>
              No personal emergency contacts saved yet. Add trusted family members for quick access.
            </Text>
          </Card>
        ) : (
          user.emergency_contacts.map((c) => (
            <Card key={c.id} style={[styles.contactCard, { marginBottom: SPACING.sm }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.contactName, { color: colors.text }]}>{c.name}</Text>
                <Text style={[styles.contactSub, { color: colors.textMuted }]}>
                  {c.relation} • {c.phone}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => callPhoneNumber(c.phone)}
                style={[styles.circleBtn, { backgroundColor: colors.successSoft }]}
              >
                <MaterialCommunityIcons name="phone" size={18} color={colors.success} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => removeEmergencyContact(c.id)}
                style={[styles.circleBtn, { backgroundColor: colors.dangerSoft }]}
              >
                <MaterialCommunityIcons name="trash-can-outline" size={18} color={colors.danger} />
              </TouchableOpacity>
            </Card>
          ))
        )}

        {/* Dashboards & Quick Menu */}
        <SectionHeader title="Dashboards & Tools" icon="view-grid-outline" />
        <Card style={{ padding: 0, overflow: 'hidden', marginBottom: SPACING.lg }}>
          {menuLinks.map((item, idx) => (
            <TouchableOpacity
              key={item.label}
              onPress={() => navigation.navigate(item.screen)}
              style={[
                styles.menuRow,
                idx < menuLinks.length - 1
                  ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }
                  : null,
              ]}
            >
              <View style={[styles.menuIcon, { backgroundColor: `${item.color}1C` }]}>
                <MaterialCommunityIcons
                  name={item.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                  size={20}
                  color={item.color}
                />
              </View>
              <Text style={[styles.menuLabel, { color: colors.text, fontSize: 14 * fontScale }]}>
                {item.label}
              </Text>
              <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </Card>

        <AppButton
          title="Log Out"
          icon="logout"
          variant="outline"
          onPress={handleLogout}
        />

        <Text style={[styles.privacyNote, { color: colors.textMuted }]}>
          Privacy Notice: DISCARD requests GPS permission only when locating shelters or sending an SOS. Emergency contacts are never displayed publicly.
        </Text>
        <View style={{ height: 96 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  avatarText: { color: '#FFFFFF', fontSize: 24, fontWeight: '900' },
  name: { fontWeight: '800' },
  sub: { fontSize: 13, marginTop: 2 },
  contactCard: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  contactName: { fontWeight: '700', fontSize: 14 },
  contactSub: { fontSize: 12, marginTop: 2 },
  circleBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  menuRow: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: 12 },
  menuIcon: { width: 36, height: 36, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, fontWeight: '700' },
  privacyNote: { fontSize: 11, textAlign: 'center', marginTop: SPACING.lg, lineHeight: 16 },
});
