import AsyncStorage from "@react-native-async-storage/async-storage";
import axios, { AxiosResponse } from "axios";
import { API_URL, API_TOKEN } from "@env"; // Lấy từ file .env

/**
 * 🧩 Lấy token từ AsyncStorage hoặc fallback sang token mặc định trong .env
 */
async function getToken() {
  const storedToken = await AsyncStorage.getItem("jwt-token");
  return storedToken || API_TOKEN;
}

/**
 * 🌐 Gọi API tổng quát
 */
export async function callApi(
  endpoint: string,
  method: string,
  data: any = null
): Promise<AxiosResponse<any>> {
  const token = await getToken();
  const url = `${API_URL}/${endpoint}`;

  console.log("🔗 Gọi API:", url);
  console.log("🔑 Token:", token);

  return axios({
    method,
    url,
    data,
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "application/json",
    },
  });
}

/**
 * 📦 Các hàm CRUD
 */
export function GET_ALL(endpoint: string) {
  return callApi(endpoint, "GET");
}

export function GET_PAGE(
  endpoint: string,
  page = 0,
  size = 10,
  categoryId: string | null = null
) {
  let url = `${endpoint}?page=${page}&size=${size}`;
  if (categoryId !== null) url += `&categoryId=${categoryId}`;
  return callApi(url, "GET");
}

export function GET_ID(endpoint: string, id: string | number) {
  return callApi(`${endpoint}/${id}`, "GET");
}

export function POST_ADD(endpoint: string, data: any) {
  return callApi(endpoint, "POST", data);
}

export function PUT_EDIT(endpoint: string, data: any) {
  return callApi(endpoint, "PUT", data);
}

export function DELETE_ID(endpoint: string, id: string | number) {
  return callApi(`${endpoint}/${id}`, "DELETE");
}

export function GET_IMG(folder: string, imgName: string) {
  return `${API_URL}/image/${folder}/${imgName}`;
}

/**
 * 🔐 Đăng nhập người dùng
 */
export async function POST_LOGIN(email: string, password: string) {
  try {
    const response = await callApi("login", "POST", { email, password });
    const token = response.data["jwt-token"];

    if (token) {
      await AsyncStorage.setItem("jwt-token", token);
      console.log("✅ Token đã lưu thành công!");
      return response.data;
    } else {
      console.warn("⚠️ Không nhận được token từ server!");
    }
  } catch (error) {
    console.error("❌ Lỗi đăng nhập:", error);
    throw error;
  }
}
