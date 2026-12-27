import { useState } from 'react';
import { router } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { AuthForm } from '@/components/auth/auth-form';
import { supabase } from '@/services/supabase';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [birthday, setBirthday] = useState('');
  const [course, setCourse] = useState('');
  const [yearLevel, setYearLevel] = useState('');
  const [studentId, setStudentId] = useState('');
  const calculatedAge = (() => {
    const date = parseBirthday(birthday);
    return date ? String(getAge(date)) : '';
  })();
  const [error, setError] = useState<string | null>(null);

  async function register() {
    const birthDate = parseBirthday(birthday);
    const numericAge = birthDate ? getAge(birthDate) : -1;
    if (!name.trim() || !birthDate || numericAge < 15 || numericAge > 100 || !course || !yearLevel || !/^\d{10}$/.test(studentId.trim())) {
      return setError('Complete your details and enter a valid 10-digit Student ID.');
    }
    if (!email.trim() || password.length < 6) return setError('Use a valid email and a password with at least 6 characters.');
    try {
      const { data, error: authError } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { full_name: name.trim(), birthday, age: numericAge, course, year_level: yearLevel, student_id: studentId.trim(), campus: 'USTP Villanueva' } } });
      if (authError) {
        if (authError.message.toLowerCase().includes('already registered') || authError.message.toLowerCase().includes('already been registered')) {
          return setError('This email is already registered. Please use Sign in instead.');
        }
        return setError(authError.message);
      }
      if (!data.session) return setError('Account created. Check your email to confirm it, then sign in.');
      router.replace('/');
    } catch {
      setError('Cannot reach Supabase. Check the project URL, internet connection, and whether the Supabase project is paused.');
    }
  }

  return <AuthForm title="Create account" subtitle="Register as a USTP Villanueva student." submitLabel="Register" name={name} birthday={birthday} age={calculatedAge} course={course} yearLevel={yearLevel} studentId={studentId} email={email} password={password} error={error} onNameChange={setName} onBirthdayChange={setBirthday} onCourseChange={setCourse} onYearLevelChange={setYearLevel} onStudentIdChange={setStudentId} onEmailChange={setEmail} onPasswordChange={setPassword} onSubmit={() => void register()} footer={<ThemedText onPress={() => router.push('/auth/login')} style={{ color: '#9F174E', textAlign: 'center', marginTop: 16 }}>Already have an account? Sign in</ThemedText>} />;
}

function parseBirthday(value: string) {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value.trim());
  if (!match) return null;
  const date = new Date(Number(match[3]), Number(match[1]) - 1, Number(match[2]));
  return date.getFullYear() === Number(match[3]) && date.getMonth() === Number(match[1]) - 1 && date.getDate() === Number(match[2]) && date <= new Date() ? date : null;
}

function getAge(birthday: Date) {
  const today = new Date();
  let age = today.getFullYear() - birthday.getFullYear();
  const beforeBirthday = today.getMonth() < birthday.getMonth() || (today.getMonth() === birthday.getMonth() && today.getDate() < birthday.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}
