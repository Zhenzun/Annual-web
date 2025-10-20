import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface AdminSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  isCollapsed: boolean;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid', emoji: '' },
  { id: 'leave-approval', label: 'Persetujuan Cuti', icon: 'document-text', emoji: '' },
  { id: 'employees', label: 'Manajemen Karyawan', icon: 'people', emoji: '' },
  { id: 'reports', label: 'Sistem Laporan', icon: 'bar-chart', emoji: '' },
  { id: 'settings', label: 'Pengaturan', icon: 'settings', emoji: '' },
];

export function AdminSidebar({ activeTab, onTabChange, isCollapsed, }: AdminSidebarProps) {
  return (
    <View style={[
      styles.sidebar,
      isCollapsed && styles.sidebarCollapsed
    ]}>
      {/* Logo */}
      <View style={styles.logoContainer}>
        {!isCollapsed ? (
          <View style={styles.logoFull}>
            <LinearGradient
              colors={['#2563EB', '#7C3AED']}
              style={styles.logoIcon}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.logoText}>AP</Text>
            </LinearGradient>
            <View>
              <Text style={styles.logoTitle}>Admin Portal</Text>
              <Text style={styles.logoSubtitle}>Management System</Text>
            </View>
          </View>
        ) : (
          <View style={styles.logoCollapsed}>
            <LinearGradient
              colors={['#2563EB', '#7C3AED']}
              style={styles.logoIcon}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.logoText}>AP</Text>
            </LinearGradient>
          </View>
        )}
        
        {/* Toggle Button */}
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
                isCollapsed && styles.navItemCollapsed
              ]}
              onPress={() => onTabChange(item.id)}
            >
              {isActive && !isCollapsed && (
                <LinearGradient
                  colors={['#2563EB', '#7C3AED']}
                  style={StyleSheet.absoluteFill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              )}
              
              {isCollapsed ? (
                // Collapsed view - hanya icon dan emoji
                <View style={styles.navItemCollapsedContent}>
                  <Text style={styles.navEmoji}>{item.emoji}</Text>
                  <Ionicons 
                    name={item.icon as any}
                    size={20} 
                    color={isActive ? '#fff' : '#64748B'} 
                  />
                </View>
              ) : (
                // Expanded view - lengkap
                <>
                  <Text style={styles.navEmoji}>{item.emoji}</Text>
                  <Ionicons 
                    name={item.icon as any}
                    size={20} 
                    color={isActive ? '#fff' : '#64748B'} 
                  />
                  <Text style={[
                    styles.navText,
                    isActive && styles.navTextActive
                  ]}>
                    {item.label}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        {!isCollapsed && (
          <LinearGradient
            colors={['#EFF6FF', '#F3E8FF']}
            style={styles.helpCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.helpTitle}>Admin Support</Text>
            <Text style={styles.helpSubtitle}>System Administrator</Text>
            <Text style={styles.helpEmail}>admin@company.com</Text>
          </LinearGradient>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 280,
    backgroundColor: '#fff',
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    zIndex: 100,
  },
  sidebarCollapsed: {
    width: 80,
  },
  logoContainer: {
    height: 80,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  logoFull: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoCollapsed: {
    alignItems: 'center',
  },
  logoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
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
    padding: 16,
    borderRadius: 12,
    marginBottom: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  navItemCollapsed: {
    justifyContent: 'center',
    padding: 12,
  },
  navItemActive: {
    // Gradient background handled by LinearGradient
  },
  navItemCollapsedContent: {
    alignItems: 'center',
    gap: 4,
  },
  navEmoji: {
    fontSize: 16,
    zIndex: 1,
  },
  navText: {
    color: '#64748B',
    fontWeight: '500',
    fontSize: 14,
    zIndex: 1,
    flex: 1,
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
    color: '#2563EB',
    fontWeight: '600',
  },
});