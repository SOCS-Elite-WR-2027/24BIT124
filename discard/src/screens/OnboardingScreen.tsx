import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppButton } from '../components/UI';
import { useApp } from '../context/AppContext';
import { RADIUS, SPACING } from '../theme';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const SLIDES = [
  {
    icon: 'bell-alert',
    color: '#E53935',
    title: 'Real-Time Disaster Alerts',
    desc: 'Receive critical flood, cyclone, earthquake, tsunami, landslide, and fire warnings with clear safety steps.',
  },
  {
    icon: 'map-marker-alert',
    color: '#1E88E5',
    title: 'One-Tap Emergency SOS',
    desc: 'Share your GPS coordinates, pick your emergency type, track rescue status, or call 112 / 108 directly.',
  },
  {
    icon: 'home-heart',
    color: '#2EAD65',
    title: 'Safe Shelters & Offline Guides',
    desc: 'Locate shelters, hospitals, and verified hazards on the map. Access all 8 safety guides even offline.',
  },
];

export function OnboardingScreen({ navigation }: Props) {
  const { colors, completeOnboarding, fontScale } = useApp();
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];

  const handleFinish = async () => {
    await completeOnboarding();
    navigation.replace('Login');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.topRow}>
        <Text style={[styles.brand, { color: colors.secondary }]}>DISCARD</Text>
        <TouchableOpacity onPress={handleFinish}>
          <Text style={[styles.skip, { color: colors.textMuted, fontSize: 15 * fontScale }]}>
            Skip
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.center}>
        <View style={[styles.iconCircle, { backgroundColor: `${slide.color}1C` }]}>
          <MaterialCommunityIcons
            name={slide.icon as keyof typeof MaterialCommunityIcons.glyphMap}
            size={84}
            color={slide.color}
          />
        </View>
        <Text style={[styles.title, { color: colors.text, fontSize: 26 * fontScale }]}>
          {slide.title}
        </Text>
        <Text style={[styles.desc, { color: colors.textSecondary, fontSize: 15 * fontScale }]}>
          {slide.desc}
        </Text>

        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  width: i === index ? 26 : 8,
                  backgroundColor: i === index ? colors.primary : colors.border,
                },
              ]}
            />
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        {index < SLIDES.length - 1 ? (
          <AppButton
            title="Next"
            icon="arrow-right"
            onPress={() => setIndex(index + 1)}
          />
        ) : (
          <AppButton
            title="Get Started"
            icon="shield-check"
            onPress={handleFinish}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: SPACING.xl },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.lg,
  },
  brand: { fontSize: 20, fontWeight: '900', letterSpacing: 1.5 },
  skip: { fontWeight: '600' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACING.md },
  iconCircle: {
    width: 170,
    height: 170,
    borderRadius: 85,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xxl,
  },
  title: { fontWeight: '800', textAlign: 'center', marginBottom: SPACING.md },
  desc: { textAlign: 'center', lineHeight: 23, maxWidth: 320 },
  dots: { flexDirection: 'row', gap: 8, marginTop: SPACING.xxl },
  dot: { height: 8, borderRadius: RADIUS.pill },
  footer: { paddingVertical: SPACING.xl },
});
