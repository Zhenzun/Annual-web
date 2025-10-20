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

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleResetPassword = async () => {
    if (!email) {
      Alert.alert("Error", "Harap masukkan email Anda");
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert("Error", "Format email tidak valid");
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: "your-app-scheme://forgot-password/reset",
      });

      if (error) {
        throw error;
      }

      Alert.alert(
        "Reset Password Terkirim",
        "Link reset password telah dikirim ke email Anda. Silakan cek inbox Anda.",
        [{ text: "OK", onPress: () => router.push("/login") }]
      );
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.message || "Gagal mengirim reset password. Silakan coba lagi."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      {/* Header */}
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
          <Ionicons name="lock-closed" size={32} color="#fff" />
        </LinearGradient>
        <Text style={styles.title}>Lupa Password</Text>
        <Text style={styles.subtitle}>Masukkan email untuk reset password</Text>
      </View>

      {/* Reset Form */}
      <View style={styles.formContainer}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email</Text>
          <Input
            placeholder="Masukkan email Anda"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
        </View>

        <Button
          title={isLoading ? "Mengirim Link Reset..." : "Kirim Link Reset"}
          onPress={handleResetPassword}
          disabled={isLoading}
          loading={isLoading}
          size="lg"
        />

        <View style={styles.helperContainer}>
          <Text style={styles.helperText}>
            Link reset password akan dikirim ke email yang terdaftar. Pastikan
            untuk memeriksa folder spam jika email tidak ditemukan di inbox.
          </Text>
        </View>

        {/* Back to Login */}
        <View style={styles.loginContainer}>
          <TouchableOpacity
            style={styles.backToLogin}
            onPress={() => router.push("/login")}
            disabled={isLoading}
          >
            <Ionicons name="arrow-back" size={16} color="#2563EB" />
            <Text style={styles.backToLoginText}>Kembali ke halaman login</Text>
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
  },
  header: {
    alignItems: "center",
    marginTop: 40,
    marginBottom: 40,
  },
  helperContainer: {
    marginTop: 16,
    marginBottom: 24,
    padding: 12,
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
  },
  helperText: {
    fontSize: 14,
    color: "#64748B",
    lineHeight: 20,
    textAlign: "center",
  },
  backButton: {
    position: "absolute",
    left: 0,
    top: 0,
    padding: 8,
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
    textAlign: "center",
  },
  formContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  inputGroup: {
    marginBottom: 24,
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
  loginContainer: {
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  backToLogin: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  backToLoginText: {
    color: "#2563EB",
    fontSize: 14,
    fontWeight: "600",
  },
});
