import { useState } from 'react';
import { SymbolView } from 'expo-symbols';
import { Modal, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

type AuthFormProps = {
  title: string;
  subtitle: string;
  submitLabel: string;
  email: string;
  password: string;
  error: string | null;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  name?: string;
  birthday?: string;
  age?: string;
  onNameChange?: (value: string) => void;
  onBirthdayChange?: (value: string) => void;
  course?: string;
  yearLevel?: string;
  studentId?: string;
  onCourseChange?: (value: string) => void;
  onYearLevelChange?: (value: string) => void;
  onStudentIdChange?: (value: string) => void;
  onSubmit: () => void;
  footer: React.ReactNode;
};

export function AuthForm({ title, subtitle, submitLabel, email, password, error, onEmailChange, onPasswordChange, name, birthday, age, onNameChange, onBirthdayChange, course, yearLevel, studentId, onCourseChange, onYearLevelChange, onStudentIdChange, onSubmit, footer }: AuthFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.brand}>TutorHub</ThemedText>
        <ThemedText type="subtitle" style={styles.title}>{title}</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.subtitle}>{subtitle}</ThemedText>
      </View>
      <View style={styles.formCard}>
        {(onNameChange || onBirthdayChange) && <SectionHeading icon="person.crop.circle" label="PERSONAL DETAILS" />}
        {onNameChange && <><ThemedText style={styles.label}>FULL NAME</ThemedText><TextInput accessibilityLabel="Full name" autoCapitalize="words" onChangeText={onNameChange} placeholder="Your full name" placeholderTextColor="#A77B8C" style={styles.input} value={name} /></>}
      {onBirthdayChange && <View style={styles.birthdayRow}><View style={styles.birthdayColumn}><ThemedText style={styles.label}>BIRTHDAY</ThemedText><Pressable accessibilityRole="button" onPress={() => setCalendarOpen(true)} style={[styles.input, styles.birthdayInput]}><ThemedText style={birthday ? styles.inputValue : styles.placeholder}>{birthday || 'Select date'}</ThemedText><ThemedText style={styles.calendarIcon}>▣</ThemedText></Pressable><BirthdayPicker visible={calendarOpen} onClose={() => setCalendarOpen(false)} onSelect={(value) => { onBirthdayChange(value); setCalendarOpen(false); }} /></View><View style={styles.ageColumn}><ThemedText style={styles.label}>AGE</ThemedText><View style={[styles.input, styles.readOnlyInput]}><ThemedText style={age ? styles.inputValue : styles.placeholder}>{age || 'Auto'}</ThemedText></View></View></View>}
        {(onCourseChange || onYearLevelChange) && <SectionHeading icon="graduationcap" label="ACADEMIC DETAILS" />}
        {onCourseChange && <><ThemedText style={styles.label}>PROGRAM</ThemedText><View style={styles.choiceGrid}>{programs.map((item) => <Pressable key={item} onPress={() => onCourseChange(item)} style={[styles.choice, course === item && styles.choiceSelected]}><ThemedText style={[styles.choiceText, course === item && styles.choiceTextSelected]}>{item}</ThemedText></Pressable>)}</View></>}
        {onYearLevelChange && <><ThemedText style={styles.label}>YEAR LEVEL</ThemedText><View style={styles.choiceGrid}>{yearLevels.map((item) => <Pressable key={item} onPress={() => onYearLevelChange(item)} style={[styles.choice, yearLevel === item && styles.choiceSelected]}><ThemedText style={[styles.choiceText, yearLevel === item && styles.choiceTextSelected]}>{item}</ThemedText></Pressable>)}</View></>}
        {onStudentIdChange && <><ThemedText style={styles.label}>STUDENT ID</ThemedText><TextInput accessibilityLabel="Student ID" keyboardType="number-pad" maxLength={10} onChangeText={onStudentIdChange} placeholder="e.g. 2022307358" placeholderTextColor="#A77B8C" style={styles.input} value={studentId} /></>}
        {(onNameChange || onBirthdayChange || onCourseChange || onYearLevelChange) && <SectionHeading icon="lock" label="ACCOUNT DETAILS" />}
        <ThemedText style={styles.label}>EMAIL</ThemedText>
        <TextInput accessibilityLabel="Email" autoCapitalize="none" keyboardType="email-address" onChangeText={onEmailChange} placeholder="you@example.com" placeholderTextColor="#A77B8C" style={styles.input} value={email} />
        <ThemedText style={styles.label}>PASSWORD</ThemedText>
        <View style={styles.passwordRow}><TextInput accessibilityLabel="Password" onChangeText={onPasswordChange} placeholder="Your password" placeholderTextColor="#A77B8C" secureTextEntry={!showPassword} style={styles.passwordInput} value={password} /><Pressable accessibilityRole="button" accessibilityLabel={showPassword ? 'Hide password' : 'Show password'} onPress={() => setShowPassword((current) => !current)} hitSlop={8}><ThemedText style={styles.eye}>{showPassword ? 'Hide' : 'Show'}</ThemedText></Pressable></View>
        {error && <ThemedText style={styles.error}>{error}</ThemedText>}
        <Pressable onPress={onSubmit} style={({ pressed }) => [styles.submit, pressed && styles.submitPressed]}><ThemedText style={styles.submitText}>{submitLabel}</ThemedText></Pressable>
      </View>
      {footer}
    </View>
  );
}

