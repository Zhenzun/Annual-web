import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { supabase } from "../lib/supabase";
import LoginScreen from "./login";

// Helper function to validate role
const isValidRole = (role: string): role is "admin" | "employee" => {
  return role === "admin" || role === "employee";
};

export default function AppIndex() {
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<"admin" | "employee" | null>(null);
  const router = useRouter();

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        const { data: userData, error: userError } = await supabase
          .from("users")
          .select("role")
          .eq("id", session.user.id)
          .single();

        if (userError) throw userError;

        setIsLoggedIn(true);
        if (isValidRole(userData.role)) {
          setUserRole(userData.role);
          // Redirect berdasarkan role
          if (userData.role === "admin") {
            router.replace("/(admin)");
          } else {
            router.replace("/(employee)");
          }
        }
      } else {
        setIsLoggedIn(false);
      }
    } catch (error) {
      console.log("Auth check error:", error);
      setIsLoggedIn(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginSuccess = (role: "admin" | "employee") => {
    setIsLoggedIn(true);
    setUserRole(role);

    if (role === "admin") {
      router.replace("/(admin)/dashboard");
    } else {
      router.replace("/(employee)/dashboard");
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Memuat...</Text>
      </View>
    );
  }

  if (!isLoggedIn) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  // Fallback - should redirect automatically
  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#2563EB" />
      <Text style={styles.loadingText}>Mengalihkan...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#64748B",
  },
});
