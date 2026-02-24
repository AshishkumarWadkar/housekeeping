import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, Stack } from 'expo-router';
import { TouchableOpacity } from 'react-native';

import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function UserLayout() {
  const { user, logout } = useAuth();
  const colorScheme = useColorScheme();
  const tint = Colors[colorScheme ?? 'light'].tint;

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: tint },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '600', fontSize: 18 },
        headerRight: () => (
          <TouchableOpacity onPress={handleLogout} style={{ padding: 8 }}>
            <MaterialIcons name="logout" size={24} color="#fff" />
          </TouchableOpacity>
        ),
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: user?.code ?? 'My Tasks',
          headerTitle: `${user?.code ?? 'HK'} - My Tasks`,
        }}
      />
    </Stack>
  );
}
