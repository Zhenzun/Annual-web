import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Input } from "./ui/input";

interface AdminHeaderProps {
  userName: string;
  userRole: string;
  currentPage: string;
  onNavigate: (page: string) => void;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

const pageTitles: Record<string, string> = {
  dashboard: "Dashboard",
  "leave-approval": "Persetujuan Cuti",
  employees: "Manajemen Karyawan",
  reports: "Sistem Laporan",
  settings: "Pengaturan",
};

export function AdminHeader({
  userName,
  userRole,
  currentPage,
  onNavigate,
  isSidebarCollapsed,
  onToggleSidebar,
}: AdminHeaderProps) {
  const router = useRouter();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleLogout = () => {
    setShowProfileMenu(false);
    router.replace("/");
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      Alert.alert("Pencarian", `Mencari: ${searchQuery}`);
    }
  };

  const profileMenuItems = [
    {
      icon: "settings-outline" as const,
      label: "Pengaturan",
      action: () => {
        onNavigate("settings");
        setShowProfileMenu(false);
      },
    },
    {
      icon: "log-out-outline" as const,
      label: "Logout",
      action: () => {
        Alert.alert(
          "Konfirmasi Logout",
          "Apakah Anda yakin ingin keluar dari sistem?",
          [
            {
              text: "Batal",
              style: "cancel",
            },
            {
              text: "Ya, Logout",
              style: "destructive",
              onPress: () => {
                setShowProfileMenu(false);
                router.replace("/");
              },
            },
          ]
        );
      },
      isDestructive: true,
    },
  ];

  return (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        <TouchableOpacity onPress={onToggleSidebar} style={styles.toggleButton}>
          <Ionicons
            name={isSidebarCollapsed ? "menu" : "chevron-back"}
            size={24}
            color="#334155"
          />
        </TouchableOpacity>
        {/* Search Section */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Ionicons
              name="search"
              size={20}
              color="#64748B"
              style={styles.searchIcon}
            />
            <Input
              placeholder="Cari..."
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
            {searchQuery ? (
              <TouchableOpacity
                style={styles.clearButton}
                onPress={() => setSearchQuery("")}
              >
                <Ionicons name="close-circle" size={16} color="#64748B" />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* Right Section */}
        <View style={styles.headerRight}>
          {/* Notifications */}
          <TouchableOpacity style={styles.notificationButton}>
            <Ionicons name="notifications-outline" size={20} color="#64748B" />
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationCount}>5</Text>
            </View>
          </TouchableOpacity>

          {/* User Profile with Dropdown */}
          <View style={styles.profileContainer}>
            <TouchableOpacity
              style={styles.profileButton}
              onPress={() => setShowProfileMenu(true)}
            >
              <LinearGradient
                colors={["#2563EB", "#7C3AED"]}
                style={styles.avatar}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.avatarText}>
                  {userName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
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

      {/* Profile Dropdown Modal - DI LUAR STRUKTUR UTAMA */}
      <Modal
        transparent={true}
        visible={showProfileMenu}
        animationType="fade"
        onRequestClose={() => setShowProfileMenu(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowProfileMenu(false)}
        >
          <View style={styles.dropdownPosition}>
            <View style={styles.dropdownMenu}>
              {/* User Info */}
              <View style={styles.menuUserInfo}>
                <LinearGradient
                  colors={["#2563EB", "#7C3AED"]}
                  style={styles.menuAvatar}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.menuAvatarText}>
                    {userName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </Text>
                </LinearGradient>
                <View style={styles.menuUserDetails}>
                  <Text style={styles.menuUserName}>{userName}</Text>
                  <Text style={styles.menuUserRole}>{userRole}</Text>
                </View>
              </View>

              {/* Menu Items */}
              <View style={styles.menuItems}>
                {profileMenuItems.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.menuItem,
                      item.isDestructive && styles.menuItemDestructive,
                    ]}
                    onPress={(event) => {
                      event.stopPropagation(); // <-- TAMBAHKAN INI untuk menghentikan event bubbling
                      item.action(); // Jalankan aksi yang sebenarnya
                    }}
                  >
                    <Ionicons
                      name={item.icon}
                      size={18}
                      color={item.isDestructive ? "#EF4444" : "#64748B"}
                    />
                    <Text
                      style={[
                        styles.menuItemText,
                        item.isDestructive && styles.menuItemTextDestructive,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    height: 80,
    justifyContent: "center",
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    gap: 16,
  },
  toggleButton: {
    padding: 8,
  },
  searchSection: {
    flex: 1,
    maxWidth: 400,
  },
  searchContainer: {
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
  },
  searchIcon: {
    position: "absolute",
    left: 12,
    zIndex: 1,
  },
  searchInput: {
    paddingLeft: 40,
    paddingRight: 40,
    backgroundColor: "#F8FAFC",
    borderColor: "#E2E8F0",
    flex: 1,
  },
  clearButton: {
    position: "absolute",
    right: 12,
    padding: 4,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  notificationButton: {
    position: "relative",
    padding: 8,
  },
  notificationBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "#EF4444",
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  notificationCount: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  profileContainer: {
    position: "relative",
  },
  profileButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  profileInfo: {
    alignItems: "flex-start",
  },
  profileName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E293B",
  },
  profileRole: {
    fontSize: 12,
    color: "#64748B",
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.1)",
  },
  dropdownPosition: {
    position: "absolute",
    top: 80, // Height of header
    right: 20,
    alignItems: "flex-end",
  },
  dropdownMenu: {
    width: 240,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    overflow: "hidden",
  },
  menuUserInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    backgroundColor: "#F8FAFC",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  menuAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  menuAvatarText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  menuUserDetails: {
    flex: 1,
  },
  menuUserName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 2,
  },
  menuUserRole: {
    fontSize: 12,
    color: "#64748B",
  },
  menuItems: {
    padding: 8,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 8,
    marginBottom: 4,
  },
  menuItemDestructive: {
    // Style for logout item
  },
  menuItemText: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "500",
    flex: 1,
  },
  menuItemTextDestructive: {
    color: "#EF4444",
    fontWeight: "600",
  },
});
