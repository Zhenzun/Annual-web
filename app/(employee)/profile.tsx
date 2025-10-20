import { Ionicons } from "@expo/vector-icons";
import { Session } from "@supabase/supabase-js";
import { LinearGradient } from "expo-linear-gradient";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
import { Input } from "../../components/ui/input";
import { supabase } from "../../lib/supabase";

interface Profile {
  id: string;
  updated_at: string;
  name: string;
  email: string;
  phone: string | null;
  position: string | null;
  department: string | null;
  join_date: string | null;
  employee_id: string;
  emergency_contact: string | null;
  emergency_name: string | null;
  address: string | null;
}

type LeaveStats = {
  total: number;
  used: number;
  remaining: number;
  pending: number;
};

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
  errorContainer: {
    padding: 40,
    alignItems: "center",
  },
  errorText: {
    fontSize: 14,
    color: "#EF4444",
    textAlign: "center",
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
  section: {
    margin: 16,
    marginTop: 0,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 4,
  },
  profileRole: {
    fontSize: 16,
    color: "#64748B",
    marginBottom: 8,
  },
  badgeContainer: {
    flexDirection: "row",
    gap: 8,
  },
  badge: {
    backgroundColor: "#E2E8F0",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeBadge: {
    backgroundColor: "#D1FAE5",
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#64748B",
  },
  editButtons: {
    gap: 8,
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
    alignItems: "center",
    gap: 12,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  statLabel: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 2,
  },
  statSubtitle: {
    fontSize: 10,
    color: "#94A3B8",
  },
  formGrid: {
    gap: 16,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
  },
  disabledInput: {
    backgroundColor: "#F8FAFC",
    color: "#64748B",
  },
  helperText: {
    fontSize: 12,
    color: "#64748B",
  },
});

