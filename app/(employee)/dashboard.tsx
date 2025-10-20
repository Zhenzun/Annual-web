import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { supabase } from "../../lib/supabase";

export default function EmployeeDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [leaveStats, setLeaveStats] = useState({
    total: 0,
    used: 0,
    remaining: 0,
    pending: 0,
    quota: 0,
  });
  const [upcoming, setUpcoming] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const userResp: any = await supabase.auth.getUser();
        const currentUser = userResp?.data?.user;
        const userError = userResp?.error;
        if (userError || !currentUser)
          throw new Error("Gagal mendapatkan data user");
        setUser(currentUser);

        const usageResp: any = await supabase
          .from("leave_usage")
          .select("*")
          .eq("user_id", currentUser.id);
        const usage = usageResp?.data;
        const usageError = usageResp?.error;
        if (usageError) throw new Error("Gagal mengambil data cuti");
        const quota = usage?.[0]?.quota || 12;
        const used = usage?.[0]?.used_days || 0;
        const remaining = quota - used;

        const pendingResp: any = await supabase
          .from("leave_requests")
          .select("*")
          .eq("user_id", currentUser.id)
          .eq("status", "pending");
        const pendingLeaves = pendingResp?.data || [];
        const pendingError = pendingResp?.error;
        if (pendingError) throw new Error("Gagal mengambil data cuti pending");

        const approvedResp: any = await supabase
          .from("leave_requests")
          .select("*, leave_types(label)")
          .eq("user_id", currentUser.id)
          .eq("status", "approved")
          .gte("start_date", new Date().toISOString().slice(0, 10))
          .order("start_date", { ascending: true });
        const approvedLeaves = approvedResp?.data || [];
        const approvedError = approvedResp?.error;
        if (approvedError)
          throw new Error("Gagal mengambil data cuti disetujui");

        setLeaveStats({
          total: used + (remaining > 0 ? remaining : 0),
          used,
          remaining,
          pending: pendingLeaves.length,
          quota,
        });
        setUpcoming(approvedLeaves[0] || null);
      } catch (e: any) {
        setError(e.message || "Terjadi kesalahan");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Selamat Pagi";
    if (hour < 18) return "Selamat Siang";
    return "Selamat Malam";
  };

  return (
    <ScrollView style={styles.container}>
      <LinearGradient
        colors={["#06B6D4", "#2563EB"]}
        style={styles.welcomeBanner}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={styles.welcomeTitle}>
          {getGreeting()},{" "}
          {user?.user_metadata?.name || user?.email || "Karyawan"}! 🎉
        </Text>
        <Text style={styles.welcomeSubtitle}>
          Ready untuk ajukan cuti hari ini?
        </Text>
      </LinearGradient>

      {error && (
        <View style={{ margin: 16 }}>
          <Text style={{ color: "red" }}>{error}</Text>
        </View>
      )}

      <View style={styles.statsGrid}>
        <Card style={styles.statCard}>
          <CardContent>
            <View style={styles.statContent}>
              <View>
                <Text style={styles.statLabel}>Sisa Cuti Tahun Ini</Text>
                <Text style={styles.statValue}>{leaveStats.remaining}</Text>
                <Text style={styles.statSubtitle}>
                  dari {leaveStats.quota} hari
                </Text>
              </View>
              <View style={[styles.statIcon, { backgroundColor: "#EFF6FF" }]}>
                <Ionicons name="calendar" size={24} color="#06B6D4" />
              </View>
            </View>
          </CardContent>
        </Card>

        <Card style={styles.statCard}>
          <CardContent>
            <View style={styles.statContent}>
              <View>
                <Text style={styles.statLabel}>Cuti Pending</Text>
                <Text style={styles.statValue}>{leaveStats.pending}</Text>
                <Text style={styles.statSubtitle}>menunggu approval</Text>
              </View>
              <View style={[styles.statIcon, { backgroundColor: "#FEF3C7" }]}>
                <Ionicons name="time" size={24} color="#F59E0B" />
              </View>
            </View>
          </CardContent>
        </Card>
      </View>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <View style={styles.actionsGrid}>
            <Button
              title="Ajukan Cuti Baru"
              onPress={() => router.push("/(employee)/apply-leave")}
              size="lg"
            />
            <Button
              title="Lihat Riwayat Cuti"
              variant="outline"
              onPress={() => router.push("/(employee)/leave-history")}
              size="lg"
            />
          </View>
        </CardContent>
      </Card>

      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Upcoming Time Off</CardTitle>
        </CardHeader>
        <CardContent>
          {upcoming ? (
            <View style={styles.upcomingItem}>
              <View style={styles.upcomingIcon}>
                <Ionicons name="calendar" size={20} color="#fff" />
              </View>
              <View style={styles.upcomingContent}>
                <Text style={styles.upcomingTitle}>
                  {upcoming.leave_types?.label || "Cuti"}
                </Text>
                <Text style={styles.upcomingDate}>
                  {upcoming.start_date} - {upcoming.end_date}
                </Text>
                <Text style={styles.upcomingStatus}>Disetujui</Text>
              </View>
              <View style={styles.upcomingDays}>
                <Text style={styles.daysCount}>
                  {(() => {
                    const start = new Date(upcoming.start_date);
                    const end = new Date(upcoming.end_date);
                    return (
                      Math.round(
                        (end.getTime() - start.getTime()) /
                          (1000 * 60 * 60 * 24)
                      ) + 1
                    );
                  })()}
                </Text>
                <Text style={styles.daysLabel}>hari lagi</Text>
              </View>
            </View>
          ) : (
            <Text style={{ color: "#64748B", textAlign: "center" }}>
              Tidak ada cuti mendatang
            </Text>
          )}
        </CardContent>
      </Card>

      {loading && (
        <View style={{ margin: 24, alignItems: "center" }}>
          <Text style={{ color: "#64748B" }}>Memuat data...</Text>
        </View>
      )}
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
    color: "#E0F2FE",
  },
  statsGrid: {
    flexDirection: "row",
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
  },
  statContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statLabel: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 2,
  },
  statSubtitle: {
    fontSize: 12,
    color: "#64748B",
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  actionsGrid: {
    gap: 12,
  },
  section: {
    margin: 16,
    marginTop: 0,
  },
  upcomingItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#F0F9FF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#BAE6FD",
  },
  upcomingIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: "#06B6D4",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  upcomingContent: {
    flex: 1,
  },
  upcomingTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 2,
  },
  upcomingDate: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 4,
  },
  upcomingStatus: {
    fontSize: 12,
    color: "#10B981",
    fontWeight: "500",
  },
  upcomingDays: {
    alignItems: "center",
  },
  daysCount: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#06B6D4",
  },
  daysLabel: {
    fontSize: 12,
    color: "#64748B",
  },
});

// Hapus semua kode setelah ini (jika ada)
