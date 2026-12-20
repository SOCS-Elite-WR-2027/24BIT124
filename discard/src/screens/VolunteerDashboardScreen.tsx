import React, { useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton, Badge, Card, Chip, DemoBanner, SectionHeader } from '../components/UI';
import { VOLUNTEER_SKILLS } from '../constants';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { getSeverityColor, SPACING } from '../theme';
import { AvailabilityStatus, VolunteerSkill } from '../types';

export function VolunteerDashboardScreen() {
  const { user, colors } = useApp();
  const { volunteers, volunteerTasks, registerOrUpdateVolunteer, updateVolunteerTaskStatus } =
    useData();

  const existing = volunteers.find((v) => v.user_id === user?.user_id);
  const [skills, setSkills] = useState<VolunteerSkill[]>(
    existing?.skills || ['first_aid', 'food_distribution']
  );
  const [availability, setAvailability] = useState<AvailabilityStatus>(
    existing?.availability || 'available'
  );

  const toggleSkill = (skill: VolunteerSkill) => {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    if (skills.length === 0) {
      Alert.alert('Select Skills', 'Please select at least one volunteer skill.');
      return;
    }
    await registerOrUpdateVolunteer({ user, skills, availability });
    Alert.alert('Volunteer Profile Saved', 'Your availability and skills have been updated.');
  };

  const openTasks = volunteerTasks.filter((t) => t.status === 'open');
  const myTasks = volunteerTasks.filter((t) => t.status !== 'open');

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <DemoBanner />

        <Card style={{ marginBottom: SPACING.md }}>
          <View style={styles.rowBetween}>
            <Text style={[styles.heading, { color: colors.text }]}>Volunteer Profile</Text>
            <Badge
              label={`${existing?.tasks_completed ?? 0} Completed`}
              color={colors.success}
            />
          </View>

          <Text style={[styles.label, { color: colors.textSecondary }]}>Availability Status</Text>
          <View style={styles.chipWrap}>
            {(['available', 'busy', 'offline'] as AvailabilityStatus[]).map((st) => (
              <Chip
                key={st}
                label={st.toUpperCase()}
                selected={availability === st}
                color={st === 'available' ? colors.success : st === 'busy' ? colors.warning : colors.textMuted}
                onPress={() => setAvailability(st)}
              />
            ))}
          </View>

          <Text style={[styles.label, { color: colors.textSecondary }]}>Skills & Expertise</Text>
          <View style={styles.chipWrap}>
            {VOLUNTEER_SKILLS.map((sk) => (
              <Chip
                key={sk.value}
                label={sk.label}
                icon={sk.icon}
                selected={skills.includes(sk.value)}
                color={colors.info}
                onPress={() => toggleSkill(sk.value)}
              />
            ))}
          </View>

          <AppButton
            title={existing ? 'Update Volunteer Profile' : 'Register as Volunteer'}
            icon="hand-heart"
            variant="success"
            onPress={handleSaveProfile}
          />
        </Card>

        <SectionHeader title={`Nearby Opportunities (${openTasks.length})`} icon="bullhorn-outline" />
        {openTasks.map((task) => {
          const skillMeta = VOLUNTEER_SKILLS.find((s) => s.value === task.required_skill);
          return (
            <Card key={task.task_id} style={{ marginBottom: SPACING.sm }}>
              <View style={styles.rowBetween}>
                <Badge label={task.urgency} color={getSeverityColor(task.urgency, colors)} />
                <Badge label={skillMeta?.label || task.required_skill} color={colors.info} />
              </View>
              <Text style={[styles.taskTitle, { color: colors.text }]}>{task.title}</Text>
              <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 2 }}>
                {task.description}
              </Text>
              <Text style={{ color: colors.textMuted, fontSize: 12, marginVertical: 6 }}>
                Area: {task.area}
              </Text>
              <AppButton
                title="Accept Assignment"
                icon="check"
                onPress={() => updateVolunteerTaskStatus(task.task_id, 'accepted', user?.user_id)}
              />
            </Card>
          );
        })}

        <SectionHeader title={`My Activity & History (${myTasks.length})`} icon="history" />
        {myTasks.map((task) => (
          <Card key={task.task_id} style={{ marginBottom: SPACING.sm }}>
            <View style={styles.rowBetween}>
              <Text style={[styles.taskTitle, { color: colors.text, flex: 1 }]}>{task.title}</Text>
              <Badge
                label={task.status}
                color={task.status === 'completed' ? colors.success : colors.warning}
              />
            </View>
            <Text style={{ color: colors.textMuted, fontSize: 12, marginVertical: 4 }}>
              {task.area}
            </Text>
            {task.status === 'accepted' ? (
              <AppButton
                title="Mark Task Completed"
                icon="check-decagram"
                variant="success"
                onPress={() => updateVolunteerTaskStatus(task.task_id, 'completed', user?.user_id)}
              />
            ) : null}
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxxl },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  heading: { fontSize: 16, fontWeight: '800' },
  label: { fontSize: 13, fontWeight: '700', marginTop: SPACING.md, marginBottom: 8 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: SPACING.md },
  taskTitle: { fontSize: 14, fontWeight: '800', marginTop: 6 },
});
