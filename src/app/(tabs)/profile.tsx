import { useEffect, useState } from 'react';
import { Alert, Image, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';

import { ThemedText } from '@/components/themed-text';
import { BirthdayPicker } from '@/components/auth/auth-form';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { router } from 'expo-router';
import { supabase } from '@/services/supabase';

export default function ProfileScreen() {
  const { session, signOut } = useAuth();
  const metadata = session?.user.user_metadata as { full_name?: string; birthday?: string; age?: number; course?: string; year_level?: string; student_id?: string; avatar_url?: string } | undefined;
  const [photoUri, setPhotoUri] = useState<string | null>(metadata?.avatar_url ?? null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(metadata?.full_name ?? '');
  const [age, setAge] = useState(metadata?.age ? String(metadata.age) : '');
  const [birthday, setBirthday] = useState(metadata?.birthday ?? '');
  const [course, setCourse] = useState(metadata?.course ?? '');
  const [yearLevel, setYearLevel] = useState(metadata?.year_level ?? '');
  const [studentId, setStudentId] = useState(metadata?.student_id ?? '');

  const photoKey = session ? `tutorhub.profile-photo.${session.user.id}` : null;

  useEffect(() => {
    if (!photoKey) return;
    void AsyncStorage.getItem(photoKey).then((savedPhoto) => {
      if (savedPhoto) setPhotoUri(savedPhoto);
    });
  }, [photoKey]);

  async function savePhoto(uri: string) {
    setPhotoUri(uri);
    if (photoKey) void AsyncStorage.setItem(photoKey, uri);
    if (!session) return;
    try {
      const file = await fetch(uri).then((response) => response.blob());
      const path = `${session.user.id}/${Date.now()}.jpg`;
      const { error: uploadError } = await supabase.storage.from('profile-photos').upload(path, file, { contentType: 'image/jpeg', upsert: false });
      if (uploadError) return;
      const { data } = supabase.storage.from('profile-photos').getPublicUrl(path);
      await supabase.auth.updateUser({ data: { ...metadata, avatar_url: data.publicUrl } });
      setPhotoUri(data.publicUrl);
      if (photoKey) await AsyncStorage.setItem(photoKey, data.publicUrl);
    } catch {
      // The local copy remains available if Storage is offline or not configured yet.
    }
  }

  async function choosePhoto() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow photo access to choose a profile picture.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
    });
    if (!result.canceled) void savePhoto(result.assets[0].uri);
  }

  async function takePhoto() {
    if (Platform.OS === 'web') {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
      });
      if (!result.canceled) void savePhoto(result.assets[0].uri);
      return;
    }
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission needed', 'Allow camera access to take a profile picture.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
      });
      if (!result.canceled) savePhoto(result.assets[0].uri);
    } catch {
      Alert.alert('Camera unavailable', 'We could not open the camera. Try Choose photo instead.');
    }
  }

  async function saveProfile() {
    const numericAge = Number(age);
    if (!name.trim() || !Number.isInteger(numericAge) || numericAge < 15 || numericAge > 100 || !course || !yearLevel || !/^\d{10}$/.test(studentId.trim())) {
      Alert.alert('Check your details', 'Complete your details and enter a valid 10-digit Student ID.');
      return;
    }
    const { error } = await supabase.auth.updateUser({ data: { ...metadata, full_name: name.trim(), birthday, age: numericAge, course: course.trim(), year_level: yearLevel.trim(), student_id: studentId.trim().toUpperCase() } });
    if (error) {
      Alert.alert('Could not save profile', error.message);
      return;
    }
    setEditing(false);
    Alert.alert('Profile updated', 'Your student information has been saved.');
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}><ThemedText style={styles.kicker}>YOUR ACCOUNT</ThemedText><ThemedText type="title" style={styles.title}>Profile</ThemedText><ThemedText themeColor="textSecondary">Your TutorHub student account.</ThemedText></View>
      <View style={styles.identityCard}><View style={styles.avatar}>{photoUri ? <Image source={{ uri: photoUri }} style={styles.avatarImage} /> : <ThemedText style={styles.avatarText}>{(metadata?.full_name ?? 'R').charAt(0).toUpperCase()}</ThemedText>}</View><View style={styles.identityText}><ThemedText type="smallBold">{metadata?.full_name ?? session?.user.email ?? 'Raphoncel Eduria'}</ThemedText><ThemedText type="small" themeColor="textSecondary">USTP Villanueva Campus</ThemedText></View>{session && <Pressable onPress={() => setEditing((current) => !current)} style={styles.editButton}><ThemedText style={styles.editText}>{editing ? 'Close' : 'Edit'}</ThemedText></Pressable>}</View>
      {editing && <ProfileEditor name={name} setName={setName} birthday={birthday} setBirthday={setBirthday} age={age} setAge={setAge} course={course} setCourse={setCourse} yearLevel={yearLevel} setYearLevel={setYearLevel} studentId={studentId} setStudentId={setStudentId} onSave={() => void saveProfile()} />}
      <View style={styles.card}>
        <View style={styles.cardHeader}><ThemedText type="smallBold">Student information</ThemedText><View style={styles.accountBadge}><ThemedText style={styles.accountBadgeText}>{session ? 'Signed in' : 'Guest'}</ThemedText></View></View>
        <View style={styles.row}><ThemedText themeColor="textSecondary">Age</ThemedText><ThemedText type="smallBold">{metadata?.age ? `${metadata.age} years old` : '—'}</ThemedText></View>
        <View style={styles.row}><ThemedText themeColor="textSecondary">Student ID</ThemedText><ThemedText type="smallBold">{metadata?.student_id ?? '—'}</ThemedText></View>
        <View style={styles.row}><ThemedText themeColor="textSecondary">Program</ThemedText><ThemedText type="smallBold" style={styles.value}>{metadata?.course ?? '—'}</ThemedText></View>
        <View style={styles.row}><ThemedText themeColor="textSecondary">Year level</ThemedText><ThemedText type="smallBold">{metadata?.year_level ?? '—'}</ThemedText></View>
      </View>
      <View style={styles.photoActions}>
        <Pressable style={styles.secondaryButton} onPress={() => void choosePhoto()}>
          <ThemedText style={styles.secondaryText}>Choose photo</ThemedText>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={() => void takePhoto()}>
          <ThemedText style={styles.secondaryText}>Take photo</ThemedText>
        </Pressable>
      </View>
      {session ? <Pressable style={styles.logoutButton} onPress={() => void signOut().catch((error) => Alert.alert('Log out failed', error.message))}><ThemedText style={styles.logoutText}>Log out</ThemedText></Pressable> : <Pressable style={styles.logoutButton} onPress={() => router.push('/auth/login')}><ThemedText style={styles.logoutText}>Sign in</ThemedText></Pressable>}
    </ScrollView>
  );
}

