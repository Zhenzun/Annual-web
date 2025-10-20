import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function RootLayout(): React.ReactElement {
  return (
    <GestureHandlerRootView style={styles.container}>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "fade",
          contentStyle: { backgroundColor: "#F8FAFC" },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: "Welcome",
          }}
        />
        <Stack.Screen
          name="(admin)"
          options={{
            title: "Admin Dashboard",
          }}
        />
        <Stack.Screen
          name="(employee)"
          options={{
            title: "Employee Dashboard",
          }}
        />
        <Stack.Screen
          name="login"
          options={{
            title: "Login",
            animation: "slide_from_right",
          }}
        />
        <Stack.Screen
          name="register"
          options={{
            title: "Register",
            animation: "slide_from_right",
          }}
        />
        <Stack.Screen
          name="forgot-password"
          options={{
            title: "Forgot Password",
            animation: "slide_from_right",
          }}
        />
      </Stack>
      <StatusBar style="auto" />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
