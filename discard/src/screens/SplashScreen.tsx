import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export function SplashScreen({ navigation }: Props) {
  const { ready, onboarded, user, colors } = useApp();

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      if (!onboarded) {
        navigation.replace('Onboarding');
      } else if (!user) {
        navigation.replace('Login');
      } else {
        navigation.replace('MainTabs');
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [ready, onboarded, user, navigation]);

  return (
    <View style={[styles.container, { backgroundColor: colors.secondary }]}>
      <View style={[styles.logoRing, { backgroundColor: colors.primary }]}>
        <MaterialCommunityIcons name="shield-alert" size={56} color="#FFFFFF" />
      </View>
      <Text style={styles.title}>DISCARD</Text>
      <Text style={styles.subtitle}>Smart Disaster Management & Emergency Response</Text>
      <ActivityIndicator color="#FFFFFF" size="small" style={{ marginTop: 32 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  logoRing: {
    width: 108,
    height: 108,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: 3,
  },
  subtitle: {
    color: '#CBD5E1',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
    maxWidth: 260,
  },
});
