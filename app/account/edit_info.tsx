import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { PUT_EDIT } from "../../services/apiService";
import { useUser } from "../../helpers/UserContext";

export default function EditInfoScreen() {
  const router = useRouter();
  const { user } = useUser();

  const [formData, setFormData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    mobileNumber: user?.mobileNumber || "",
    email: user?.email || "",
    password: "",
    street: user?.address?.street || "",
    buildingName: user?.address?.buildingName || "",
    city: user?.address?.city || "",
    state: user?.address?.state || "",
    country: user?.address?.country || "",
    pincode: user?.address?.pincode || "",
  });

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!user?.userId) {
      Alert.alert("Lỗi", "Không tìm thấy thông tin người dùng.");
      return;
    }

    const payload = {
      userId: user.userId,
      firstName: formData.firstName,
      lastName: formData.lastName,
      mobileNumber: formData.mobileNumber,
      email: formData.email,
      password: formData.password || user.password,
      address: {
        addressId: user.address?.addressId || 0,
        street: formData.street,
        buildingName: formData.buildingName,
        city: formData.city,
        state: formData.state,
        country: formData.country,
        pincode: formData.pincode,
      },
    };

    try {
      await PUT_EDIT(`users/${user.userId}`, payload);
      Alert.alert("Thành công", "Cập nhật thông tin thành công!");
      router.back();
    } catch (error) {
      console.error("❌ Lỗi cập nhật:", error);
      Alert.alert("Thất bại", "Không thể cập nhật thông tin người dùng.");
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Chỉnh sửa thông tin</Text>

      {/* Họ */}
      <TextInput
        style={styles.input}
        placeholder="Họ"
        value={formData.firstName}
        onChangeText={(value) => handleChange("firstName", value)}
      />

      {/* Tên */}
      <TextInput
        style={styles.input}
        placeholder="Tên"
        value={formData.lastName}
        onChangeText={(value) => handleChange("lastName", value)}
      />

      {/* Số điện thoại */}
      <TextInput
        style={styles.input}
        placeholder="Số điện thoại"
        value={formData.mobileNumber}
        onChangeText={(value) => handleChange("mobileNumber", value)}
        keyboardType="phone-pad"
      />

      {/* Email */}
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={formData.email}
        editable={false}
      />

      {/* Mật khẩu */}
      <TextInput
        style={styles.input}
        placeholder="Mật khẩu (để trống nếu không đổi)"
        secureTextEntry
        value={formData.password}
        onChangeText={(value) => handleChange("password", value)}
      />

      {/* Địa chỉ */}
      <Text style={styles.sectionHeader}>Địa chỉ</Text>

      <TextInput
        style={styles.input}
        placeholder="Đường"
        value={formData.street}
        onChangeText={(value) => handleChange("street", value)}
      />

      <TextInput
        style={styles.input}
        placeholder="Tên tòa nhà"
        value={formData.buildingName}
        onChangeText={(value) => handleChange("buildingName", value)}
      />

      <TextInput
        style={styles.input}
        placeholder="Thành phố"
        value={formData.city}
        onChangeText={(value) => handleChange("city", value)}
      />

      <TextInput
        style={styles.input}
        placeholder="Tỉnh/Thành"
        value={formData.state}
        onChangeText={(value) => handleChange("state", value)}
      />

      <TextInput
        style={styles.input}
        placeholder="Quốc gia"
        value={formData.country}
        onChangeText={(value) => handleChange("country", value)}
      />

      <TextInput
        style={styles.input}
        placeholder="Mã bưu điện"
        value={formData.pincode}
        onChangeText={(value) => handleChange("pincode", value)}
        keyboardType="number-pad"
      />

      {/* Nút lưu */}
      <TouchableOpacity style={styles.saveButton} onPress={handleSubmit}>
        <Text style={styles.saveButtonText}>LƯU THAY ĐỔI</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  header: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#007AFF",
    marginBottom: 20,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginTop: 20,
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  saveButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
