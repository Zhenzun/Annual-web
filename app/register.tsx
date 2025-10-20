import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { supabase } from "../lib/supabase";

export default function RegisterScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    position: "",
    role: "employee", 
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleRegister = async () => {
    // Validasi form, pastikan semua field yang wajib diisi
    if (
      !formData.name ||
      !formData.email ||
      !formData.password ||
      !formData.confirmPassword ||
      !formData.position
    ) {
      Alert.alert("Error", "Harap isi semua field yang wajib (*)");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      Alert.alert("Error", "Password dan konfirmasi password tidak cocok");
      return;
    }
    if (formData.password.length < 6) {
      Alert.alert("Error", "Password minimal 6 karakter");
      return;
    }

    setLoading(true);
    try {
      // Langkah 1: Buat akun baru di Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
            role: formData.role,
          },
        },
      });

      if (authError) throw authError;
      if (!authData.user)
        throw new Error("Gagal membuat akun, silakan coba lagi.");

      // Langkah 2: Jika berhasil, buat profil di tabel 'users'
      const { error: profileError } = await supabase.from("users").insert({
        id: authData.user.id,
        name: formData.name,
        email: formData.email,
        position: formData.position,
        role: formData.role,
        join_date: new Date().toISOString(),
        status: "active",
      });

      if (profileError) throw profileError;

      // 3️⃣ Sukses dengan notifikasi dan redirect
      Alert.alert(
        "Registrasi Berhasil",
        "Akun Anda berhasil dibuat. Silakan login untuk melanjutkan.",
        [
          {
            text: "OK",
            onPress: () => {
              // Hapus data form
              setFormData({
                name: "",
                email: "",
                password: "",
                confirmPassword: "",
                position: "",
                role: "employee",
              });
              // Redirect ke halaman login
              router.push("/login");
            },
          },
        ]
      );
    } catch (error: any) {
      Alert.alert("Registrasi Gagal", error.message || "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#64748B" />
        </TouchableOpacity>
        <LinearGradient
          colors={["#2563EB", "#7C3AED"]}
          style={styles.logo}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name="person-add" size={32} color="#fff" />
        </LinearGradient>
        <Text style={styles.title}>Buat Akun Baru</Text>
        <Text style={styles.subtitle}>Isi data diri untuk mendaftar</Text>
      </View>

      <View style={styles.formContainer}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nama Lengkap *</Text>
          <Input
            placeholder="Masukkan nama lengkap"
            value={formData.name}
            onChangeText={(text) =>
              setFormData((prev) => ({ ...prev, name: text }))
            }
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email *</Text>
          <Input
            placeholder="Masukkan email perusahaan"
            value={formData.email}
            onChangeText={(text) =>
              setFormData((prev) => ({ ...prev, email: text }))
            }
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Posisi / Jabatan *</Text>
          <Input
            placeholder="Contoh: Frontend Developer"
            value={formData.position}
            onChangeText={(text) =>
              setFormData((prev) => ({ ...prev, position: text }))
            }
          />
        </View>
        <View style={styles.roleContainer}>
          <TouchableOpacity
            style={[
              styles.roleButton,
              formData.role === "admin" && styles.roleButtonActive,
            ]}
            onPress={() => setFormData((prev) => ({ ...prev, role: "admin" }))}
          >
            <Text
              style={[
                styles.roleButtonText,
                formData.role === "admin" && styles.roleButtonTextActive,
              ]}
            >
              Admin
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.roleButton,
              formData.role === "employee" && styles.roleButtonActive,
            ]}
            onPress={() =>
              setFormData((prev) => ({ ...prev, role: "employee" }))
            }
          >
            <Text
              style={[
                styles.roleButtonText,
                formData.role === "employee" && styles.roleButtonTextActive,
              ]}
            >
              Karyawan
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Password *</Text>
          <View style={styles.passwordContainer}>
            <Input
              placeholder="Minimal 6 karakter"
              value={formData.password}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, password: text }))
              }
              secureTextEntry={!showPassword}
              style={styles.passwordInput}
            />
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons
                name={showPassword ? "eye-off" : "eye"}
                size={20}
                color="#64748B"
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Konfirmasi Password *</Text>
          <View style={styles.passwordContainer}>
            <Input
              placeholder="Ulangi password Anda"
              value={formData.confirmPassword}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, confirmPassword: text }))
              }
              secureTextEntry={!showConfirmPassword}
              style={styles.passwordInput}
            />
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              <Ionicons
                name={showConfirmPassword ? "eye-off" : "eye"}
                size={20}
                color="#64748B"
              />
            </TouchableOpacity>
          </View>
        </View>

        <Button
          title={loading ? "Mendaftarkan..." : "Daftar"}
          onPress={handleRegister}
          loading={loading}
          size="lg"
        />

        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>Sudah punya akun? </Text>
          <TouchableOpacity onPress={() => router.push("/login")}>
            <Text style={styles.loginLink}>Masuk di sini</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  contentContainer: {
    flexGrow: 1,
    padding: 20,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  backButton: {
    position: "absolute",
    left: 0,
    top: 0,
    padding: 8,
    zIndex: 10,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#64748B",
  },
  formContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 8,
  },
  passwordContainer: {
    position: "relative",
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeButton: {
    position: "absolute",
    right: 12,
    top: 12,
    padding: 4,
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  loginText: {
    color: "#64748B",
    fontSize: 14,
  },
  loginLink: {
    color: "#2563EB",
    fontSize: 14,
    fontWeight: "600",
  },
  roleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  roleButton: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: "center",
  },
  roleButtonActive: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },
  roleButtonText: {
    color: "#475569",
    fontWeight: "500",
  },
  roleButtonTextActive: {
    color: "#fff",
    fontWeight: "600",
  },
});
