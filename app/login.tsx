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
import { supabase } from "../lib/supabase"; // Import Supabase client

interface LoginScreenProps {
  onLoginSuccess: (role: "admin" | "employee") => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  // Fungsi untuk menangani login ke Supabase
  const handleLogin = async () => {
    if (!formData.email || !formData.password) {
      Alert.alert("Error", "Harap isi email dan password");
      return;
    }

    setLoading(true);
    // Panggil fungsi sign-in dari Supabase
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (error) throw error;

      if (!data.user) throw new Error("Login gagal, silakan coba lagi");

      const { data: userData, error: userError } = await supabase
        .from("users")
        .select("role")
        .eq("id", data.user.id)
        .single();
      if (error) {
        console.error("Supabase error:", error);
      } else {
        console.log("User data:", data);
      }
      if (userError) throw userError;

      // Langsung panggil onLoginSuccess
      console.log("UserData:", userData);
      console.log("Role:", userData?.role);

      if (userData.role === "admin") {
        router.replace("/(admin)/dashboard");
      } else if (userData.role === "employee") {
        console.log("Redirect ke dashboard employee...");
        router.replace("/(employee)/dashboard");
      }

      // Tampilkan pesan sukses setelah navigasi
      setTimeout(() => {
        Alert.alert(
          "Login Berhasil",
          `Selamat datang kembali, ${userData.name}!`
        );
      }, 100);
    } catch (error: any) {
      Alert.alert(
        "Login Gagal",
        error.message || "Terjadi kesalahan saat login"
      );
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
        <LinearGradient
          colors={["#2563EB", "#7C3AED"]}
          style={styles.logo}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name="business" size={32} color="#fff" />
        </LinearGradient>
        <Text style={styles.title}>Annual Leave</Text>
        <Text style={styles.subtitle}>Management System</Text>
      </View>

      <View style={styles.formContainer}>
        <Text style={styles.formTitle}>Masuk ke Akun Anda</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email</Text>
          <Input
            placeholder="Masukkan email Anda"
            value={formData.email}
            onChangeText={(text) =>
              setFormData((prev) => ({ ...prev, email: text }))
            }
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordContainer}>
            <Input
              placeholder="Masukkan password Anda"
              value={formData.password}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, password: text }))
              }
              secureTextEntry={!showPassword}
              style={[styles.input, styles.passwordInput]}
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

        <TouchableOpacity
          style={styles.forgotPassword}
          // Arahkan ke halaman forgot-password jika ada
          onPress={() =>
            Alert.alert(
              "Fitur Datang",
              "Halaman lupa password sedang dalam pengembangan."
            )
          }
        >
          <Text style={styles.forgotPasswordText}>Lupa Password?</Text>
        </TouchableOpacity>

        <Button
          title={loading ? "Memproses..." : "Masuk"}
          onPress={handleLogin}
          loading={loading}
          size="lg"
        />

        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>Belum punya akun? </Text>
          <TouchableOpacity onPress={() => router.push("/register")}>
            <Text style={styles.registerLink}>Daftar di sini</Text>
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
  formTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 24,
    textAlign: "center",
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
  input: {
    backgroundColor: "#F8FAFC",
    borderColor: "#E2E8F0",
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
  forgotPassword: {
    alignSelf: "flex-end",
    marginBottom: 24,
  },
  forgotPasswordText: {
    color: "#2563EB",
    fontSize: 14,
    fontWeight: "500",
  },
  demoSection: {
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  demoTitle: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 12,
    textAlign: "center",
  },
  demoButtons: {
    flexDirection: "row",
    gap: 12,
  },
  demoButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 12,
    borderRadius: 8,
  },
  demoAdmin: {
    backgroundColor: "#7C3AED",
  },
  demoEmployee: {
    backgroundColor: "#06B6D4",
  },
  demoButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  registerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  registerText: {
    color: "#64748B",
    fontSize: 14,
  },
  registerLink: {
    color: "#2563EB",
    fontSize: 14,
    fontWeight: "600",
  },
});
