import React, { useEffect, useState } from "react";
import { ActivityIndicator, View, Text } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

export default function Index() {
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const token = await AsyncStorage.getItem("jwt-token");
        if (token) {
          console.log("🔑 Token found:", token);
          router.replace("/(tabs)/home"); // Đã đăng nhập → vào trang chính
        } else {
          console.log("⚠️ No token found, redirect to login");
          router.replace("/auth/login"); // Chưa đăng nhập → tới login
        }
      } catch (error) {
        console.error("Lỗi khi kiểm tra token:", error);
        router.replace("/auth/login");
      } finally {
        setLoading(false);
      }
    };

    checkLoginStatus();
  }, []);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#fff",
        }}
      >
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={{ marginTop: 10 }}>Đang kiểm tra đăng nhập...</Text>
      </View>
    );
  }

  return null;
}