function SectionHeading({ icon, label }: { icon: 'person.crop.circle' | 'graduationcap' | 'lock'; label: string }) {
  return <View style={styles.sectionHeading}><SymbolView name={{ ios: icon, android: 'person', web: 'person' }} size={18} tintColor="#9F174E" /><ThemedText style={styles.sectionTitle}>{label}</ThemedText></View>;
}

export function BirthdayPicker({ visible, onClose, onSelect }: { visible: boolean; onClose: () => void; onSelect: (value: string) => void }) {
  const [month, setMonth] = useState(new Date(new Date().getFullYear() - 20, new Date().getMonth(), 1));
  const [picker, setPicker] = useState<'year' | 'month' | null>(null);
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = Array.from({ length: firstDay + daysInMonth }, (_, index) => index < firstDay ? null : index - firstDay + 1);
  const currentYear = new Date().getFullYear();
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}><View style={styles.modalBackdrop}><View style={styles.calendarCard}><ThemedText type="smallBold" style={styles.calendarTitle}>Choose your birthday</ThemedText><View style={styles.selectorRow}><Pressable onPress={() => setPicker(picker === 'month' ? null : 'month')} style={[styles.selector, picker === 'month' && styles.selectorActive]}><ThemedText style={styles.selectorText}>{month.toLocaleString('en-US', { month: 'long' })}</ThemedText><ThemedText style={styles.downArrow}>⌄</ThemedText></Pressable><Pressable onPress={() => setPicker(picker === 'year' ? null : 'year')} style={[styles.selector, picker === 'year' && styles.selectorActive]}><ThemedText style={styles.selectorText}>{year}</ThemedText><ThemedText style={styles.downArrow}>⌄</ThemedText></Pressable></View>{picker === 'year' && <ScrollView style={styles.pickerList}>{Array.from({ length: currentYear - 1920 + 1 }, (_, index) => currentYear - index).map((item) => <Pressable key={item} onPress={() => { setMonth(new Date(item, monthIndex, 1)); setPicker(null); }} style={styles.pickerOption}><ThemedText style={item === year ? styles.pickerSelected : undefined}>{item}</ThemedText></Pressable>)}</ScrollView>}{picker === 'month' && <View style={styles.monthGrid}>{Array.from({ length: 12 }, (_, index) => <Pressable key={index} onPress={() => { setMonth(new Date(year, index, 1)); setPicker(null); }} style={styles.monthOption}><ThemedText style={index === monthIndex ? styles.pickerSelected : undefined}>{new Date(2000, index, 1).toLocaleString('en-US', { month: 'short' })}</ThemedText></Pressable>)}</View>}{!picker && <><View style={styles.weekRow}>{['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => <ThemedText key={`${day}-${index}`} style={styles.weekDay}>{day}</ThemedText>)}</View><View style={styles.daysGrid}>{cells.map((day, index) => day ? <Pressable key={index} onPress={() => onSelect(`${String(monthIndex + 1).padStart(2, '0')}/${String(day).padStart(2, '0')}/${year}`)} style={styles.dayButton}><ThemedText style={styles.dayText}>{day}</ThemedText></Pressable> : <View key={index} style={styles.dayButton} />)}</View></>}<Pressable onPress={onClose} style={styles.cancelCalendar}><ThemedText style={styles.cancelCalendarText}>Cancel</ThemedText></Pressable></View></View></Modal>;
}

const programs = ['BSIT', 'BSEMT', 'BSTCM'];
const yearLevels = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

const styles = StyleSheet.create({
  container: { backgroundColor: '#FFF9FC', flex: 1, gap: Spacing.one, justifyContent: 'flex-start', padding: Spacing.two, paddingTop: 12 },
  header: { gap: Spacing.one },
  brand: { color: '#C2185B', fontSize: 27, fontWeight: '800', marginBottom: Spacing.one },
  title: { fontSize: 27, lineHeight: 32 },
  subtitle: { lineHeight: 22 },
  formCard: { backgroundColor: '#F8E8EE', borderColor: '#EAC3D1', borderRadius: 20, borderWidth: 1, gap: 5, padding: Spacing.two },
  sectionHeading: { alignItems: 'center', flexDirection: 'row', gap: Spacing.one, marginTop: Spacing.one },
  sectionTitle: { color: '#9F174E', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  label: { color: '#7D2346', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  input: { backgroundColor: '#FFFFFF', borderColor: '#E8C7D3', borderRadius: 10, borderWidth: 1, color: '#351B27', minHeight: 39, paddingHorizontal: Spacing.two },
  inputValue: { color: '#351B27', flex: 1 },
  placeholder: { color: '#A77B8C', flex: 1 },
  birthdayInput: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  calendarIcon: { color: '#9F174E', fontSize: 18, marginLeft: Spacing.two },
  birthdayRow: { flexDirection: 'row', gap: Spacing.two },
  birthdayColumn: { flex: 1 },
  ageColumn: { width: '30%' },
  readOnlyInput: { backgroundColor: '#F1DDE5', justifyContent: 'center' },
  passwordRow: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#E8C7D3', borderRadius: 10, borderWidth: 1, flexDirection: 'row', minHeight: 39, paddingRight: Spacing.two },
  passwordInput: { color: '#351B27', flex: 1, minHeight: 37, paddingHorizontal: Spacing.two },
  eye: { color: '#9F174E', fontSize: 12, fontWeight: '800' },
  choiceGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  choice: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#E8C7D3', borderRadius: 10, borderWidth: 1, flex: 1, paddingHorizontal: Spacing.one, paddingVertical: 6 },
  choiceSelected: { backgroundColor: '#9F174E', borderColor: '#9F174E' },
  choiceText: { color: '#6A4050', fontSize: 13, fontWeight: '600' },
  choiceTextSelected: { color: '#FFFFFF' },
  error: { color: '#A11445', fontSize: 13 },
  submit: { alignItems: 'center', backgroundColor: '#9F174E', borderRadius: 11, marginTop: Spacing.one, paddingVertical: 10 },
  submitPressed: { opacity: 0.8 },
  submitText: { color: '#FFFFFF', fontWeight: '700' },
  modalBackdrop: { alignItems: 'center', backgroundColor: 'rgba(35, 15, 25, 0.42)', flex: 1, justifyContent: 'center', padding: Spacing.four },
  calendarCard: { backgroundColor: '#FFF9FC', borderRadius: 22, maxWidth: 360, padding: Spacing.three, width: '100%' },
  calendarTitle: { color: '#351B27', fontSize: 18, marginBottom: Spacing.two },
  selectorRow: { flexDirection: 'row', gap: Spacing.two, marginBottom: Spacing.two },
  selector: { alignItems: 'center', backgroundColor: '#F8E8EE', borderColor: '#E8C7D3', borderRadius: 10, borderWidth: 1, flex: 1, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: Spacing.two, paddingVertical: Spacing.two },
  selectorActive: { borderColor: '#9F174E' },
  selectorText: { color: '#6A4050', fontWeight: '700' },
  downArrow: { color: '#9F174E', fontSize: 18 },
  pickerList: { maxHeight: 220 },
  pickerOption: { borderBottomColor: '#F0D6E0', borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: Spacing.two },
  pickerSelected: { color: '#9F174E', fontWeight: '800' },
  monthGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one, paddingBottom: Spacing.two },
  monthOption: { alignItems: 'center', backgroundColor: '#F8E8EE', borderRadius: 10, paddingVertical: Spacing.two, width: '23%' },
  calendarHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingBottom: Spacing.two },
  monthArrow: { color: '#9F174E', fontSize: 30, paddingHorizontal: Spacing.two },
  weekRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: Spacing.one },
  weekDay: { color: '#8B6070', fontSize: 12, textAlign: 'center', width: 36 },
  daysGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayButton: { alignItems: 'center', height: 40, justifyContent: 'center', width: '14.28%' },
  dayText: { color: '#351B27' },
  cancelCalendar: { alignItems: 'center', borderTopColor: '#F0D6E0', borderTopWidth: 1, marginTop: Spacing.two, paddingTop: Spacing.two },
  cancelCalendarText: { color: '#9F174E', fontWeight: '700' },
});
