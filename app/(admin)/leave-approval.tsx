import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
import { Input } from "../../components/ui/input";
import { supabase } from "../../lib/supabase";

export default function LeaveApproval() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("pending");
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchLeaveRequests();
  }, []);

  const fetchLeaveRequests = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("leave_requests")
        .select("*")
        .order("submitted_at", { ascending: false });
      if (error) throw error;
      setLeaveRequests(data || []);
    } catch (err: any) {
      Alert.alert("Error", err.message || "Gagal memuat data cuti");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: number) => {
    Alert.alert("Konfirmasi", "Apakah Anda yakin ingin menyetujui cuti ini?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Setujui",
        onPress: async () => {
          try {
            const { error } = await supabase
              .from("leave_requests")
              .update({ status: "approved" })
              .eq("id", id);
            if (error) throw error;
            Alert.alert("Sukses", "Cuti berhasil disetujui!");
            fetchLeaveRequests();
          } catch (err: any) {
            Alert.alert("Error", err.message || "Gagal menyetujui cuti");
          }
        },
      },
    ]);
  };

  const handleReject = async (id: number) => {
    Alert.alert("Konfirmasi", "Apakah Anda yakin ingin menolak cuti ini?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Tolak",
        style: "destructive",
        onPress: async () => {
          try {
            const { error } = await supabase
              .from("leave_requests")
              .update({ status: "rejected" })
              .eq("id", id);
            if (error) throw error;
            Alert.alert("Sukses", "Cuti berhasil ditolak!");
            fetchLeaveRequests();
          } catch (err: any) {
            Alert.alert("Error", err.message || "Gagal menolak cuti");
          }
        },
      },
    ]);
  };

  const handleViewDetails = (request: any) => {
    setSelectedRequest(request);
    Alert.alert(
      `Detail Cuti ${request.employee_name || request.employee}`,
      `Alasan: ${request.reason}`
    );
  };

  const approvedRequests = leaveRequests.filter(
    (req) => req.status === "approved"
  );
  const rejectedRequests = leaveRequests.filter(
    (req) => req.status === "rejected"
  );
  const pendingRequests = leaveRequests.filter(
    (req) => req.status === "pending"
  );
  const filteredByStatus =
    filter === "all"
      ? leaveRequests
      : leaveRequests.filter((request) => request.status === filter);

  const filteredRequests = filteredByStatus.filter(
    (req) =>
      (req.employee_name || req.employee || "")
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      (req.type || "").toLowerCase().includes(searchQuery.toLowerCase())
  );
  const stats = {
    total: leaveRequests.length,
    pending: pendingRequests.length,
    approved: approvedRequests.length,
    rejected: rejectedRequests.length,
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
            Memuat data cuti...
          </Text>
        </View>
      )}
      <View style={styles.header}>
        <Text style={styles.title}>Persetujuan Cuti 📋</Text>
        <Text style={styles.subtitle}>
          Kelola semua permohonan cuti karyawan
        </Text>
      </View>

      {/* Stats Overview */}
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

      {/* Filter Bar */}
      <Card style={styles.section}>
        <CardContent>
          <View style={styles.filterBar}>
            <View style={styles.searchContainer}>
              <Ionicons
                name="search"
                size={20}
                color="#64748B"
                style={styles.searchIcon}
              />
              <Input
                placeholder="Cari karyawan atau jenis cuti..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                style={styles.searchInput}
              />
            </View>
            <View style={styles.filterButtons}>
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
                  Pending ({stats.pending})
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* Leave Requests */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Daftar Permohonan Cuti</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredRequests.length > 0 ? (
            filteredRequests.map((request) => (
              <View key={request.id} style={styles.requestCard}>
                <View style={styles.requestHeader}>
                  <View style={styles.employeeInfo}>
                    <LinearGradient
                      colors={["#2563EB", "#7C3AED"]}
                      style={styles.avatar}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <Text style={styles.avatarText}>
                        {(request.employee_name || request.employee || "??")
                          .split(" ")
                          .map((n: string) => n[0])
                          .join("")}
                      </Text>
                    </LinearGradient>
                    <View>
                      <Text style={styles.employeeName}>
                        {request.employee}
                      </Text>
                      <Text style={styles.employeeDetails}>
                        {request.position} • {request.department}
                      </Text>
                      <Text style={styles.employeeId}>
                        {request.employeeId}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.dateBadge}>
                    <Text style={styles.dateText}>{request.date}</Text>
                    <Text style={styles.daysText}>{request.days} hari</Text>
                  </View>
                </View>

                <View style={styles.leaveDetails}>
                  <View style={styles.leaveType}>
                    <Ionicons name="calendar" size={16} color="#06B6D4" />
                    <Text style={styles.leaveTypeText}>{request.type}</Text>
                  </View>
                  <View style={styles.quotaInfo}>
                    <Text style={styles.quotaText}>
                      Sisa kuota: {request.remainingQuota} hari
                    </Text>
                  </View>
                </View>

                <Text style={styles.reasonText}>
                  &ldquo;{request.reason}&rdquo;
                </Text>

                <View style={styles.requestFooter}>
                  <Text style={styles.submittedDate}>
                    Diajukan: {request.submittedDate}
                  </Text>
                  {request.status === "pending" ? (
                    <View style={styles.actionButtons}>
                      <Button
                        title="Setujui"
                        onPress={() => handleApprove(request.id)}
                        size="sm"
                      />
                      <Button
                        title="Tolak"
                        variant="destructive"
                        onPress={() => handleReject(request.id)}
                        size="sm"
                      />
                      <Button
                        title="Detail"
                        variant="outline"
                        onPress={() => handleViewDetails(request)}
                        size="sm"
                      />
                    </View>
                  ) : (
                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor:
                            request.status === "approved"
                              ? "#D1FAE5"
                              : "#FEE2E2",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          {
                            color:
                              request.status === "approved"
                                ? "#065F46"
                                : "#991B1B",
                          },
                        ]}
                      >
                        {getStatusText(request.status)}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="document-text" size={48} color="#CBD5E1" />
              <Text style={styles.emptyText}>Tidak ada permohonan cuti</Text>
              <Text style={styles.emptySubtext}>
                {filter === "all"
                  ? "Semua pengajuan cuti telah diproses"
                  : `Tidak ada cuti dengan status ${getStatusText(filter)}`}
              </Text>
            </View>
          )}
        </CardContent>
      </Card>

      {/* Approval Guidelines */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Panduan Persetujuan</CardTitle>
        </CardHeader>
        <CardContent>
          <View style={styles.guidelines}>
            <View style={styles.guidelineItem}>
              <Ionicons name="checkmark-circle" size={20} color="#10B981" />
              <Text style={styles.guidelineText}>
                <Text style={styles.guidelineTitle}>Setujui jika: </Text>
                Kuota mencukupi, alasan jelas, dan tidak bentrok dengan jadwal
                penting
              </Text>
            </View>
            <View style={styles.guidelineItem}>
              <Ionicons name="close-circle" size={20} color="#EF4444" />
              <Text style={styles.guidelineText}>
                <Text style={styles.guidelineTitle}>Tolak jika: </Text>
                Kuota tidak mencukupi, alasan tidak jelas, atau bentrok dengan
                deadline project
              </Text>
            </View>
            <View style={styles.guidelineItem}>
              <Ionicons name="information-circle" size={20} color="#06B6D4" />
              <Text style={styles.guidelineText}>
                <Text style={styles.guidelineTitle}>Perhatian: </Text>
                Beri penjelasan jika menolak dan pastikan komunikasi yang jelas
                dengan karyawan
              </Text>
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
  filterBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  searchContainer: {
    flex: 1,
    position: "relative",
  },
  searchIcon: {
    position: "absolute",
    left: 12,
    top: 12,
    zIndex: 1,
  },
  searchInput: {
    paddingLeft: 40,
  },
  filterButtons: {
    flexDirection: "row",
    gap: 8,
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  filterButtonActive: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },
  filterText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#64748B",
  },
  filterTextActive: {
    color: "#fff",
  },
  requestCard: {
    backgroundColor: "#F8FAFC",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  requestHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  employeeInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  employeeName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 2,
  },
  employeeDetails: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 2,
  },
  employeeId: {
    fontSize: 11,
    color: "#94A3B8",
  },
  dateBadge: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  dateText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#2563EB",
    marginBottom: 2,
  },
  daysText: {
    fontSize: 11,
    color: "#64748B",
  },
  leaveDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  leaveType: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  leaveTypeText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#06B6D4",
  },
  quotaInfo: {
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  quotaText: {
    fontSize: 11,
    fontWeight: "500",
    color: "#10B981",
  },
  reasonText: {
    fontSize: 14,
    color: "#64748B",
    lineHeight: 20,
    marginBottom: 12,
    fontStyle: "italic",
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#E2E8F0",
  },
  requestFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  submittedDate: {
    fontSize: 11,
    color: "#94A3B8",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 8,
  },
  /* Added missing styles for status badge and text used when a request is not pending */
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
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
  guidelines: {
    gap: 12,
  },
  guidelineItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 12,
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
  },
  guidelineText: {
    fontSize: 14,
    color: "#64748B",
    lineHeight: 20,
    flex: 1,
  },
  guidelineTitle: {
    fontWeight: "600",
    color: "#1E293B",
  },
});
