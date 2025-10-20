import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Input } from './ui/input';
import { useState } from 'react';

interface EmployeeHeaderProps {
  userName: string;
  userRole: string;
  currentPage: string;
  onNavigate: (page: string) => void;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

const pageTitles: Record<string, string> = {
  dashboard: 'Dashboard',
  'apply-leave': 'Ajukan Cuti',
  'leave-history': 'Riwayat Cuti',
  profile: 'Profil Saya',
  help: 'Bantuan',
};

export function EmployeeHeader({ userName, userRole, currentPage, onNavigate }: EmployeeHeaderProps) {
  const router = useRouter();

  return (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        {/* Breadcrumb */}
        <View style={styles.breadcrumb}>
          <TouchableOpacity onPress={() => onNavigate('dashboard')}>
            <Text style={styles.breadcrumbLink}>Home</Text>
          </TouchableOpacity>
          <Text style={styles.breadcrumbSeparator}>/</Text>
          <Text style={styles.breadcrumbCurrent}>
            {pageTitles[currentPage] || 'Dashboard'}
          </Text>
        </View>

        {/* Right Section */}
        <View style={styles.headerRight}>
          {/* Notifications */}
          <TouchableOpacity style={styles.notificationButton}>
            <Ionicons name="notifications" size={20} color="#64748B" />
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationCount}>2</Text>
            </View>
          </TouchableOpacity>

          {/* User Profile */}
          <TouchableOpacity style={styles.profileButton}>
            <LinearGradient
              colors={['#06B6D4', '#2563EB']}
              style={styles.avatar}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.avatarText}>
                {userName.split(' ').map(n => n[0]).join('')}
              </Text>
            </LinearGradient>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{userName}</Text>
              <Text style={styles.profileRole}>{userRole}</Text>
            </View>
            <Ionicons name="chevron-down" size={16} color="#64748B" />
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
  breadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  breadcrumbLink: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  breadcrumbSeparator: {
    fontSize: 14,
    color: '#CBD5E1',
    marginHorizontal: 8,
  },
  breadcrumbCurrent: {
    fontSize: 14,
    color: '#1E293B',
    fontWeight: '600',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  notificationButton: {
    position: 'relative',
    padding: 8,
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#06B6D4',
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
    borderRadius: 16,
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