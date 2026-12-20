import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from '@/context/AppContext';
import { DataProvider } from '@/context/DataContext';

function RootNavigator() {
  const { user, colors, isDark } = useApp();

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="otp-verification" />

        <Stack.Protected guard={!!user} redirectTo="login">
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="sos" />
          <Stack.Screen name="sos-confirmation" />
          <Stack.Screen name="alert-details" />
          <Stack.Screen name="shelter-finder" />
          <Stack.Screen name="safety-guidelines" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="admin-dashboard" />
          <Stack.Screen name="rescue-dashboard" />
          <Stack.Screen name="volunteer-dashboard" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <DataProvider>
        <RootNavigator />
      </DataProvider>
    </AppProvider>
  );
}
