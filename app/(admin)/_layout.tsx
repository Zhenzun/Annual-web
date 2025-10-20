import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack, useRouter, usePathname } from 'expo-router';
import { AdminSidebar } from '../../components/AdminSidebar';
import { AdminHeader } from '../../components/AdminHeader';
import { useWindowDimensions } from 'react-native';

const userName = "Admin User";
const userRole = "System Administrator";

export default function AdminLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const activeTab = pathname.split('/').pop() || 'dashboard';
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const { width } = useWindowDimensions();
  const isCompact = width < 768;

  // PERBAIKAN PENTING:
  // Fungsi ini sekarang dinamis. Ia akan bernavigasi ke 'tab' mana pun
  // yang dikirim dari Sidebar atau Header.
  const handleNavigate = (tab: string) => {
    const path = `/(admin)/${tab}`;
    router.replace(path as any);
  };

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <View style={styles.container}>
      {/* Sidebar yang selalu tampil */}
      <AdminSidebar
        activeTab={activeTab}
        onTabChange={handleNavigate}
        isCollapsed={isSidebarCollapsed}
      />

      {/* Konten utama di sebelah kanan sidebar */}
      <View style={[styles.mainContent, isSidebarCollapsed && styles.mainContentExpanded]}>
        {/* Header yang selalu tampil di atas konten */}
        <AdminHeader
          userName={userName}
          userRole={userRole}
          currentPage={activeTab}
          onNavigate={handleNavigate}
          onToggleSidebar={toggleSidebar}
          isSidebarCollapsed={isSidebarCollapsed}
        />
        
        {/* <Stack /> akan secara otomatis me-render file screen yang sesuai
            berdasarkan URL saat ini (misal: dashboard.tsx, employees.tsx).
        */}
        <Stack screenOptions={{ headerShown: false }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
  },
  mainContent: {
    flex: 1,
    flexDirection: 'column',
    marginLeft: 280, // Lebar sidebar default
  },
  mainContentExpanded: {
    marginLeft: 80, // Lebar sidebar saat diciutkan
  },
  
});

