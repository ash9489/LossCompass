import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';

type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

type SignupScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Signup'>;

type Relationship = 'mother' | 'father' | 'other';

const RELATIONSHIP_OPTIONS: { value: Relationship; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: 'mother', label: 'As a mother', icon: 'woman-outline' },
  { value: 'father', label: 'As a father', icon: 'man-outline' },
  { value: 'other', label: 'Other', icon: 'people-outline' },
];

export default function SignupScreen() {
  const navigation = useNavigation<SignupScreenNavigationProp>();
  const { signup, authError } = useApp();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [relationship, setRelationship] = useState<Relationship | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const canSubmit =
    username.trim().length >= 3 &&
    password.length >= 6 &&
    relationship !== null &&
    !submitting;

  const handleSignup = async () => {
    setLocalError(null);
    if (username.trim().length < 3) {
      setLocalError('Username must be at least 3 characters.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }
    if (!relationship) {
      setLocalError('Please choose how you experienced this loss.');
      return;
    }
    setSubmitting(true);
    await signup(username, password, relationship);
    setSubmitting(false);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>
            Your account keeps your journal and conversations private to you.
          </Text>

          <Text style={styles.label}>Username</Text>
          <TextInput
            style={styles.input}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="Choose a username"
            placeholderTextColor="#9E9E9E"
            accessibilityLabel="Username"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="At least 6 characters"
            placeholderTextColor="#9E9E9E"
            accessibilityLabel="Password"
          />

          <Text style={styles.label}>How did you experience this loss?</Text>
          <View style={styles.options}>
            {RELATIONSHIP_OPTIONS.map((opt) => {
              const selected = relationship === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.optionButton, selected && styles.optionButtonSelected]}
                  onPress={() => setRelationship(opt.value)}
                  activeOpacity={0.8}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  accessibilityLabel={opt.label}
                >
                  <Ionicons
                    name={opt.icon}
                    size={20}
                    color={selected ? '#FFFFFF' : '#5B4B8A'}
                    style={styles.optionIcon}
                  />
                  <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {(localError || authError) ? (
            <Text style={styles.error}>{localError || authError}</Text>
          ) : null}

          <TouchableOpacity
            style={[styles.button, !canSubmit && styles.buttonDisabled]}
            onPress={handleSignup}
            disabled={!canSubmit}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Create account"
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Create Account</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkRow}
            onPress={() => navigation.navigate('Login')}
            accessibilityRole="button"
            accessibilityLabel="Log in to an existing account"
          >
            <Text style={styles.linkText}>
              Already have an account? <Text style={styles.linkTextBold}>Log in</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFBF5',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    paddingVertical: 40,
  },
  title: {
    fontFamily: 'serif',
    fontSize: 28,
    color: '#5B4B8A',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#3D3D3D',
    marginBottom: 32,
    lineHeight: 22,
  },
  label: {
    fontSize: 14,
    color: '#5C5C5C',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#3D3D3D',
    marginBottom: 20,
  },
  options: {
    gap: 12,
    marginBottom: 20,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    padding: 16,
  },
  optionButtonSelected: {
    backgroundColor: '#A99ED1',
    borderColor: '#A99ED1',
  },
  optionIcon: {
    marginRight: 12,
  },
  optionText: {
    fontSize: 16,
    color: '#3D3D3D',
    fontWeight: '500',
  },
  optionTextSelected: {
    color: '#FFFFFF',
  },
  error: {
    color: '#B00020',
    fontSize: 14,
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#A99ED1',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  linkRow: {
    marginTop: 24,
    alignItems: 'center',
  },
  linkText: {
    fontSize: 15,
    color: '#5C5C5C',
  },
  linkTextBold: {
    color: '#5B4B8A',
    fontWeight: '600',
  },
});