function ProfileEditor({ name, setName, birthday, setBirthday, age, setAge, course, setCourse, yearLevel, setYearLevel, studentId, setStudentId, onSave }: { name: string; setName: (value: string) => void; birthday: string; setBirthday: (value: string) => void; age: string; setAge: (value: string) => void; course: string; setCourse: (value: string) => void; yearLevel: string; setYearLevel: (value: string) => void; studentId: string; setStudentId: (value: string) => void; onSave: () => void }) {
  const [calendarOpen, setCalendarOpen] = useState(false);
      return <View style={styles.editCard}><ThemedText type="smallBold">Edit student information</ThemedText><TextInput value={name} onChangeText={setName} placeholder="Full name" placeholderTextColor="#90717F" style={styles.input} /><TextInput value={studentId} onChangeText={setStudentId} keyboardType="number-pad" maxLength={10} placeholder="e.g. 2022307358" placeholderTextColor="#90717F" style={styles.input} /><View style={styles.birthdayRow}><Pressable onPress={() => setCalendarOpen(true)} style={[styles.input, styles.birthdayInput]}><ThemedText style={birthday ? styles.inputValue : styles.placeholder}>{birthday || 'Select birthday'}</ThemedText><ThemedText style={styles.calendarIcon}>▣</ThemedText></Pressable><View style={[styles.input, styles.readOnly, styles.ageEdit]}><ThemedText style={styles.inputValue}>{age || 'Auto'}</ThemedText></View></View><BirthdayPicker visible={calendarOpen} onClose={() => setCalendarOpen(false)} onSelect={(value) => { setBirthday(value); setAge(String(calculateAge(value))); setCalendarOpen(false); }} /><ThemedText style={styles.editLabel}>PROGRAM</ThemedText><View style={styles.choiceRow}>{programOptions.map((item) => <Pressable key={item} onPress={() => setCourse(item)} style={[styles.choice, course === item && styles.choiceSelected]}><ThemedText style={[styles.choiceText, course === item && styles.choiceTextSelected]}>{item}</ThemedText></Pressable>)}</View><ThemedText style={styles.editLabel}>YEAR LEVEL</ThemedText><View style={styles.choiceRow}>{yearOptions.map((item) => <Pressable key={item} onPress={() => setYearLevel(item)} style={[styles.choice, yearLevel === item && styles.choiceSelected]}><ThemedText style={[styles.choiceText, yearLevel === item && styles.choiceTextSelected]}>{item}</ThemedText></Pressable>)}</View><Pressable onPress={onSave} style={styles.saveButton}><ThemedText style={styles.saveText}>Save changes</ThemedText></Pressable></View>;
}

