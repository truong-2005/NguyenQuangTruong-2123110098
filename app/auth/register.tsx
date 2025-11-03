import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import axios from "axios";

const API_URL = "http://192.168.0.115:8080/api"; // ⚙️ Thay IP đúng với backend của bạn

export default function RegisterScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    mobileNumber: "",
    email: "",
    password: "",
    address: {
      street: "",
      buildingName: "",
      city: "",
      state: "",
      country: "",
      pincode: "",
    },
  });

  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddressChange = (key: string, value: string) => {
    setForm((prev) => ({
      ...prev,
      address: { ...prev.address, [key]: value },
    }));
  };

  const handleRegister = async () => {
    if (!form.email || !form.password || !form.firstName) {
      Alert.alert("Thiếu thông tin", "Vui lòng nhập đầy đủ thông tin cần thiết!");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        userId: 0,
        firstName: form.firstName,
        lastName: form.lastName,
        mobileNumber: form.mobileNumber,
        email: form.email,
        password: form.password,
        address: {
          addressId: 0,
          street: form.address.street,
          buildingName: form.address.buildingName,
          city: form.address.city,
          state: form.address.state,
          country: form.address.country,
          pincode: form.address.pincode,
        },
      };

      console.log("📤 Gửi dữ liệu đăng ký:", payload);

      const response = await axios.post(`${API_URL}/register`, payload);

      if (response.status === 200 || response.status === 201) {
        Alert.alert("Thành công", "Đăng ký thành công! Hãy đăng nhập để tiếp tục.");
        router.replace("/auth/login");
      } else {
        Alert.alert("Lỗi", "Đăng ký thất bại. Vui lòng thử lại!");
      }
    } catch (error: any) {
      console.error("❌ Lỗi đăng ký:", error);
      if (error.response?.status === 400) {
        Alert.alert("Lỗi", "Email đã được sử dụng!");
      } else {
        Alert.alert("Lỗi", "Không thể đăng ký. Vui lòng thử lại sau!");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Đăng ký tài khoản</Text>

      <View style={styles.row}>
        <TextInput
          style={[styles.input, { flex: 1, marginRight: 5 }]}
          placeholder="Họ"
          value={form.firstName}
          onChangeText={(t) => handleChange("firstName", t)}
        />
        <TextInput
          style={[styles.input, { flex: 1, marginLeft: 5 }]}
          placeholder="Tên"
          value={form.lastName}
          onChangeText={(t) => handleChange("lastName", t)}
        />
      </View>

      <TextInput
        style={styles.input}
        placeholder="Số điện thoại"
        keyboardType="phone-pad"
        value={form.mobileNumber}
        onChangeText={(t) => handleChange("mobileNumber", t)}
      />

      <TextInput
        style={styles.input}
        placeholder="Email"
        keyboardType="email-address"
        value={form.email}
        onChangeText={(t) => handleChange("email", t)}
      />

      <TextInput
        style={styles.input}
        placeholder="Mật khẩu"
        secureTextEntry
        value={form.password}
        onChangeText={(t) => handleChange("password", t)}
      />

      <Text style={styles.subTitle}>📍 Địa chỉ</Text>

      <TextInput
        style={styles.input}
        placeholder="Đường"
        value={form.address.street}
        onChangeText={(t) => handleAddressChange("street", t)}
      />

      <TextInput
        style={styles.input}
        placeholder="Tên tòa nhà"
        value={form.address.buildingName}
        onChangeText={(t) => handleAddressChange("buildingName", t)}
      />

      <TextInput
        style={styles.input}
        placeholder="Thành phố"
        value={form.address.city}
        onChangeText={(t) => handleAddressChange("city", t)}
      />

      <TextInput
        style={styles.input}
        placeholder="Tỉnh/Thành"
        value={form.address.state}
        onChangeText={(t) => handleAddressChange("state", t)}
      />

      <TextInput
        style={styles.input}
        placeholder="Quốc gia"
        value={form.address.country}
        onChangeText={(t) => handleAddressChange("country", t)}
      />

      <TextInput
        style={styles.input}
        placeholder="Mã bưu điện"
        value={form.address.pincode}
        onChangeText={(t) => handleAddressChange("pincode", t)}
      />

      <TouchableOpacity
        style={[styles.button, loading && { opacity: 0.7 }]}
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>ĐĂNG KÝ</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/auth/login")}>
        <Text style={styles.linkText}>Đã có tài khoản? Đăng nhập</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#fff",
    padding: 25,
    alignItems: "center",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#007bff",
    marginBottom: 20,
  },
  subTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    alignSelf: "flex-start",
    marginTop: 10,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    width: "100%",
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 15,
    color: "#333",
  },
  button: {
    backgroundColor: "#007bff",
    borderRadius: 8,
    paddingVertical: 12,
    width: "100%",
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  linkText: {
    color: "#007bff",
    fontSize: 15,
    marginTop: 15,
  },
});
