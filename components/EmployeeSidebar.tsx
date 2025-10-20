import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface EmployeeSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  isCollapsed: boolean;
}

const menuItems = [
  { id: 'dashboard', label: 'Dasbor', icon: 'home' },
  { id: 'apply-leave', label: 'Ajukan Cuti', icon: 'document-text' },
  { id: 'leave-history', label: 'Riwayat Cuti', icon: 'time' },
  { id: 'profile', label: 'Profil Saya', icon: 'person' },
  { id: 'help', label: 'Bantuan', icon: 'help-circle' },
];

export function EmployeeSidebar({ activeTab, onTabChange, isCollapsed }: EmployeeSidebarProps) {
  return (
    <View style={[
      styles.sidebar,
      isCollapsed && styles.sidebarCollapsed
    ]}>
      {/* Logo */}
      <View style={[
        styles.logoContainer,
        isCollapsed && styles.logoContainerCollapsed // ADDED: Style baru untuk collapsed
      ]}>
        <View style={styles.logo}>
          <LinearGradient
            colors={['#06B6D4', '#2563EB']}
            style={styles.logoIcon}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.logoText}>EP</Text>
          </LinearGradient>

          {/* CHANGED: Teks logo hanya muncul jika tidak collapsed */}
          {!isCollapsed && (
            <View>
              <Text style={styles.logoTitle}>Portal Karyawan</Text>
              <Text style={styles.logoSubtitle}>Layanan Mandiri</Text>
            </View>
          )}
        </View>
      </View>

      {/* Navigation */}
      <ScrollView style={styles.navContainer}>
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;

          return (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.navItem,
                isActive && styles.navItemActive,
                isCollapsed && styles.navItemCollapsed // ADDED: Style baru untuk collapsed
              ]}
              onPress={() => onTabChange(item.id)}
            >
              {isActive && (
                <LinearGradient
                  colors={['#06B6D4', '#2563EB']}
                  style={StyleSheet.absoluteFill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              )}
              <Ionicons
                name={item.icon as any}
                size={20}
                color={isActive ? '#fff' : '#64748B'}
              />
              
              {/* CHANGED: Teks menu hanya muncul jika tidak collapsed */}
              {!isCollapsed && (
                <Text style={[
                  styles.navText,
                  isActive && styles.navTextActive
                ]}>
                  {item.label}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Footer */}
      {/* CHANGED: Footer hanya muncul jika tidak collapsed */}
      {!isCollapsed && (
        <View style={styles.footer}>
          <LinearGradient
            colors={['#EFF6FF', '#F0F9FF']}
            style={styles.helpCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.helpTitle}>Butuh Bantuan?</Text>
            <Text style={styles.helpSubtitle}>Hubungi Dukungan SDM</Text>
            <Text style={styles.helpEmail}>hr@perusahaan.com</Text>
          </LinearGradient>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 280, // Lebar default sidebar
    backgroundColor: '#fff',
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
    position: 'absolute', // ADDED: Posisi absolut agar bisa di atas konten lain
    top: 0,
    bottom: 0,
    left: 0,
    zIndex: 10, // ADDED: Pastikan sidebar di atas konten lain
  },
  sidebarCollapsed: {
    width: 80, // Lebar saat collapsed
  },
  logoContainer: {
    height: 64, // Disesuaikan dengan tinggi header
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  // ADDED: Style untuk logo saat collapsed
  logoContainerCollapsed: {
    paddingHorizontal: 0,
    alignItems: 'center',
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  logoTitle: {
    color: '#1E293B',
    fontWeight: 'bold',
    fontSize: 16,
  },
  logoSubtitle: {
    color: '#64748B',
    fontSize: 12,
  },
  navContainer: {
    flex: 1,
    paddingVertical: 24,
    paddingHorizontal: 12,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 8,
    marginBottom: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  // ADDED: Style untuk item navigasi saat collapsed
  navItemCollapsed: {
    justifyContent: 'center',
  },
  navItemActive: {
    // Gradient background ditangani oleh LinearGradient
  },
  navText: {
    color: '#64748B',
    fontWeight: '500',
    fontSize: 14,
    zIndex: 1,
  },
  navTextActive: {
    color: '#fff',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  helpCard: {
    borderRadius: 12,
    padding: 16,
  },
  helpTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 4,
  },
  helpSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 8,
  },
  helpEmail: {
    fontSize: 12,
    color: '#06B6D4',
    fontWeight: '600',
  },
});