import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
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

export default function ApplyLeave() {
  const [step, setStep] = useState(1);
  const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
  const [leaveType, setLeaveType] = useState<string | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);


  // Fetch user and leave types
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();
        if (userError || !user) throw new Error("Gagal mendapatkan data user");
        setUser(user);

        const { data: types, error: typesError } = await supabase
          .from("leave_types")
          .select("*");
        if (typesError) throw new Error("Gagal mengambil jenis cuti");

        const { data: usage, error: usageError } = await supabase
          .from("leave_usage")
          .select("*")
          .eq("user_id", user.id);
        if (usageError) throw new Error("Gagal mengambil data kuota cuti");

        const merged = types.map((type: any) => {
          const used =
            usage.find((u: any) => u.leave_type_id === type.id)?.used_days || 0;
          return { ...type, used };
        });
        setLeaveTypes(merged);
      } catch (e: any) {
        setError(e.message || "Terjadi kesalahan");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const selectedLeave = leaveTypes.find((type) => type.id === leaveType);

  const handleSubmit = async () => {
    console.log("User:", user);
    console.log("User ID dipakai:", user.id);
    if (!leaveType || !startDate || !endDate || !reason) {
      Alert.alert("Lengkapi Data", "Mohon lengkapi semua data pengajuan cuti.");
      return;
    }

    // Validasi format tanggal
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      Alert.alert("Format Tanggal Salah", "Gunakan format tanggal YYYY-MM-DD yang valid.");
      return;
    }

    // Validasi logika tanggal
    if (end < start) {
      Alert.alert("Tanggal Tidak Valid", "Tanggal selesai tidak boleh sebelum tanggal mulai.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Hitung jumlah hari cuti (termasuk tanggal mulai & selesai)
      const diffMs = Math.abs(end.getTime() - start.getTime());
      const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24)) + 1;

      // Pastikan user ada
      if (!user || !user.id) {
        throw new Error("User belum terautentikasi");
      }

      // Insert data ke tabel leave_requests
      const { error: insertError } = await supabase
        .from("leave_requests")
        .insert({
          user_id: user.id,
          leave_type_id: leaveType,
          start_date: start.toISOString().split("T")[0],
          end_date: end.toISOString().split("T")[0],
          days,
          reason,
          status: "pending",
          submitted_at: new Date().toISOString(),
        });

      if (insertError) {
        console.error("Insert error:", insertError);
        Alert.alert("Gagal Mengajukan", insertError.message);
        return;
      }

      Alert.alert("Berhasil", "Pengajuan cuti berhasil dikirim.");
      // Reset form dan kembali ke halaman histori
      setStep(1);
      setLeaveType(null);
      setStartDate("");
      setEndDate("");
      setReason("");
      router.replace("/(employee)/leave-history");
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Terjadi kesalahan saat mengajukan cuti");
      Alert.alert("Gagal", e.message || "Terjadi kesalahan saat mengajukan cuti");
    } finally {
      setLoading(false);
    }
  };


  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Ajukan Cuti 📝</Text>
        <Text style={styles.subtitle}>
          Isi formulir di bawah untuk mengajukan permohonan cuti
        </Text>
      </View>

      {/* Progress */}
      <Card style={styles.section}>
        <CardContent>
          <View style={styles.progressContainer}>
            {[1, 2, 3].map((stepNum) => (
              <View key={stepNum} style={styles.progressStep}>
                <View
                  style={[
                    styles.progressCircle,
                    step >= stepNum && styles.progressCircleActive,
                  ]}
                >
                  {step > stepNum ? (
                    <Ionicons name="checkmark" size={16} color="#fff" />
                  ) : (
                    <Text
                      style={[
                        styles.progressText,
                        step >= stepNum && styles.progressTextActive,
                      ]}
                    >
                      {stepNum}
                    </Text>
                  )}
                </View>
                {stepNum < 3 && (
                  <View
                    style={[
                      styles.progressLine,
                      step > stepNum && styles.progressLineActive,
                    ]}
                  />
                )}
              </View>
            ))}
          </View>
          <View style={styles.progressLabels}>
            <Text style={styles.progressLabel}>Jenis Cuti</Text>
            <Text style={styles.progressLabel}>Tanggal</Text>
            <Text style={styles.progressLabel}>Konfirmasi</Text>
          </View>
        </CardContent>
      </Card>

      {error && (
        <View style={{ marginHorizontal: 16, marginTop: 8 }}>
          <Text style={{ color: "red", fontSize: 14 }}>{error}</Text>
        </View>
      )}

      {/* Step 1 */}
      {step === 1 && !loading && (
        <Card style={styles.section}>
          <CardHeader>
            <CardTitle>Pilih Jenis Cuti</CardTitle>
          </CardHeader>
          <CardContent>
            <View style={styles.leaveTypesGrid}>
              {leaveTypes.length === 0 ? (
                <Text style={{ color: "#64748B", textAlign: "center" }}>
                  Tidak ada jenis cuti tersedia
                </Text>
              ) : (
                leaveTypes.map((type) => (
                  <TouchableOpacity
                    key={type.id}
                    style={[
                      styles.leaveTypeCard,
                      leaveType === type.id && styles.leaveTypeCardActive,
                    ]}
                    onPress={() => setLeaveType(type.id)}
                    disabled={type.quota - type.used <= 0}
                  >
                    {leaveType === type.id && (
                      <LinearGradient
                        colors={["#06B6D4", "#2563EB"]}
                        style={StyleSheet.absoluteFill}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      />
                    )}
                    <View style={styles.leaveTypeContent}>
                      <Text
                        style={[
                          styles.leaveTypeLabel,
                          leaveType === type.id && styles.leaveTypeLabelActive,
                        ]}
                      >
                        {type.label}
                      </Text>
                      <Text
                        style={[
                          styles.leaveTypeQuota,
                          leaveType === type.id && styles.leaveTypeQuotaActive,
                          type.quota - type.used <= 0 && { color: "#EF4444" },
                        ]}
                      >
                        Sisa: {type.quota - type.used} dari {type.quota} hari
                      </Text>
                    </View>
                    {leaveType === type.id && (
                      <Ionicons name="checkmark-circle" size={20} color="#fff" />
                    )}
                    {type.quota - type.used <= 0 && (
                      <View
                        style={{
                          position: "absolute",
                          top: 8,
                          right: 8,
                          backgroundColor: "#EF4444",
                          borderRadius: 8,
                          paddingHorizontal: 6,
                          paddingVertical: 2,
                        }}
                      >
                        <Text style={{ color: "#fff", fontSize: 10 }}>
                          Kuota Habis
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))
              )}
            </View>
            <View style={styles.stepActions}>
              <Button
                title="Lanjutkan"
                onPress={() => setStep(2)}
                disabled={
                  !leaveType ||
                  (selectedLeave && selectedLeave.quota - selectedLeave.used <= 0)
                }
                loading={loading}
              />
            </View>
          </CardContent>
        </Card>
      )}

      {/* Step 2 */}
      {step === 2 && !loading && (
        <Card style={styles.section}>
          <CardHeader>
            <CardTitle>Pilih Tanggal Cuti</CardTitle>
          </CardHeader>
          <CardContent>
            <View style={styles.dateInputs}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Tanggal Mulai</Text>
                <TouchableOpacity onPress={() => setShowStartPicker(true)}>
                  <Input
                    placeholder="YYYY-MM-DD"
                    value={startDate}
                    editable={false}
                  />
                  </TouchableOpacity>
                  {showStartPicker && (
                    <DateTimePicker
                      value={startDate ? new Date(startDate) : new Date()}
                      mode="date"
                      display="calendar"
                      onChange={(event, selectedDate) => {
                        setShowStartPicker(false);
                        if (selectedDate) {
                          setStartDate(selectedDate.toISOString().split("T")[0]);
                        }
                      }}
                    />
                  )}
                </View> 
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Tanggal Selesai</Text>
                  <TouchableOpacity onPress={() => setShowEndPicker(true)}>
                    <Input
                      placeholder="YYYY-MM-DD"
                      value={endDate}
                      editable={false}
                    />
                  </TouchableOpacity>
                  {showEndPicker && (
                    <DateTimePicker
                      value={endDate ? new Date(endDate) : new Date()}
                      mode="date"
                      display="calendar"
                      onChange={(event, selectedDate) => {
                        setShowEndPicker(false);
                        if (selectedDate) {
                          setEndDate(selectedDate.toISOString().split("T")[0]);
                        }
                      }}
                    />
                  )}
                </View>
              </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Alasan Cuti</Text>
              <Input
                placeholder="Jelaskan alasan pengajuan cuti"
                value={reason}
                onChangeText={setReason}
                multiline
                style={styles.textArea}
              />
            </View>
            <View style={styles.stepActions}>
              <View style={styles.stepButtons}>
                <Button title="Kembali" variant="outline" onPress={() => setStep(1)} />
                <Button
                  title="Lanjutkan"
                  onPress={() => setStep(3)}
                  disabled={!startDate || !endDate || !reason}
                />
              </View>
            </View>
          </CardContent>
        </Card>
      )}

      {/* Step 3 */}
      {step === 3 && !loading && (
        <Card style={styles.section}>
          <CardHeader>
            <CardTitle>Konfirmasi Pengajuan</CardTitle>
          </CardHeader>
          <CardContent>
            <View style={styles.confirmationCard}>
              <View style={styles.confirmationRow}>
                <Text style={styles.confirmationLabel}>Jenis Cuti:</Text>
                <Text style={styles.confirmationValue}>{selectedLeave?.label}</Text>
              </View>
              <View style={styles.confirmationRow}>
                <Text style={styles.confirmationLabel}>Periode:</Text>
                <Text style={styles.confirmationValue}>
                  {startDate} - {endDate}
                </Text>
              </View>
              <View style={styles.confirmationRow}>
                <Text style={styles.confirmationLabel}>Alasan:</Text>
                <Text style={styles.confirmationValue}>{reason}</Text>
              </View>
              <View style={styles.confirmationRow}>
                <Text style={styles.confirmationLabel}>Sisa Kuota:</Text>
                <Text style={styles.confirmationValue}>
                  {selectedLeave ? selectedLeave.quota - selectedLeave.used : 0} hari
                </Text>
              </View>
            </View>
            <View style={styles.stepActions}>
              <View style={styles.stepButtons}>
                <Button title="Kembali" variant="outline" onPress={() => setStep(2)} />
                <Button title="Ajukan Cuti" onPress={handleSubmit} loading={loading} />
              </View>
            </View>
          </CardContent>
        </Card>
      )}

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
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  progressStep: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  progressCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  progressCircleActive: {
    backgroundColor: "#06B6D4",
  },
  progressText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  progressTextActive: {
    color: "#fff",
  },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: "#E2E8F0",
    marginHorizontal: 8,
  },
  progressLineActive: {
    backgroundColor: "#06B6D4",
  },
  progressLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  progressLabel: {
    fontSize: 12,
    color: "#64748B",
    flex: 1,
    textAlign: "center",
  },
  leaveTypesGrid: {
    gap: 12,
  },
  leaveTypeCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#E2E8F0",
    position: "relative",
    overflow: "hidden",
  },
  leaveTypeCardActive: {
    borderColor: "#06B6D4",
  },
  leaveTypeContent: {
    flex: 1,
  },
  leaveTypeLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 4,
  },
  leaveTypeLabelActive: {
    color: "#fff",
  },
  leaveTypeQuota: {
    fontSize: 14,
    color: "#64748B",
  },
  leaveTypeQuotaActive: {
    color: "#E0F2FE",
  },
  stepActions: {
    marginTop: 24,
  },
  stepButtons: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
  },
  dateInputs: {
    gap: 16,
    marginBottom: 16,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  confirmationCard: {
    backgroundColor: "#F8FAFC",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 12,
  },
  confirmationRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  confirmationLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#64748B",
    flex: 1,
  },
  confirmationValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E293B",
    flex: 2,
    textAlign: "right",
  },
});
