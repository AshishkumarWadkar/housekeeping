import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { FlatList, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MOCK_USERS } from '@/data/mockData';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function AdminUsersScreen() {
  const tint = useThemeColor({}, 'tint');

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={MOCK_USERS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ThemedView style={styles.card}>
            <ThemedView style={[styles.avatar, { backgroundColor: tint + '30' }]}>
              <ThemedText style={[styles.avatarText, { color: tint }]}>
                {item.code.slice(-2)}
              </ThemedText>
            </ThemedView>
            <ThemedView style={styles.cardBody}>
              <ThemedText type="defaultSemiBold">{item.name}</ThemedText>
              <ThemedText style={styles.code}>{item.code}</ThemedText>
            </ThemedView>
            <MaterialIcons name="person" size={24} color={tint} />
          </ThemedView>
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: { fontSize: 16, fontWeight: '700' },
  cardBody: { flex: 1 },
  code: { marginTop: 2, opacity: 0.8, fontSize: 14 },
});
