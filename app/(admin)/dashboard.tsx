import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { supabase } from "../../lib/supabase";

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([
    {
      label: "Total Karyawan",
      value: 0,
      color: "#06B6D4",
      icon: "people",
      change: "",
    },
    {
      label: "Cuti Pending",
      value: 0,
      color: "#F59E0B",
      icon: "time",
      change: "",
    },
    {
      label: "Cuti Disetujui",
      value: 0,
      color: "#10B981",
      icon: "checkmark-circle",
      change: "",
    },
    {
      label: "Cuti Ditolak",
      value: 0,
      color: "#EF4444",
      icon: "close-circle",
      change: "",
    },
  ]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch stats
      const { data: employees, error: empError } = await supabase
        .from("employees")
        .select("*");
      const { data: leaves, error: leaveError } = await supabase
        .from("leave_requests")
        .select("*");
      if (empError || leaveError) throw empError || leaveError;

      const totalEmployees = employees.length;
      const pending = leaves.filter((l) => l.status === "pending");
      const approved = leaves.filter((l) => l.status === "approved");
      const rejected = leaves.filter((l) => l.status === "rejected");

      setStats([
        {
          label: "Total Karyawan",
          value: totalEmployees,
          color: "#06B6D4",
          icon: "people",
          change: "",
        },
        {
          label: "Cuti Pending",
          value: pending.length,
          color: "#F59E0B",
          icon: "time",
          change: `${pending.length} menunggu approval`,
        },
        {
          label: "Cuti Disetujui",
          value: approved.length,
          color: "#10B981",
          icon: "checkmark-circle",
          change: "Bulan ini",
        },
        {
          label: "Cuti Ditolak",
          value: rejected.length,
          color: "#EF4444",
          icon: "close-circle",
          change: "Tahun ini",
        },
      ]);

      setPendingRequests(
        pending.slice(0, 3).map((l) => ({
          id: l.id,
          name: l.employee_name || l.employee || "-",
          type: l.type,
          date: l.date,
          days: l.days,
          department: l.department,
        }))
      );

      // Recent activities: ambil 5 pengajuan terbaru
      setRecentActivities(
        leaves.slice(0, 5).map((l) => ({
          id: l.id,
          action:
            l.status === "approved"
              ? "Cuti Disetujui"
              : l.status === "pending"
              ? "Pengajuan Baru"
              : "Cuti Ditolak",
          description: `${l.employee_name || l.employee || "-"} - ${l.type}`,
          time: l.submitted_at ? new Date(l.submitted_at).toLocaleString() : "",
          type:
            l.status === "approved"
              ? "success"
              : l.status === "pending"
              ? "info"
              : "warning",
        }))
      );
    } catch (err) {
      // Bisa tambahkan Alert di sini jika mau
    } finally {
      setLoading(false);
    }
  };

  const handleReviewLeave = (id: number) => {
    router.replace("/(admin)/leave-approval");
  };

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
            Memuat data dashboard...
          </Text>
        </View>
      )}
      {/* Welcome Banner */}
      <LinearGradient
        colors={["#2563EB", "#7C3AED"]}
        style={styles.welcomeBanner}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={styles.welcomeTitle}>Selamat Datang, Admin! 👋</Text>
        <Text style={styles.welcomeSubtitle}>
          Kelola permohonan cuti dan data karyawan
        </Text>
      </LinearGradient>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        {stats.map((stat, index) => (
          <Card key={index} style={styles.statCard}>
            <CardContent>
              <View style={styles.statContent}>
                <View>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statChange}>{stat.change}</Text>
                </View>
                <View
                  style={[
                    styles.statIcon,
                    { backgroundColor: `${stat.color}20` },
                  ]}
                >
                  <Ionicons
                    name={stat.icon as any}
                    size={24}
                    color={stat.color}
                  />
                </View>
              </View>
            </CardContent>
          </Card>
        ))}
      </View>

      {/* Quick Actions */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.replace("/(admin)/leave-approval")}
            >
              <LinearGradient
                colors={["#06B6D4", "#2563EB"]}
                style={styles.actionIcon}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Ionicons name="document-text" size={24} color="#fff" />
              </LinearGradient>
              <Text style={styles.actionTitle}>Kelola Cuti</Text>
              <Text style={styles.actionSubtitle}>8 pending approval</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.replace("/(admin)/employees")}
            >
              <LinearGradient
                colors={["#10B981", "#059669"]}
                style={styles.actionIcon}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Ionicons name="people" size={24} color="#fff" />
              </LinearGradient>
              <Text style={styles.actionTitle}>Data Karyawan</Text>
              <Text style={styles.actionSubtitle}>124 karyawan aktif</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.replace("/(admin)/reports")}
            >
              <LinearGradient
                colors={["#F59E0B", "#D97706"]}
                style={styles.actionIcon}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Ionicons name="bar-chart" size={24} color="#fff" />
              </LinearGradient>
              <Text style={styles.actionTitle}>Laporan</Text>
              <Text style={styles.actionSubtitle}>Analisis data cuti</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.replace("/(admin)/settings")}
            >
              <LinearGradient
                colors={["#8B5CF6", "#7C3AED"]}
                style={styles.actionIcon}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Ionicons name="settings" size={24} color="#fff" />
              </LinearGradient>
              <Text style={styles.actionTitle}>Pengaturan</Text>
              <Text style={styles.actionSubtitle}>System configuration</Text>
            </TouchableOpacity>
          </View>
        </CardContent>
      </Card>

      {/* Pending Requests */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Permohonan Cuti Pending</CardTitle>
        </CardHeader>
        <CardContent>
          {pendingRequests.map((request) => (
            <View key={request.id} style={styles.requestItem}>
              <View style={styles.requestIcon}>
                <Ionicons name="person" size={20} color="#2563EB" />
              </View>
              <View style={styles.requestContent}>
                <Text style={styles.requestName}>{request.name}</Text>
                <Text style={styles.requestType}>{request.type}</Text>
                <Text style={styles.requestDate}>
                  {request.date} • {request.days} hari
                </Text>
                <Text style={styles.requestDepartment}>
                  {request.department}
                </Text>
              </View>
              <View style={styles.requestActions}>
                <Button
                  title="Review"
                  size="sm"
                  onPress={() => handleReviewLeave(request.id)}
                />
              </View>
            </View>
          ))}
          {pendingRequests.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="checkmark-done" size={48} color="#CBD5E1" />
              <Text style={styles.emptyText}>Tidak ada permohonan pending</Text>
              <Text style={styles.emptySubtext}>
                Semua pengajuan cuti telah diproses
              </Text>
            </View>
          )}
        </CardContent>
      </Card>

      {/* Recent Activities */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Aktivitas Terbaru</CardTitle>
        </CardHeader>
        <CardContent>
          {recentActivities.map((activity) => (
            <View key={activity.id} style={styles.activityItem}>
              <View
                style={[
                  styles.activityIcon,
                  activity.type === "success" && styles.activitySuccess,
                  activity.type === "warning" && styles.activityWarning,
                  activity.type === "info" && styles.activityInfo,
                ]}
              >
                <Ionicons
                  name={
                    activity.type === "success"
                      ? "checkmark"
                      : activity.type === "warning"
                      ? "warning"
                      : "information"
                  }
                  size={16}
                  color="#fff"
                />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityAction}>{activity.action}</Text>
                <Text style={styles.activityDescription}>
                  {activity.description}
                </Text>
                <Text style={styles.activityTime}>{activity.time}</Text>
              </View>
            </View>
          ))}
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
    borderRadius: 12,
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
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 16,
    gap: 12,
  },
  statCard: {
    width: "47%",
  },
  statContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  statLabel: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 2,
  },
  statChange: {
    fontSize: 10,
    color: "#10B981",
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  section: {
    margin: 16,
    marginTop: 0,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  actionCard: {
    width: "47%",
    padding: 16,
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 4,
    textAlign: "center",
  },
  actionSubtitle: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
  },
  requestItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  requestIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  requestContent: {
    flex: 1,
  },
  requestName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 4,
  },
  requestType: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 2,
  },
  requestDate: {
    fontSize: 12,
    color: "#94A3B8",
    marginBottom: 2,
  },
  requestDepartment: {
    fontSize: 11,
    color: "#06B6D4",
    fontWeight: "500",
  },
  requestActions: {
    marginLeft: 12,
  },
  emptyState: {
    alignItems: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#64748B",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#94A3B8",
    textAlign: "center",
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    marginBottom: 8,
  },
  activityIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#06B6D4",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  activitySuccess: {
    backgroundColor: "#10B981",
  },
  activityWarning: {
    backgroundColor: "#F59E0B",
  },
  activityInfo: {
    backgroundColor: "#06B6D4",
  },
  activityContent: {
    flex: 1,
  },
  activityAction: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 2,
  },
  activityDescription: {
    fontSize: 13,
    color: "#64748B",
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 11,
    color: "#94A3B8",
  },
});
