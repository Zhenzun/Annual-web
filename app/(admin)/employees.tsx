import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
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

// Cleaned up imports to avoid duplicates

const formInitialState = {
  name: "",
  position: "",
  department: "",
  email: "",
};

export default function Employees() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [employees, setEmployees] = useState<any[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [employeeForm, setEmployeeForm] = useState(formInitialState);
  const [editingEmployee, setEditingEmployee] = useState<any | null>(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  async function fetchEmployees() {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setEmployees(data || []);
    } catch (err: any) {
      setError(err.message);
      Alert.alert("Error", "Gagal memuat data karyawan.");
    } finally {
      setLoading(false);
    }
  }

  const handleOpenAddModal = () => {
    setEditingEmployee(null);
    setEmployeeForm(formInitialState);
    setIsModalVisible(true);
  };

  const handleOpenEditModal = (employee: any) => {
    setEditingEmployee(employee);
    setEmployeeForm({
      name: employee.name,
      position: employee.position,
      department: employee.department,
      email: employee.email,
    });
    setIsModalVisible(true);
  };

  const closeModal = () => {
    setIsModalVisible(false);
    setEditingEmployee(null);
    setEmployeeForm(formInitialState);
  };

  const handleSave = async () => {
    if (!employeeForm.name || !employeeForm.email || !employeeForm.position) {
      Alert.alert("Error", "Nama, posisi, dan email tidak boleh kosong.");
      return;
    }
    setFormSubmitting(true);
    try {
      if (editingEmployee) {
        const { error } = await supabase
          .from("profiles")
          .update(employeeForm)
          .eq("id", editingEmployee.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("profiles").insert({
          ...employeeForm,
          status: "active",
          join_date: new Date().toISOString(),
        });
        if (error) throw error;
      }
      Alert.alert("Sukses", "Data karyawan berhasil disimpan!");
      closeModal();
      await fetchEmployees();
    } catch (err: any) {
      Alert.alert("Error", `Gagal menyimpan data: ${err.message}`);
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDelete = (employeeId: number) => {
    Alert.alert(
      "Hapus Karyawan",
      "Apakah Anda yakin ingin menghapus data ini?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            try {
              const { error } = await supabase
                .from("profiles")
                .delete()
                .eq("id", employeeId);
              if (error) throw error;
              await fetchEmployees();
            } catch (err: any) {
              Alert.alert("Error", `Gagal menghapus data: ${err.message}`);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleShowDetails = (employee: any) => {
    Alert.alert(
      `Detail Karyawan - ${employee.name}`,
      `Posisi: ${employee.position}\nDepartemen: ${employee.department}\nEmail: ${employee.email}\nBergabung: ${employee.join_date}`
    );
  };

  const stats = [
    {
      label: "Total Karyawan",
      value: employees.length,
      color: "#06B6D4",
      icon: "people",
    },
    {
      label: "Aktif",
      value: employees.filter((e) => e.status === "active").length,
      color: "#10B981",
      icon: "checkmark-circle",
    },
    { label: "Cuti", value: "-", color: "#F59E0B", icon: "calendar" },
    { label: "Departemen", value: "-", color: "#8B5CF6", icon: "business" },
  ];

  const filteredEmployees = employees.filter(
    (emp) =>
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.position.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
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
            Memuat data karyawan...
          </Text>
        </View>
      )}
      <ScrollView style={styles.container}>
        {/* Header Banner */}
        <LinearGradient
          colors={["#2563EB", "#7C3AED"]}
          style={styles.welcomeBanner}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={styles.welcomeTitle}>Manajemen Karyawan 👥</Text>
          <Text style={styles.welcomeSubtitle}>
            Kelola data dan informasi karyawan perusahaan
          </Text>
        </LinearGradient>

        {/* Quick Stats */}
        <View style={styles.statsGrid}>
          {stats.map((stat, index) => (
            <Card key={index} style={styles.statCard}>
              <CardContent>
                <View style={styles.statContent}>
                  <View>
                    <Text style={styles.statLabel}>{stat.label}</Text>
                    <Text style={styles.statValue}>{stat.value}</Text>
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

        {/* Search and Actions */}
        <Card style={styles.section}>
          <CardContent>
            <View style={styles.actionBar}>
              <View style={styles.searchContainer}>
                <Ionicons
                  name="search"
                  size={20}
                  color="#64748B"
                  style={styles.searchIcon}
                />
                <Input
                  placeholder="Cari karyawan..."
                  style={styles.searchInput}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>
              <Button
                title="Tambah Karyawan"
                onPress={handleOpenAddModal}
                icon="person-add"
              />
            </View>
          </CardContent>
        </Card>

        {/* Employees List */}
        <Card style={styles.section}>
          <CardHeader>
            <CardTitle>Daftar Karyawan</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <ActivityIndicator
                size="large"
                color="#2563EB"
                style={{ marginVertical: 20 }}
              />
            ) : error ? (
              <Text style={styles.errorText}>Error: {error}</Text>
            ) : (
              filteredEmployees.map((employee) => (
                <View key={employee.id} style={styles.employeeCard}>
                  <View style={styles.employeeInfo}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {employee.name
                          .split(" ")
                          .map((n: string) => n[0])
                          .join("")}
                      </Text>
                    </View>
                    <View style={styles.employeeDetails}>
                      <Text style={styles.employeeName}>{employee.name}</Text>
                      <Text style={styles.employeePosition}>
                        {employee.position}
                      </Text>
                      <View style={styles.employeeMeta}>
                        <View style={styles.metaItem}>
                          <Ionicons name="business" size={12} color="#64748B" />
                          <Text style={styles.metaText}>
                            {employee.department}
                          </Text>
                        </View>
                        <View style={styles.metaItem}>
                          <Ionicons name="mail" size={12} color="#64748B" />
                          <Text style={styles.metaText}>{employee.email}</Text>
                        </View>
                        <View style={styles.metaItem}>
                          <Ionicons name="calendar" size={12} color="#64748B" />
                          <Text style={styles.metaText}>
                            Bergabung {employee.join_date}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                  <View style={styles.employeeActions}>
                    <View
                      style={[
                        styles.statusBadge,
                        employee.status === "active"
                          ? styles.activeBadge
                          : styles.inactiveBadge,
                      ]}
                    >
                      <Ionicons
                        name={
                          employee.status === "active"
                            ? "checkmark-circle"
                            : "close-circle"
                        }
                        size={12}
                        color={
                          employee.status === "active" ? "#10B981" : "#EF4444"
                        }
                      />
                      <Text
                        style={[
                          styles.statusText,
                          {
                            color:
                              employee.status === "active"
                                ? "#10B981"
                                : "#EF4444",
                          },
                        ]}
                      >
                        {employee.status === "active" ? "Active" : "Inactive"}
                      </Text>
                    </View>
                    <View style={styles.actionButtons}>
                      <Button
                        title="Edit"
                        variant="outline"
                        size="sm"
                        onPress={() => handleOpenEditModal(employee)}
                      />
                      <Button
                        title="Detail"
                        variant="outline"
                        size="sm"
                        onPress={() => handleShowDetails(employee)}
                      />
                      <Button
                        title="Hapus"
                        variant="destructive"
                        size="sm"
                        onPress={() => handleDelete(employee.id)}
                      />
                    </View>
                  </View>
                </View>
              ))
            )}
          </CardContent>
        </Card>
      </ScrollView>

      {/* Modal untuk Tambah dan Edit Karyawan */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={closeModal}
      >
        <TouchableOpacity
          style={styles.modalContainer}
          activeOpacity={1}
          onPressOut={closeModal}
        >
          <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingEmployee ? "Edit Data Karyawan" : "Tambah Karyawan Baru"}
            </Text>
            <Input
              placeholder="Nama Lengkap"
              value={employeeForm.name}
              onChangeText={(text) =>
                setEmployeeForm((prev) => ({ ...prev, name: text }))
              }
              style={styles.input}
            />
            <Input
              placeholder="Posisi"
              value={employeeForm.position}
              onChangeText={(text) =>
                setEmployeeForm((prev) => ({ ...prev, position: text }))
              }
              style={styles.input}
            />
            <Input
              placeholder="Departemen"
              value={employeeForm.department}
              onChangeText={(text) =>
                setEmployeeForm((prev) => ({ ...prev, department: text }))
              }
              style={styles.input}
            />
            <Input
              placeholder="Email"
              value={employeeForm.email}
              onChangeText={(text) =>
                setEmployeeForm((prev) => ({ ...prev, email: text }))
              }
              style={styles.input}
              keyboardType="email-address"
            />
            <View style={styles.modalActions}>
              <Button title="Batal" variant="outline" onPress={closeModal} />
              <Button title="Simpan" onPress={handleSave} loading={loading} />
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  errorText: {
    color: "red",
    textAlign: "center",
    marginVertical: 20,
  },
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
  statLabel: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E293B",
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
  actionBar: {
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
  employeeCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 16,
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  employeeInfo: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  employeeDetails: {
    flex: 1,
  },
  employeeName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 4,
  },
  employeePosition: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 8,
  },
  employeeMeta: {
    gap: 4,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    color: "#64748B",
  },
  employeeActions: {
    alignItems: "flex-end",
    gap: 8,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeBadge: {
    backgroundColor: "#D1FAE5",
  },
  inactiveBadge: {
    backgroundColor: "#FEE2E2",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 8,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    width: "80%",
    backgroundColor: "white",
    borderRadius: 16,
    padding: 24,
    alignItems: "stretch",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    width: "100%",
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    width: "100%",
    marginTop: 20,
    gap: 12,
  },
});