export default function EmployeeProfile(): React.ReactElement {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [leaveStats, setLeaveStats] = useState<LeaveStats>({
    total: 0,
    used: 0,
    remaining: 0,
    pending: 0,
  });

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
  }, []);

  const fetchProfile = useCallback(async () => {
    if (!session?.user.id) return;

    try {
      setError(null);
      setLoading(true);

      const { data: profile, error: fetchError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (fetchError) throw fetchError;
      setProfile(profile);
    } catch (err) {
      console.error("Error fetching profile:", err);
      setError("Failed to load profile data");
    } finally {
      setLoading(false);
    }
  }, [session?.user.id]);

  const fetchLeaveStats = useCallback(async () => {
    if (!session?.user.id) return;

    try {
      setError(null);
      const { data: leaves, error: fetchError } = await supabase
        .from("leave_requests")
        .select("*")
        .eq("user_id", session.user.id);

      if (fetchError) throw fetchError;

      const stats = {
        total: 12, // Assuming 12 days annual leave
        used: leaves?.filter((l) => l.status === "approved").length || 0,
        pending: leaves?.filter((l) => l.status === "pending").length || 0,
        remaining: 12 - (leaves?.filter((l) => l.status === "approved").length || 0),
      };

      setLeaveStats(stats);
    } catch (err) {
      console.error("Error fetching leave stats:", err);
      setError("Failed to load leave statistics");
    }
  }, [session?.user.id]);

  useEffect(() => {
    if (!session?.user.id) return;

    fetchProfile();
    fetchLeaveStats();

    // Set up real-time subscription for profile updates
    const profileSubscription = supabase
      .channel("profile_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "profiles",
          filter: `id=eq.${session.user.id}`,
        },
        () => {
          fetchProfile();
        }
      )
      .subscribe();

    // Set up real-time subscription for leave stats
    const leaveSubscription = supabase
      .channel("leave_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "leave_requests",
          filter: `employee_id=eq.${session.user.id}`,
        },
        () => {
          fetchLeaveStats();
        }
      )
      .subscribe();

    return () => {
      profileSubscription.unsubscribe();
      leaveSubscription.unsubscribe();
    };
  }, [fetchProfile, fetchLeaveStats, session?.user?.id]);

  const handleSave = async () => {
    if (!profile || !session?.user.id) return;

    try {
      setSaving(true);
      setError(null);

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          name: profile.name,
          phone: profile.phone,
          position: profile.position,
          department: profile.department,
          emergency_contact: profile.emergency_contact,
          emergency_name: profile.emergency_name,
          address: profile.address,
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile.id);

      if (updateError) throw updateError;
      setIsEditing(false);
      Alert.alert("Sukses", "Profil berhasil diperbarui");
      await fetchProfile();
    } catch (err) {
      console.error("Error updating profile:", err);
      Alert.alert("Error", "Gagal memperbarui profil. Silakan coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    fetchProfile(); // Reset to server data
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profil Saya 👤</Text>
        <Text style={styles.subtitle}>
          Kelola informasi pribadi dan pengaturan akun Anda
        </Text>
      </View>

      {/* Profile Header */}
      <Card style={styles.section}>
        <CardContent>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#06B6D4" />
              <Text style={styles.loadingText}>Memuat profil...</Text>
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : profile ? (
            <View style={styles.profileHeader}>
              <LinearGradient
                colors={["#06B6D4", "#2563EB"]}
                style={styles.avatar}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.avatarText}>
                  {profile.name
                    ?.split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase() || "??"}
                </Text>
              </LinearGradient>
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>{profile.name || "N/A"}</Text>
                <Text style={styles.profileRole}>
                  {profile.position || "N/A"}
                </Text>
                <View style={styles.badgeContainer}>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {profile.department || "N/A"}
                    </Text>
                  </View>
                  <View style={[styles.badge, styles.activeBadge]}>
                    <Text style={styles.badgeText}>Active</Text>
                  </View>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{profile.employee_id}</Text>
                  </View>
                </View>
              </View>
              {!isEditing ? (
                <Button
                  title="Edit Profil"
                  onPress={() => setIsEditing(true)}
                  size="sm"
                  disabled={saving}
                />
              ) : (
                <View style={styles.editButtons}>
                  <Button
                    title={saving ? "Menyimpan..." : "Simpan"}
                    onPress={handleSave}
                    size="sm"
                    disabled={saving}
                  />
                  <Button
                    title="Batal"
                    variant="outline"
                    onPress={handleCancel}
                    size="sm"
                    disabled={saving}
                  />
                </View>
              )}
            </View>
          ) : null}
        </CardContent>
      </Card>

      {/* Leave Statistics */}
      <View style={styles.statsGrid}>
        <Card style={styles.statCard}>
          <CardContent>
            <View style={styles.statContent}>
              <View style={[styles.statIcon, { backgroundColor: "#EFF6FF" }]}>
                <Ionicons name="calendar" size={20} color="#06B6D4" />
              </View>
              <View>
                <Text style={styles.statLabel}>Total Kuota</Text>
                <Text style={styles.statValue}>{leaveStats.total}</Text>
                <Text style={styles.statSubtitle}>hari/tahun</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        <Card style={styles.statCard}>
          <CardContent>
            <View style={styles.statContent}>
              <View style={[styles.statIcon, { backgroundColor: "#F0FDF4" }]}>
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
              </View>
              <View>
                <Text style={styles.statLabel}>Tersisa</Text>
                <Text style={styles.statValue}>{leaveStats.remaining}</Text>
                <Text style={styles.statSubtitle}>hari</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        <Card style={styles.statCard}>
          <CardContent>
            <View style={styles.statContent}>
              <View style={[styles.statIcon, { backgroundColor: "#FEF3C7" }]}>
                <Ionicons name="time" size={20} color="#F59E0B" />
              </View>
              <View>
                <Text style={styles.statLabel}>Digunakan</Text>
                <Text style={styles.statValue}>{leaveStats.used}</Text>
                <Text style={styles.statSubtitle}>hari</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        <Card style={styles.statCard}>
          <CardContent>
            <View style={styles.statContent}>
              <View style={[styles.statIcon, { backgroundColor: "#F0F9FF" }]}>
                <Ionicons name="hourglass" size={20} color="#06B6D4" />
              </View>
              <View>
                <Text style={styles.statLabel}>Pending</Text>
                <Text style={styles.statValue}>{leaveStats.pending}</Text>
                <Text style={styles.statSubtitle}>pengajuan</Text>
              </View>
            </View>
          </CardContent>
        </Card>
      </View>

      {/* Personal Information */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Informasi Pribadi</CardTitle>
        </CardHeader>
        <CardContent>
          {profile && (
            <View style={styles.formGrid}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nama Lengkap</Text>
                <Input
                  value={profile.name || ""}
                  onChangeText={(text) => {
                    setProfile({
                      ...profile,
                      name: text,
                    });
                  }}
                  editable={isEditing && !saving}
                  style={!isEditing || saving ? styles.disabledInput : {}}
                  placeholder="Masukkan nama lengkap"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email</Text>
                <Input
                  value={profile.email}
                  editable={false}
                  style={styles.disabledInput}
                />
                <Text style={styles.helperText}>Email tidak dapat diubah</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nomor Telepon</Text>
                <Input
                  value={profile.phone || ""}
                  onChangeText={(text) => {
                    setProfile({
                      ...profile,
                      phone: text,
                    });
                  }}
                  editable={isEditing && !saving}
                  style={!isEditing || saving ? styles.disabledInput : {}}
                  placeholder="Masukkan nomor telepon"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Posisi</Text>
                <Input
                  value={profile.position || ""}
                  editable={false}
                  style={styles.disabledInput}
                />
                <Text style={styles.helperText}>Data dari HR System</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Departemen</Text>
                <Input
                  value={profile.department || ""}
                  editable={false}
                  style={styles.disabledInput}
                />
                <Text style={styles.helperText}>Data dari HR System</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Tanggal Bergabung</Text>
                <Input
                  value={
                    profile.join_date
                      ? new Date(profile.join_date).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        })
                      : ""
                  }
                  editable={false}
                  style={styles.disabledInput}
                />
              </View>
            </View>
          )}
        </CardContent>
      </Card>

      {/* Emergency Contact */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Kontak Darurat</CardTitle>
        </CardHeader>
        <CardContent>
          {profile && (
            <View style={styles.formGrid}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nama Kontak Darurat</Text>
                <Input
                  value={profile.emergency_name || ""}
                  onChangeText={(text) => {
                    setProfile({
                      ...profile,
                      emergency_name: text,
                    });
                  }}
                  editable={isEditing && !saving}
                  style={!isEditing || saving ? styles.disabledInput : {}}
                  placeholder="Masukkan nama kontak darurat"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nomor Kontak Darurat</Text>
                <Input
                  value={profile.emergency_contact || ""}
                  onChangeText={(text) => {
                    setProfile({
                      ...profile,
                      emergency_contact: text,
                    });
                  }}
                  editable={isEditing && !saving}
                  style={!isEditing || saving ? styles.disabledInput : {}}
                  placeholder="Masukkan nomor kontak darurat"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Alamat</Text>
                <Input
                  value={profile.address || ""}
                  onChangeText={(text) => {
                    setProfile({
                      ...profile,
                      address: text,
                    });
                  }}
                  editable={isEditing && !saving}
                  style={[
                    !isEditing || saving ? styles.disabledInput : {},
                    { height: 80 },
                  ]}
                  multiline
                  placeholder="Masukkan alamat lengkap"
                />
              </View>
            </View>
          )}
        </CardContent>
      </Card>
    </ScrollView>
  );
}