function calculateAge(value: string) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return 0;
  const birth = new Date(Number(match[3]), Number(match[1]) - 1, Number(match[2]));
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) age -= 1;
  return age;
}

const programOptions = ['BSIT', 'BSEMT', 'BSTCM'];
const yearOptions = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: Spacing.three, paddingBottom: Spacing.five, gap: Spacing.three },
  header: { gap: Spacing.one, paddingTop: Spacing.two },
  kicker: { color: '#9F174E', fontSize: 11, fontWeight: '800', letterSpacing: 1.1 },
  title: { fontSize: 32, lineHeight: 38 },
  identityCard: { alignItems: 'center', backgroundColor: '#F8E8EE', borderColor: '#EAC3D1', borderRadius: 20, borderWidth: 1, flexDirection: 'row', gap: Spacing.two, padding: Spacing.three },
  identityText: { flex: 1, gap: Spacing.one },
  message: { marginTop: Spacing.two, textAlign: 'center' },
  avatar: { alignItems: 'center', backgroundColor: '#F9A8D4', borderRadius: 48, height: 96, justifyContent: 'center', marginTop: Spacing.three, width: 96 },
  avatarText: { color: '#831843', fontSize: 40, fontWeight: '700' },
  avatarImage: { borderRadius: 48, height: 96, width: 96 },
  card: { backgroundColor: '#FFFFFF', borderColor: '#EAC3D1', borderRadius: 20, borderWidth: 1, gap: Spacing.two, padding: Spacing.three },
  cardHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  accountBadge: { backgroundColor: '#EAF7EF', borderRadius: 999, paddingHorizontal: Spacing.two, paddingVertical: Spacing.one },
  accountBadgeText: { color: '#28704A', fontSize: 11, fontWeight: '800' },
  editButton: { borderColor: '#C2185B', borderRadius: 999, borderWidth: 1, marginTop: Spacing.one, paddingHorizontal: Spacing.three, paddingVertical: Spacing.one },
  editText: { color: '#C2185B', fontSize: 13, fontWeight: '700' },
  editCard: { backgroundColor: '#F8E8EE', borderColor: '#EAC3D1', borderRadius: 16, gap: Spacing.two, padding: Spacing.three, width: '100%' },
  input: { backgroundColor: '#FFFFFF', borderColor: '#E8C7D3', borderRadius: 11, borderWidth: 1, color: '#351B27', minHeight: 44, paddingHorizontal: Spacing.two },
  birthdayRow: { flexDirection: 'row', gap: Spacing.two },
  birthdayInput: { alignItems: 'center', flex: 1, flexDirection: 'row', justifyContent: 'space-between' },
  inputValue: { color: '#351B27', flex: 1 },
  placeholder: { color: '#90717F', flex: 1 },
  calendarIcon: { color: '#9F174E', fontSize: 17 },
  ageEdit: { justifyContent: 'center', width: 78 },
  saveButton: { alignItems: 'center', backgroundColor: '#9F174E', borderRadius: 11, paddingVertical: Spacing.two },
  saveText: { color: '#FFFFFF', fontWeight: '700' },
  readOnly: { backgroundColor: '#F1DDE5' },
  editLabel: { color: '#7D2346', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  choiceRow: { flexDirection: 'row', gap: Spacing.one },
  choice: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#E8C7D3', borderRadius: 10, borderWidth: 1, flex: 1, paddingVertical: Spacing.two },
  choiceSelected: { backgroundColor: '#9F174E', borderColor: '#9F174E' },
  choiceText: { color: '#6A4050', fontSize: 12, fontWeight: '700' },
  choiceTextSelected: { color: '#FFFFFF' },
  row: { borderTopColor: '#F1B8D0', borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-between', paddingTop: Spacing.two },
  value: { flex: 1, marginLeft: Spacing.three, textAlign: 'right' },
  secondaryButton: { borderColor: '#C2185B', borderRadius: 12, borderWidth: 1, marginTop: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two },
  secondaryText: { color: '#C2185B', fontWeight: '700' },
  photoActions: { flexDirection: 'row', gap: Spacing.two, marginTop: Spacing.two },
  logoutButton: { padding: Spacing.two },
  logoutText: { color: '#9F1239', fontWeight: '700' },
});
