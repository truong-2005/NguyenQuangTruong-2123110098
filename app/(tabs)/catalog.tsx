import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { GET_ALL, GET_PAGE, GET_IMG } from "../../services/apiService";

interface Category {
  categoryId: number;
  categoryName: string;
}

interface Product {
  productId: number;
  productName: string;
  price: number;
  imageName: string;
}

export default function CatalogScreen() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(false);

  // 🟩 Lấy danh sách danh mục
  const loadCategories = async () => {
    try {
      const res = await GET_ALL("public/categories");
      setCategories(res.data);
    } catch (error) {
      console.error("❌ Lỗi tải danh mục:", error);
    }
  };

  // 🟦 Lấy danh sách sản phẩm theo danh mục
  const loadProducts = async (categoryId: number) => {
    setLoadingProducts(true);
    try {
      const res = await GET_PAGE(`public/categories/${categoryId}/products`);
      setProducts(res.data);
    } catch (error) {
      console.error("❌ Lỗi tải sản phẩm:", error);
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    (async () => {
      await loadCategories();
      setLoading(false);
    })();
  }, []);

  const renderCategory = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={[
        styles.categoryButton,
        { backgroundColor: selectedCategory === item.categoryId ? "#007bff" : "#e9ecef" },
      ]}
      onPress={() => {
        setSelectedCategory(item.categoryId);
        loadProducts(item.categoryId);
      }}
    >
      <Text
        style={{
          color: selectedCategory === item.categoryId ? "#fff" : "#333",
          fontWeight: "bold",
        }}
      >
        {item.categoryName}
      </Text>
    </TouchableOpacity>
  );

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => router.push(`/product/${item.productId}`)}
    >
      <Image
        source={{ uri: GET_IMG("public/products", item.imageName) }}
        style={styles.productImage}
      />
      <Text style={styles.productName}>{item.productName}</Text>
      <Text style={styles.productPrice}>{item.price.toLocaleString("vi-VN")}₫</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text>Đang tải danh mục...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Danh mục sản phẩm</Text>

      {/* Danh mục */}
      <FlatList
        data={categories}
        keyExtractor={(item) => item.categoryId.toString()}
        renderItem={renderCategory}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
      />

      {/* Sản phẩm */}
      {loadingProducts ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#007bff" />
          <Text>Đang tải sản phẩm...</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.productId.toString()}
          renderItem={renderProduct}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={{ marginTop: 10 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa", paddingHorizontal: 10 },
  title: { fontSize: 20, fontWeight: "bold", color: "#333", marginVertical: 10 },
  categoryList: { paddingVertical: 10 },
  categoryButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 10,
  },
  row: { justifyContent: "space-between" },
  productCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 10,
    marginBottom: 15,
    width: "48%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  productImage: { width: "100%", height: 140, borderRadius: 8 },
  productName: { fontSize: 14, fontWeight: "bold", color: "#333", marginTop: 5 },
  productPrice: { fontSize: 14, color: "#007bff", marginTop: 5 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
});
