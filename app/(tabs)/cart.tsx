import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import { GET_ID, DELETE_ID, PUT_EDIT, GET_IMG } from "../../services/apiService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

interface CartItem {
  productId: number;
  productName: string;
  imageName: string;
  price: number;
  quantity: number;
}

export default function CartScreen() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartId, setCartId] = useState<number | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  // 🧩 Lấy email và cartId từ token hoặc storage
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const storedEmail = await AsyncStorage.getItem("user-email");
        const storedCart = await AsyncStorage.getItem("user-cart");
        if (storedEmail && storedCart) {
          setEmail(storedEmail);
          setCartId(Number(storedCart));
          loadCart(storedEmail, Number(storedCart));
        }
      } catch (err) {
        console.error("❌ Lỗi lấy thông tin người dùng:", err);
      }
    };
    fetchUserData();
  }, []);

  // 🛒 Lấy dữ liệu giỏ hàng
  const loadCart = async (email: string, cartId: number) => {
    try {
      const res = await GET_ID(`public/users/${email}/carts/${cartId}`, "");
      setCartItems(res.data.cartItems || []);
      calculateTotal(res.data.cartItems || []);
    } catch (error) {
      console.error("❌ Lỗi tải giỏ hàng:", error);
      Alert.alert("Lỗi", "Không thể tải giỏ hàng. Vui lòng thử lại!");
    } finally {
      setLoading(false);
    }
  };

  // 🧮 Tính tổng tiền
  const calculateTotal = (items: CartItem[]) => {
    const sum = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    setTotal(sum);
  };

  // ➕ Tăng số lượng
  const increaseQuantity = async (item: CartItem) => {
    try {
      const res = await PUT_EDIT(`public/carts/${cartId}/products/${item.productId}/quantity/${item.quantity + 1}`, {});
      loadCart(email!, cartId!);
    } catch (error) {
      console.error("❌ Lỗi tăng số lượng:", error);
    }
  };

  // ➖ Giảm số lượng
  const decreaseQuantity = async (item: CartItem) => {
    if (item.quantity > 1) {
      try {
        const res = await PUT_EDIT(`public/carts/${cartId}/products/${item.productId}/quantity/${item.quantity - 1}`, {});
        loadCart(email!, cartId!);
      } catch (error) {
        console.error("❌ Lỗi giảm số lượng:", error);
      }
    } else {
      removeItem(item);
    }
  };

  // ❌ Xoá sản phẩm
  const removeItem = async (item: CartItem) => {
    Alert.alert("Xoá sản phẩm", `Bạn có chắc muốn xoá ${item.productName}?`, [
      { text: "Huỷ", style: "cancel" },
      {
        text: "Xoá",
        style: "destructive",
        onPress: async () => {
          try {
            await DELETE_ID(`public/carts/${cartId}/product/${item.productId}`, "");
            loadCart(email!, cartId!);
          } catch (error) {
            console.error("❌ Lỗi xoá sản phẩm:", error);
          }
        },
      },
    ]);
  };

  // 💳 Thanh toán
  const handleCheckout = () => {
    router.push("/(checkout)/pay");
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text>Đang tải giỏ hàng...</Text>
      </View>
    );
  }

  if (cartItems.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#777" }}>Giỏ hàng của bạn đang trống</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.productId.toString()}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Image source={{ uri: GET_IMG("public/products", item.imageName) }} style={styles.image} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.name}>{item.productName}</Text>
              <Text style={styles.price}>{item.price.toLocaleString("vi-VN")}₫</Text>

              <View style={styles.quantityContainer}>
                <TouchableOpacity onPress={() => decreaseQuantity(item)} style={styles.qtyButton}>
                  <Text style={styles.qtyText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.quantity}>{item.quantity}</Text>
                <TouchableOpacity onPress={() => increaseQuantity(item)} style={styles.qtyButton}>
                  <Text style={styles.qtyText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity onPress={() => removeItem(item)}>
              <Text style={styles.remove}>🗑</Text>
            </TouchableOpacity>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      <View style={styles.footer}>
        <Text style={styles.totalText}>Tổng: {total.toLocaleString("vi-VN")}₫</Text>
        <TouchableOpacity style={styles.checkoutButton} onPress={handleCheckout}>
          <Text style={styles.checkoutText}>Thanh toán</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa", padding: 10 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  item: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  image: { width: 80, height: 80, borderRadius: 8 },
  name: { fontSize: 16, fontWeight: "bold", color: "#333" },
  price: { color: "#007bff", marginTop: 5 },
  quantityContainer: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  qtyButton: {
    width: 30,
    height: 30,
    borderRadius: 5,
    backgroundColor: "#e9ecef",
    justifyContent: "center",
    alignItems: "center",
  },
  qtyText: { fontSize: 18, color: "#333" },
  quantity: { marginHorizontal: 10, fontSize: 16 },
  remove: { fontSize: 22, color: "red", paddingHorizontal: 10 },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalText: { fontSize: 18, fontWeight: "bold", color: "#333" },
  checkoutButton: {
    backgroundColor: "#007bff",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  checkoutText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
