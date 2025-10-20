import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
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
import { supabase } from "../../lib/supabase";

export default function Reports() {
  const [loading, setLoading] = useState(true);
  const [quickStats, setQuickStats] = useState<any[]>([]);
  const [reportData, setReportData] = useState<any[]>([]);
  const [departmentStats, setDepartmentStats] = useState<any[]>([]);

  useEffect(() => {
    fetchReportStats();
  }, []);

  const fetchReportStats = async () => {
    setLoading(true);
    try {
      // Fetch all leave requests and employees
      const { data: leaves, error: leaveError } = await supabase
        .from("leave_requests")
        .select("*");
      const { data: employees, error: empError } = await supabase
        .from("employees")
        .select("*");
      if (leaveError || empError) throw leaveError || empError;

      // Quick Stats
      const now = new Date();
      const thisMonth = now.getMonth() + 1;
      const thisYear = now.getFullYear();
      const leavesThisMonth = leaves.filter((l) => {
        const d = new Date(l.submitted_at);
        return d.getMonth() + 1 === thisMonth && d.getFullYear() === thisYear;
      });
      const totalLeavesThisMonth = leavesThisMonth.length;
      const avgDuration =
        leavesThisMonth.length > 0
          ? (
              leavesThisMonth.reduce((acc, l) => acc + (l.days || 0), 0) /
              leavesThisMonth.length
            ).toFixed(1)
          : "0";
      const activeEmployees = employees.filter(
        (e) => e.status === "active"
      ).length;
      const pendingLeaves = leaves.filter((l) => l.status === "pending").length;

      setQuickStats([
        {
          label: "Total Cuti Bulan Ini",
          value: totalLeavesThisMonth,
          change: "",
          color: "#06B6D4",
          icon: "trending-up",
        },
        {
          label: "Rata-rata Durasi",
          value: avgDuration,
          change: "hari",
          color: "#10B981",
          icon: "calendar",
        },
        {
          label: "Karyawan Aktif",
          value: activeEmployees,
          change: "",
          color: "#F59E0B",
          icon: "people",
        },
        {
          label: "Pending Approval",
          value: pendingLeaves,
          change: "Perlu review",
          color: "#EF4444",
          icon: "time",
        },
      ]);

      // Monthly Report Data (trend)
      const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "Mei",
        "Jun",
        "Jul",
        "Agu",
        "Sep",
        "Okt",
        "Nov",
        "Des",
      ];
      const monthly = months.map((m, idx) => {
        const monthLeaves = leaves.filter((l) => {
          const d = new Date(l.submitted_at);
          return d.getMonth() === idx && d.getFullYear() === thisYear;
        });
        return {
          month: m,
          leaves: monthLeaves.length,
          trend:
            idx > 0 &&
            monthLeaves.length > 0 &&
            leaves.filter((l) => {
              const d = new Date(l.submitted_at);
              return d.getMonth() === idx - 1 && d.getFullYear() === thisYear;
            }).length < monthLeaves.length
              ? "up"
              : "down",
        };
      });
      setReportData(monthly);

      // Department Stats
      const departments = Array.from(
        new Set(employees.map((e) => e.department))
      );
      const deptStats = departments.map((dept, idx) => {
        const deptLeaves = leaves.filter((l) => l.department === dept);
        const colorList = [
          "#06B6D4",
          "#10B981",
          "#F59E0B",
          "#EF4444",
          "#8B5CF6",
        ];
        return {
          department: dept,
          leaves: deptLeaves.length,
          color: colorList[idx % colorList.length],
          percentage:
            employees.length > 0
              ? Math.round((deptLeaves.length / leaves.length) * 100)
              : 0,
        };
      });
      setDepartmentStats(deptStats);
    } catch (err: any) {
      // Optionally show error
    } finally {
      setLoading(false);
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
            Memuat data laporan...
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
        <Text style={styles.welcomeTitle}>Sistem Laporan 📊</Text>
        <Text style={styles.welcomeSubtitle}>
          Analisis data cuti dan kinerja karyawan
        </Text>
      </LinearGradient>

      {/* Quick Stats */}
      <View style={styles.statsGrid}>
        {quickStats.map((stat, index) => (
          <Card key={index} style={styles.statCard}>
            <CardContent>
              <View style={styles.statContent}>
                <View style={styles.statMain}>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={[styles.statChange, { color: stat.color }]}>
                    {stat.change}
                  </Text>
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

      {/* Monthly Report Chart */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Trend Cuti 2025</CardTitle>
        </CardHeader>
        <CardContent>
          <View style={styles.chartContainer}>
            {reportData.map((item, index) => (
              <View key={index} style={styles.chartBar}>
                <View style={styles.barContainer}>
                  <LinearGradient
                    colors={["#06B6D4", "#2563EB"]}
                    style={[
                      styles.bar,
                      { height: `${(item.leaves / 20) * 100}%` },
                    ]}
                    start={{ x: 0, y: 1 }}
                    end={{ x: 0, y: 0 }}
                  />
                </View>
                <View style={styles.barLabels}>
                  <Text style={styles.barValue}>{item.leaves}</Text>
                  <Ionicons
                    name={item.trend === "up" ? "caret-up" : "caret-down"}
                    size={16}
                    color={item.trend === "up" ? "#10B981" : "#EF4444"}
                  />
                  <Text style={styles.barLabel}>{item.month}</Text>
                </View>
              </View>
            ))}
          </View>
        </CardContent>
      </Card>

      {/* Department Statistics */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Cuti per Department</CardTitle>
        </CardHeader>
        <CardContent>
          {departmentStats.map((dept, index) => (
            <View key={index} style={styles.deptItem}>
              <View style={styles.deptInfo}>
                <View
                  style={[styles.deptColor, { backgroundColor: dept.color }]}
                />
                <View style={styles.deptDetails}>
                  <Text style={styles.deptName}>{dept.department}</Text>
                  <Text style={styles.deptPercentage}>{dept.percentage}%</Text>
                </View>
              </View>
              <View style={styles.deptStats}>
                <Text style={styles.deptLeaves}>{dept.leaves} cuti</Text>
                <View style={styles.deptBar}>
                  <View
                    style={[
                      styles.deptProgress,
                      {
                        backgroundColor: dept.color,
                        width: `${dept.percentage}%`,
                      },
                    ]}
                  />
                </View>
              </View>
            </View>
          ))}
        </CardContent>
      </Card>

      {/* Export Actions */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Ekspor Laporan</CardTitle>
        </CardHeader>
        <CardContent>
          <View style={styles.exportActions}>
            <Button
              title="Export PDF"
              variant="outline"
              onPress={() => {}}
              size="lg"
              icon="document-text"
            />
            <Button
              title="Export Excel"
              variant="outline"
              onPress={() => {}}
              size="lg"
              icon="document"
            />
            <Button
              title="Share Report"
              variant="outline"
              onPress={() => {}}
              size="lg"
              icon="share-social"
            />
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
  statMain: {
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 2,
  },
  statChange: {
    fontSize: 12,
    fontWeight: "500",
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
  chartContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 200,
    paddingHorizontal: 10,
  },
  chartBar: {
    alignItems: "center",
    flex: 1,
  },
  barContainer: {
    height: 120,
    width: 16,
    backgroundColor: "#E2E8F0",
    borderRadius: 8,
    overflow: "hidden",
    justifyContent: "flex-end",
    marginBottom: 8,
  },
  bar: {
    width: "100%",
    borderRadius: 8,
  },
  barLabels: {
    alignItems: "center",
  },
  barValue: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 2,
  },
  barLabel: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "500",
    marginTop: 2,
  },
  deptItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    marginBottom: 8,
  },
  deptInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  deptColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  deptDetails: {
    flex: 1,
  },
  deptName: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1E293B",
    marginBottom: 2,
  },
  deptPercentage: {
    fontSize: 12,
    color: "#64748B",
  },
  deptStats: {
    alignItems: "flex-end",
  },
  deptLeaves: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 4,
  },
  deptBar: {
    width: 100,
    height: 6,
    backgroundColor: "#E2E8F0",
    borderRadius: 3,
    overflow: "hidden",
  },
  deptProgress: {
    height: "100%",
    borderRadius: 3,
  },
  exportActions: {
    gap: 12,
  },
});
