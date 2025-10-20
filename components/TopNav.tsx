import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface TopNavProps {
  isDark: boolean;
  onToggleDark: () => void;
}

export function TopNav({ isDark, onToggleDark }: TopNavProps) {
  return (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#64748B" style={styles.searchIcon} />
          <Text style={styles.searchPlaceholder}>
            Cari karyawan, laporan, atau dokumen...
          </Text>
        </View>

        {/* Right Section */}
        <View style={styles.headerRight}>
          {/* Dark Mode Toggle */}
          <TouchableOpacity style={styles.iconButton} onPress={onToggleDark}>
            <Ionicons 
              name={isDark ? "sunny" : "moon"} 
              size={20} 
              color="#64748B" 
            />
          </TouchableOpacity>

          {/* Notifications */}
          <TouchableOpacity style={styles.iconButton}>
            <Ionicons name="notifications" size={20} color="#64748B" />
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationCount}>3</Text>
            </View>
          </TouchableOpacity>

          {/* User Profile */}
          <TouchableOpacity style={styles.profileButton}>
            <LinearGradient
              colors={['#2563EB', '#7C3AED']}
              style={styles.avatar}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.avatarText}>AD</Text>
            </LinearGradient>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>Admin User</Text>
              <Text style={styles.profileRole}>admin@company.com</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    height: 64,
    justifyContent: 'center',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  searchContainer: {
    flex: 1,
    maxWidth: 400,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchPlaceholder: {
    color: '#94A3B8',
    fontSize: 14,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconButton: {
    padding: 8,
    borderRadius: 8,
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#EF4444',
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationCount: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  profileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 8,
    borderRadius: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  profileInfo: {
    alignItems: 'flex-start',
  },
  profileName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },
  profileRole: {
    fontSize: 12,
    color: '#64748B',
  },
});