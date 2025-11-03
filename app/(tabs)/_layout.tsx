import React, { useEffect, useState } from "react";
import { Tabs, useRouter } from "expo-router";
import { Ionicons, MaterialIcons, FontAwesome5 } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActivityIndicator, View } from "react-native";

export default function TabsLayout() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  // 🟩 Kiểm tra trạng thái đăng nhập mỗi khi khởi động app
  useEffect(() => {
    const checkLogin = async () => {
      try {
        const token = await AsyncStorage.getItem("jwt-token");
        if (token) {
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
          router.replace("/auth/login"); // Chuyển về trang đăng nhập nếu chưa login
        }
      } catch (error) {
        console.error("Lỗi kiểm tra đăng nhập:", error);
        setIsAuthenticated(false);
      }
    };

    checkLogin();
  }, []);

  // ⏳ Hiển thị màn chờ trong khi kiểm tra đăng nhập
  if (isAuthenticated === null) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#fff",
        }}
      >
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  // 🧭 Khi người dùng đã đăng nhập → render tab navigation
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#007bff",
        tabBarInactiveTintColor: "#6c757d",
        tabBarStyle: {
          backgroundColor: "#fff",
          borderTopWidth: 1,
          borderTopColor: "#eee",
          paddingBottom: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },
      }}
    >
      {/* 🏠 Trang chủ */}
      <Tabs.Screen
        name="home"
        options={{
          title: "Trang chủ",
          tabBarIcon: ({ color }) => (
            <Ionicons name="home" size={22} color={color} />
          ),
        }}
      />

      {/* 🛒 Danh mục sản phẩm */}
      <Tabs.Screen
        name="catalog"
        options={{
          title: "Danh mục",
          tabBarIcon: ({ color }) => (
            <MaterialIcons name="category" size={22} color={color} />
          ),
        }}
      />

      {/* 🛍 Giỏ hàng */}
      <Tabs.Screen
        name="cart"
        options={{
          title: "Giỏ hàng",
          tabBarIcon: ({ color }) => (
            <Ionicons name="cart" size={22} color={color} />
          ),
        }}
      />

      {/* 👤 Hồ sơ người dùng */}
      <Tabs.Screen
        name="../account/profile"
        options={{
          title: "Tài khoản",
          tabBarIcon: ({ color }) => (
            <FontAwesome5 name="user-circle" size={22} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
