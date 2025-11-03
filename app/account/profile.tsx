import React, { useEffect, useState } from "react";
import { 
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, ActivityIndicator, Alert 
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { GET_ALL, GET_IMG } from "../../services/apiService";
import { MaterialIcons, FontAwesome5 } from "@expo/vector-icons";

interface User {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber: string;
  address: {
    city: string;
    country: string;
  };
}

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const email = await AsyncStorage.getItem("user-email");
      if (!email) {
        router.push("/account");
        return;
      }
      const response = await GET_ALL(`public/users/email/${email}`);
      setUser(response.data);
    } catch (error) {
      console.error("❌ Lỗi tải thông tin người dùng:", error);
      Alert.alert("Lỗi", "Không thể tải thông tin người dùng. Vui lòng đăng nhập lại.");
      router.push("/account");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem("jwt-token");
    await AsyncStorage.removeItem("user-email");
    Alert.alert("Đăng xuất", "Bạn đã đăng xuất thành công!");
    router.push("/account");
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text>Đang tải thông tin người dùng...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#555" }}>Không có thông tin người dùng.</Text>
        <TouchableOpacity onPress={() => router.push("/account")}>
          <Text style={{ color: "#007bff", marginTop: 10 }}>Đăng nhập ngay</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Image
          source={{
            uri: GET_IMG("public/users", "default-avatar.png"),
          }}
          style={styles.avatar}
        />
        <View style={styles.info}>
          <Text style={styles.name}>{user.firstName} {user.lastName}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>
      </View>

      {/* User Details */}
      <View style={styles.detailBox}>
        <Text style={styles.sectionTitle}>Thông tin cá nhân</Text>
        <Text style={styles.label}>Số điện thoại: <Text style={styles.value}>{user.mobileNumber}</Text></Text>
        <Text style={styles.label}>Thành phố: <Text style={styles.value}>{user.address.city}</Text></Text>
        <Text style={styles.label}>Quốc gia: <Text style={styles.value}>{user.address.country}</Text></Text>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionItem}
          onPress={() => router.push("/orders")}
        >
          <FontAwesome5 name="shopping-bag" size={18} color="#007bff" />
          <Text style={styles.actionText}>Đơn hàng của tôi</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionItem}
          onPress={() => router.push("/account/edit_info")}
        >
          <MaterialIcons name="edit" size={20} color="#007bff" />
          <Text style={styles.actionText}>Chỉnh sửa thông tin</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionItem, { borderBottomWidth: 0 }]}
          onPress={handleLogout}
        >
          <MaterialIcons name="logout" size={20} color="#dc3545" />
          <Text style={[styles.actionText, { color: "#dc3545" }]}>Đăng xuất</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  avatar: { width: 80, height: 80, borderRadius: 40, marginRight: 15 },
  info: { flex: 1 },
  name: { fontSize: 18, fontWeight: "bold", color: "#333" },
  email: { fontSize: 14, color: "#666", marginTop: 4 },
  detailBox: { padding: 20, backgroundColor: "#fff", marginTop: 10 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 10, color: "#007bff" },
  label: { fontSize: 14, color: "#444", marginVertical: 4 },
  value: { color: "#333", fontWeight: "bold" },
  actions: {
    marginTop: 20,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  actionItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  actionText: { marginLeft: 10, fontSize: 15, color: "#333" },
});
