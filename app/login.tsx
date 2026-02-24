import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme, type ThemePreference } from '@/contexts/ThemeContext';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function LoginScreen() {
  const { login, loginWithBiometric, biometricAvailable } = useAuth();
  const { preference, setPreference, resolved } = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [hidePassword, setHidePassword] = useState(true);

  const bg = useThemeColor({}, 'background');
  const tint = useThemeColor({}, 'tint');
  const icon = useThemeColor({}, 'icon');
  const text = useThemeColor({}, 'text');

  const handleLogin = () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter username and password');
      return;
    }
    const ok = login(username, password);
    if (ok) {
      const u = username.trim().toLowerCase();
      if (u === 'admin') {
        router.replace('/(admin)/tasks');
      } else {
        router.replace('/(user)');
      }
    } else {
      Alert.alert('Login Failed', 'Invalid username or password. Try: HK001 / 123456 or admin / 123456');
    }
  };

  const handleBiometric = async () => {
    const user = await loginWithBiometric();
    if (user) {
      router.replace(user.role === 'admin' ? '/(admin)/tasks' : '/(user)');
    } else {
      Alert.alert('Biometric sign-in failed', 'Use your username and password to sign in.');
    }
  };

  const cycleTheme = () => {
    const next: ThemePreference = preference === 'light' ? 'dark' : preference === 'dark' ? 'system' : 'light';
    setPreference(next);
  };

  return (
    <ThemedView style={[styles.container, { backgroundColor: bg }]}>
      <TouchableOpacity
        style={[styles.themeToggle, { borderColor: icon }]}
        onPress={cycleTheme}
        activeOpacity={0.8}
      >
        <MaterialIcons
          name={resolved === 'dark' ? 'dark-mode' : 'light-mode'}
          size={22}
          color={icon}
        />
      </TouchableOpacity>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboard}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
        <ThemedView style={styles.card}>
          <MaterialIcons name="cleaning-services" size={64} color={tint} style={styles.logo} />
          <ThemedText type="title" style={styles.title}>
            Housekeeping
          </ThemedText>
          <ThemedText style={styles.subtitle}>Sign in to track your tasks</ThemedText>

          <TextInput
            style={[styles.input, { color: text, borderColor: icon }]}
            placeholder="Username (e.g. HK001 or admin)"
            placeholderTextColor={icon}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <ThemedView style={styles.passwordRow}>
            <TextInput
              style={[styles.input, styles.passwordInput, { color: text, borderColor: icon }]}
              placeholder="Password"
              placeholderTextColor={icon}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={hidePassword}
            />
            <TouchableOpacity
              style={styles.eye}
              onPress={() => setHidePassword((v) => !v)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <MaterialIcons
                name={hidePassword ? 'visibility-off' : 'visibility'}
                size={24}
                color={icon}
              />
            </TouchableOpacity>
          </ThemedView>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: tint }]}
            onPress={handleLogin}
            activeOpacity={0.8}
          >
            <ThemedText style={styles.buttonText}>Sign In</ThemedText>
          </TouchableOpacity>

          {biometricAvailable && (
            <TouchableOpacity
              style={[styles.biometricBtn, { borderColor: tint }]}
              onPress={handleBiometric}
              activeOpacity={0.8}
            >
              <MaterialIcons name="fingerprint" size={24} color={tint} />
              <ThemedText style={{ color: tint, marginLeft: 8, fontWeight: '600' }}>
                Sign in with Biometric
              </ThemedText>
            </TouchableOpacity>
          )}

          <ThemedText style={styles.hint} type="default">
            Demo: HK001 / 123456 (user) or admin / 123456 (admin)
          </ThemedText>
        </ThemedView>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  themeToggle: {
    position: 'absolute',
    top: 48,
    right: 24,
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  keyboard: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 80,
  },
  card: {
    padding: 28,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  logo: {
    marginBottom: 16,
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    marginBottom: 28,
    opacity: 0.8,
  },
  input: {
    width: '100%',
    height: 52,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 16,
  },
  passwordRow: {
    width: '100%',
    position: 'relative',
    marginBottom: 24,
  },
  passwordInput: {
    marginBottom: 0,
  },
  eye: {
    position: 'absolute',
    right: 14,
    top: 14,
  },
  button: {
    width: '100%',
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  hint: {
    marginTop: 20,
    opacity: 0.7,
    textAlign: 'center',
  },
  biometricBtn: {
    width: '100%',
    height: 52,
    borderRadius: 12,
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
});
