import { useEffect, useState } from "react";

import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { supabase } from "../../lib/supabase";

type LeaveRequest = {
  id: number;
  type: string;
  start_date: string;
  end_date: string | null;
  status: "pending" | "approved" | "rejected";
  days: number;
  reason: string;
  created_at: string;
};

export default function LeaveHistory() {
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [leaveHistory, setLeaveHistory] = useState<LeaveRequest[]>([]);

  useEffect(() => {
    // Initial fetch
    fetchLeaveHistory();

    // Set up real-time subscription
    const subscription = supabase
      .channel("leave_requests_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "leave_requests",
        },
        (payload) => {
          console.log("Real-time update:", payload);
          fetchLeaveHistory();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchLeaveHistory = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from("leave_requests")
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;

      setLeaveHistory(data || []);
    } catch (err) {
      console.error("Error fetching leave history:", err);
      setError(
        err instanceof Error ? err.message : "Error fetching leave history"
      );
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "#10B981";
      case "pending":
        return "#F59E0B";
      case "rejected":
        return "#EF4444";
      default:
        return "#64748B";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "approved":
        return "Disetujui";
      case "pending":
        return "Menunggu";
      case "rejected":
        return "Ditolak";
      default:
        return status;
    }
  };

  const filteredLeaves =
    filter === "all"
      ? leaveHistory
      : leaveHistory.filter((leave) => leave.status === filter);

  const stats = {
    total: leaveHistory.length,
    pending: leaveHistory.filter((l) => l.status === "pending").length,
    approved: leaveHistory.filter((l) => l.status === "approved").length,
    rejected: leaveHistory.filter((l) => l.status === "rejected").length,
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Riwayat Cuti 📋</Text>
        <Text style={styles.subtitle}>Pantau semua pengajuan cuti Anda</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsGrid}>
        <LinearGradient
          colors={["#06B6D4", "#0891B2"]}
          style={styles.statCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={styles.statCardLabel}>Total Pengajuan</Text>
          <Text style={styles.statCardValue}>{stats.total}</Text>
        </LinearGradient>

        <LinearGradient
          colors={["#F59E0B", "#D97706"]}
          style={styles.statCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={styles.statCardLabel}>Menunggu</Text>
          <Text style={styles.statCardValue}>{stats.pending}</Text>
        </LinearGradient>

        <LinearGradient
          colors={["#10B981", "#059669"]}
          style={styles.statCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={styles.statCardLabel}>Disetujui</Text>
          <Text style={styles.statCardValue}>{stats.approved}</Text>
        </LinearGradient>

        <LinearGradient
          colors={["#EF4444", "#DC2626"]}
          style={styles.statCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={styles.statCardLabel}>Ditolak</Text>
          <Text style={styles.statCardValue}>{stats.rejected}</Text>
        </LinearGradient>
      </View>

      {/* Filter Buttons */}
      <Card style={styles.section}>
        <CardContent>
          <View style={styles.filterContainer}>
            <TouchableOpacity
              style={[
                styles.filterButton,
                filter === "all" && styles.filterButtonActive,
              ]}
              onPress={() => setFilter("all")}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === "all" && styles.filterTextActive,
                ]}
              >
                Semua
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterButton,
                filter === "pending" && styles.filterButtonActive,
              ]}
              onPress={() => setFilter("pending")}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === "pending" && styles.filterTextActive,
                ]}
              >
                Menunggu
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterButton,
                filter === "approved" && styles.filterButtonActive,
              ]}
              onPress={() => setFilter("approved")}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === "approved" && styles.filterTextActive,
                ]}
              >
                Disetujui
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterButton,
                filter === "rejected" && styles.filterButtonActive,
              ]}
              onPress={() => setFilter("rejected")}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === "rejected" && styles.filterTextActive,
                ]}
              >
                Ditolak
              </Text>
            </TouchableOpacity>
          </View>
        </CardContent>
      </Card>

      {/* Leave History List */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Daftar Pengajuan Cuti</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#06B6D4" />
              <Text style={styles.loadingText}>Memuat data cuti...</Text>
            </View>
          ) : error ? (
            <View style={styles.emptyState}>
              <Ionicons name="alert-circle" size={48} color="#EF4444" />
              <Text style={styles.emptyText}>Gagal memuat data</Text>
              <Text style={styles.emptySubtext}>{error}</Text>
            </View>
          ) : filteredLeaves.length > 0 ? (
            filteredLeaves.map((leave) => (
              <View key={leave.id} style={styles.leaveItem}>
                <View style={styles.leaveIcon}>
                  <Ionicons name="calendar" size={20} color="#06B6D4" />
                </View>
                <View style={styles.leaveContent}>
                  <Text style={styles.leaveType}>{leave.type}</Text>
                  <Text style={styles.leaveDate}>
                    {leave.end_date
                      ? `${new Date(leave.start_date).toLocaleDateString(
                          "id-ID",
                          { day: "2-digit", month: "short", year: "numeric" }
                        )} - ${new Date(leave.end_date).toLocaleDateString(
                          "id-ID",
                          { day: "2-digit", month: "short", year: "numeric" }
                        )}`
                      : new Date(leave.start_date).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                  </Text>
                  <Text style={styles.leaveDays}>{leave.days} hari</Text>
                  <Text style={styles.leaveReason}>{leave.reason}</Text>
                  <Text style={styles.leaveSubmitted}>
                    Diajukan:{" "}
                    {new Date(leave.created_at).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(leave.status) },
                  ]}
                >
                  <Text style={styles.statusText}>
                    {getStatusText(leave.status)}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="document-text" size={48} color="#CBD5E1" />
              <Text style={styles.emptyText}>Tidak ada data cuti</Text>
              <Text style={styles.emptySubtext}>
                {filter === "all"
                  ? "Belum ada pengajuan cuti"
                  : `Tidak ada cuti dengan status ${getStatusText(filter)}`}
              </Text>
            </View>
          )}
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
  loadingContainer: {
    padding: 40,
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#64748B",
  },
  header: {
    padding: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#64748B",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 16,
    gap: 12,
  },
  statCard: {
    width: "47%",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  statCardLabel: {
    fontSize: 12,
    color: "#fff",
    opacity: 0.9,
    marginBottom: 8,
  },
  statCardValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },
  section: {
    margin: 16,
    marginTop: 0,
  },
  filterContainer: {
    flexDirection: "row",
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
  },
  filterButtonActive: {
    backgroundColor: "#06B6D4",
    borderColor: "#06B6D4",
  },
  filterText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#64748B",
  },
  filterTextActive: {
    color: "#fff",
  },
  leaveItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 16,
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  leaveIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: "#F0F9FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  leaveContent: {
    flex: 1,
  },
  leaveType: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 4,
  },
  leaveDate: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 2,
  },
  leaveDays: {
    fontSize: 12,
    color: "#06B6D4",
    fontWeight: "500",
    marginBottom: 4,
  },
  leaveReason: {
    fontSize: 12,
    color: "#64748B",
    fontStyle: "italic",
    marginBottom: 2,
  },
  leaveSubmitted: {
    fontSize: 11,
    color: "#94A3B8",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  statusText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#fff",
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
});
