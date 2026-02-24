import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Tabs, router } from 'expo-router';
import { Platform, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

function AdminHeaderRight() {
  const { logout } = useAuth();
  const handleLogout = () => {
    logout();
    router.replace('/login');
  };
  return (
    <TouchableOpacity onPress={handleLogout} style={{ padding: 8, marginRight: 8 }}>
      <MaterialIcons name="logout" size={24} color="#fff" />
    </TouchableOpacity>
  );
}

const TAB_BAR_BASE_HEIGHT = Platform.OS === 'ios' ? 88 : 64;

export default function AdminLayout() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const colors = Colors[colorScheme ?? 'light'];
  const tint = colors.tint;
  const isDark = colorScheme === 'dark';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: tint,
        tabBarInactiveTintColor: colors.tabIconDefault,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
          borderTopWidth: 1,
          paddingTop: 8,
          paddingBottom: insets.bottom,
          height: TAB_BAR_BASE_HEIGHT + insets.bottom,
        },
        tabBarLabelStyle: { fontWeight: '600', fontSize: 12 },
        tabBarItemStyle: { paddingVertical: 4 },
        headerStyle: { backgroundColor: tint },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '600', fontSize: 18 },
        headerRight: () => <AdminHeaderRight />,
      }}
    >
      <Tabs.Screen
        name="tasks"
        options={{
          title: 'Tasks',
          tabBarIcon: ({ color }) => <MaterialIcons name="task-alt" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="users"
        options={{
          title: 'Users',
          tabBarIcon: ({ color }) => <MaterialIcons name="people" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ color }) => <MaterialIcons name="history" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="reports"
        options={{
          title: 'Reports',
          tabBarIcon: ({ color }) => <MaterialIcons name="assessment" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="task-form"
        options={{
          href: null,
          title: 'Add Task',
        }}
      />
    </Tabs>
  );
}
