import { Stack, usePathname, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { EmployeeHeader } from "../../components/EmployeeHeader";
import { EmployeeSidebar } from "../../components/EmployeeSidebar";

type TabName =
  | "dashboard"
  | "apply-leave"
  | "leave-history"
  | "profile"
  | "help";

interface EmployeeLayoutProps {
  userName?: string;
  userRole?: string;
}

const defaultProps = {
  userName: "John Doe",
  userRole: "Karyawan",
};

export default function EmployeeLayout({
  userName = defaultProps.userName,
  userRole = defaultProps.userRole,
}: EmployeeLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const activeTab = (pathname.split("/").pop() || "dashboard") as TabName;
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const handleNavigate = (tab: TabName) => {
    // Use type-safe path for employee group layout
    const path = `/(employee)/${tab}` as const;
    router.replace(path);
  };

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <View style={styles.container}>
      {/* Sidebar tetap seperti biasa */}
      <EmployeeSidebar
        activeTab={activeTab}
        onTabChange={(tab: string) => handleNavigate(tab as TabName)}
        isCollapsed={isSidebarCollapsed}
      />

      {/* Main content area */}
      <View
        style={[
          styles.mainContent,
          isSidebarCollapsed
            ? styles.mainContentExpanded
            : styles.mainContentDefault,
        ]}
      >
        {/* SEKARANG STACK YANG MENGONTROL SEMUANYA.
          Header kustom Anda dimasukkan ke dalam opsi `header` di `Stack`.
        */}
        <Stack
          screenOptions={{
            // Gunakan fungsi `header` untuk merender komponen kustom Anda
            header: () => (
              <EmployeeHeader
                userName={userName}
                userRole={userRole}
                currentPage={activeTab}
                onNavigate={(page: string) => handleNavigate(page as TabName)}
                onToggleSidebar={toggleSidebar}
                isSidebarCollapsed={isSidebarCollapsed}
              />
            ),
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#F8FAFC",
  },
  mainContent: {
    flex: 1,
    flexDirection: "column",
  },
  // Style terpisah untuk menghindari konflik
  mainContentDefault: {
    marginLeft: 280,
  },
  mainContentExpanded: {
    marginLeft: 80,
  },
});
