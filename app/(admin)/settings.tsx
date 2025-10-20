import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { supabase } from "../../lib/supabase";

export default function Settings() {
  const [settings, setSettings] = useState({
    notifications: true,
    emailReports: true,
    autoApprove: false,
    darkMode: false,
    twoFactor: true,
  });
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    phone: "",
    department: "",
    position: "",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      // Ambil user profile dari Supabase (misal: tabel 'users' dengan role admin)
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("role", "admin")
        .single();
      if (error) throw error;
      setUserData({
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
        department: data.department || "",
        position: data.position || "",
      });
      // Ambil settings jika ada (misal: dari tabel 'settings' atau field json di users)
      if (data.settings) {
        setSettings({ ...settings, ...data.settings });
      }
    } catch (err) {
      // Bisa tampilkan error jika mau
    } finally {
      setLoading(false);
    }
  };

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // Update profile dan settings ke Supabase
      const { error } = await supabase
        .from("users")
        .update({
          name: userData.name,
          email: userData.email,
          phone: userData.phone,
          department: userData.department,
          position: userData.position,
          settings: settings,
        })
        .eq("role", "admin");
      if (error) throw error;
      Alert.alert("Berhasil", "Pengaturan berhasil disimpan");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Gagal menyimpan pengaturan");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    Alert.alert(
      "Reset Pengaturan",
      "Apakah Anda yakin ingin mengembalikan pengaturan ke default?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            setSettings({
              notifications: true,
              emailReports: true,
              autoApprove: false,
              darkMode: false,
              twoFactor: true,
            });
            setLoading(true);
            try {
              const { error } = await supabase
                .from("users")
                .update({
                  settings: {
                    notifications: true,
                    emailReports: true,
                    autoApprove: false,
                    darkMode: false,
                    twoFactor: true,
                  },
                })
                .eq("role", "admin");
              if (error) throw error;
              Alert.alert("Berhasil", "Pengaturan telah direset ke default");
            } catch (err: any) {
              Alert.alert("Error", err.message || "Gagal reset pengaturan");
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const securityItems = [
    {
      icon: "lock-closed",
      title: "Autentikasi 2 Faktor",
      description: "Tambahkan lapisan keamanan ekstra untuk akun Anda",
      enabled: settings.twoFactor,
      onToggle: () => toggleSetting("twoFactor"),
      color: "#10B981",
    },
    {
      icon: "finger-print",
      title: "Biometric Login",
      description: "Gunakan sidik jari atau wajah untuk login",
      enabled: false,
      onToggle: () => {},
      color: "#8B5CF6",
    },
    {
      icon: "shield-checkmark",
      title: "Sesi Aktif",
      description: "Kelola perangkat yang terhubung",
      enabled: true,
      onToggle: () => {},
      color: "#06B6D4",
    },
  ];

  const notificationItems = [
    {
      icon: "notifications",
      title: "Notifikasi Aplikasi",
      description: "Terima notifikasi push untuk permohonan baru",
      enabled: settings.notifications,
      onToggle: () => toggleSetting("notifications"),
      color: "#F59E0B",
    },
    {
      icon: "mail",
      title: "Laporan Email",
      description: "Kirim laporan mingguan ke email",
      enabled: settings.emailReports,
      onToggle: () => toggleSetting("emailReports"),
      color: "#EF4444",
    },
    {
      icon: "alert-circle",
      title: "Pengingat Cuti",
      description: "Notifikasi untuk cuti yang akan berakhir",
      enabled: true,
      onToggle: () => {},
      color: "#06B6D4",
    },
  ];

  const systemItems = [
    {
      icon: "flash",
      title: "Auto-approve Cuti",
      description: "Otomatis menyetujui cuti di bawah 3 hari",
      enabled: settings.autoApprove,
      onToggle: () => toggleSetting("autoApprove"),
      color: "#10B981",
    },
    {
      icon: "moon",
      title: "Mode Gelap",
      description: "Tampilan gelap untuk kenyamanan mata",
      enabled: settings.darkMode,
      onToggle: () => toggleSetting("darkMode"),
      color: "#8B5CF6",
    },
    {
      icon: "language",
      title: "Bahasa",
      description: "Indonesia",
      enabled: true,
      onToggle: () => {},
      color: "#F59E0B",
    },
  ];

  const SettingItem = ({
    icon,
    title,
    description,
    enabled,
    onToggle,
    color,
  }: {
    icon: string;
    title: string;
    description: string;
    enabled: boolean;
    onToggle: () => void;
    color: string;
  }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingInfo}>
        <View style={[styles.settingIcon, { backgroundColor: `${color}20` }]}>
          <Ionicons name={icon as any} size={20} color={color} />
        </View>
        <View style={styles.settingDetails}>
          <Text style={styles.settingTitle}>{title}</Text>
          <Text style={styles.settingDescription}>{description}</Text>
        </View>
      </View>
      <Switch
        value={enabled}
        onValueChange={onToggle}
        trackColor={{ false: "#E2E8F0", true: color }}
        thumbColor={enabled ? "#fff" : "#f4f3f4"}
      />
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {loading && (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            padding: 40,
          }}
        >
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={{ marginTop: 16, color: "#64748B" }}>
            Memuat data pengaturan...
          </Text>
        </View>
      )}
      {/* Header Banner */}
      <LinearGradient
        colors={["#2563EB", "#7C3AED"]}
        style={styles.welcomeBanner}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={styles.welcomeTitle}>Pengaturan ⚙️</Text>
        <Text style={styles.welcomeSubtitle}>
          Kelola preferensi dan konfigurasi sistem
        </Text>
      </LinearGradient>

      {/* Profile Section */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Profil Admin</CardTitle>
        </CardHeader>
        <CardContent>
          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>AU</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{userData.name}</Text>
              <Text style={styles.profileRole}>{userData.position}</Text>
              <Text style={styles.profileDepartment}>
                {userData.department}
              </Text>
            </View>
          </View>

          <View style={styles.form}>
            <View style={styles.formRow}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Nama Lengkap</Text>
                <Input
                  value={userData.name}
                  onChangeText={(text) =>
                    setUserData((prev) => ({ ...prev, name: text }))
                  }
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Email</Text>
                <Input
                  value={userData.email}
                  onChangeText={(text) =>
                    setUserData((prev) => ({ ...prev, email: text }))
                  }
                  style={styles.input}
                  keyboardType="email-address"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Telepon</Text>
                <Input
                  value={userData.phone}
                  onChangeText={(text) =>
                    setUserData((prev) => ({ ...prev, phone: text }))
                  }
                  style={styles.input}
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Posisi</Text>
                <Input
                  value={userData.position}
                  onChangeText={(text) =>
                    setUserData((prev) => ({ ...prev, position: text }))
                  }
                  style={styles.input}
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Departemen</Text>
                <Input
                  value={userData.department}
                  onChangeText={(text) =>
                    setUserData((prev) => ({ ...prev, department: text }))
                  }
                  style={styles.input}
                />
              </View>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Keamanan</CardTitle>
        </CardHeader>
        <CardContent>
          {securityItems.map((item, index) => (
            <SettingItem key={index} {...item} />
          ))}
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Notifikasi</CardTitle>
        </CardHeader>
        <CardContent>
          {notificationItems.map((item, index) => (
            <SettingItem key={index} {...item} />
          ))}
        </CardContent>
      </Card>

      {/* System Preferences */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Preferensi Sistem</CardTitle>
        </CardHeader>
        <CardContent>
          {systemItems.map((item, index) => (
            <SettingItem key={index} {...item} />
          ))}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <Card style={styles.section}>
        <CardContent>
          <View style={styles.actionButtons}>
            <Button title="Simpan Perubahan" onPress={handleSave} size="lg" />
            <Button
              title="Reset ke Default"
              variant="outline"
              onPress={handleReset}
              size="lg"
            />
          </View>
        </CardContent>
      </Card>

      {/* App Info */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Informasi Aplikasi</CardTitle>
        </CardHeader>
        <CardContent>
          <View style={styles.appInfo}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Versi</Text>
              <Text style={styles.infoValue}>2.1.0</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Build Number</Text>
              <Text style={styles.infoValue}>2024.12.1</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Developer</Text>
              <Text style={styles.infoValue}>PT. Company Indonesia</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Support</Text>
              <Text style={styles.infoValue}>support@company.com</Text>
            </View>
          </View>
        </CardContent>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  welcomeBanner: {
    padding: 24,
    margin: 16,
    borderRadius: 16,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: "#E0E7FF",
  },
  section: {
    margin: 16,
    marginTop: 0,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  avatarText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 4,
  },
  profileRole: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 2,
  },
  profileDepartment: {
    fontSize: 12,
    color: "#94A3B8",
  },
  form: {
    gap: 16,
  },
  formRow: {
    flexDirection: "row",
    gap: 12,
  },
  formGroup: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderColor: "#E2E8F0",
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  settingInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  settingDetails: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    color: "#64748B",
  },
  actionButtons: {
    gap: 12,
  },
  appInfo: {
    gap: 12,
  },
  infoItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 14,
    color: "#1E293B",
    fontWeight: "600",
  },
});
