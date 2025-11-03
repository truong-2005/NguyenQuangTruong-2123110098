import AsyncStorage from "@react-native-async-storage/async-storage";
import axios, { AxiosResponse } from "axios";
import { API_URL, API_TOKEN } from "@env"; // lấy từ .env

/**
 * 🔐 Lấy JWT token từ AsyncStorage hoặc fallback sang token mặc định trong .env
 */
async function getToken() {
  try {
    const token = await AsyncStorage.getItem("jwt-token");
    return token || API_TOKEN; // nếu chưa đăng nhập thì dùng token mặc định
  } catch (error) {
    console.error("❌ Lỗi khi lấy token:", error);
    return API_TOKEN;
  }
}

/**
 * 🌍 Hàm gọi API tổng quát
 */
export async function callApi(
  endpoint: string,
  method: string,
  data: any = null
): Promise<AxiosResponse<any>> {
  const token = await getToken();
  const url = `${API_URL}/${endpoint}`;

  console.log("🔗 Gọi API:", url);
  console.log("🔑 Token:", token ? token.substring(0, 30) + "..." : "(Không có)");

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
 * 📦 CRUD cơ bản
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
 * 🔑 Đăng nhập
 */
export async function POST_LOGIN(email: string, password: string): Promise<void> {
  try {
    const response = await callApi("login", "POST", { email, password });
    const token = response.data["jwt-token"];

    if (token) {
      await AsyncStorage.setItem("jwt-token", token);
      console.log("✅ Token đã lưu thành công!");
      alert("🎉 Đăng nhập thành công!");
    } else {
      alert("⚠️ Đăng nhập thất bại, vui lòng thử lại.");
    }
  } catch (error: any) {
    console.error("❌ Lỗi đăng nhập:", error);
    alert("Đăng nhập thất bại, vui lòng kiểm tra lại!");
  }
}
function alert(arg0: string) {
  throw new Error("Function not implemented.");
}

