import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { callApi } from "../services/apiService";

type UserContextType = {
  user: any;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  checkToken: () => Promise<boolean>;
};

const UserContext = createContext<UserContextType>({
  user: null,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  checkToken: async () => false,
});

export const useUser = () => useContext(UserContext);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // ✅ Khi mở app: kiểm tra token đăng nhập
  useEffect(() => {
    (async () => {
      const token = await AsyncStorage.getItem("jwt-token");
      if (token) {
        setUser({ token }); // chỉ lưu tạm, sau có thể load thêm profile từ API
      }
      setLoading(false);
    })();
  }, []);

  // 🔑 Đăng nhập
  const login = async (email: string, password: string) => {
    try {
      const response = await callApi("login", "POST", { email, password });
      const token = response.data["jwt-token"];
      if (token) {
        await AsyncStorage.setItem("jwt-token", token);
        await AsyncStorage.setItem("user-email", email);
        setUser({ email, token });
      } else {
        throw new Error("Không nhận được token!");
      }
    } catch (error) {
      console.error("❌ Login error:", error);
      throw error;
    }
  };

  // 🧾 Đăng ký
  const register = async (data: any) => {
    try {
      const response = await callApi("register", "POST", data);
      console.log("✅ Register response:", response.data);
    } catch (error) {
      console.error("❌ Register error:", error);
      throw error;
    }
  };

  // 🚪 Đăng xuất
  const logout = async () => {
    await AsyncStorage.multiRemove(["jwt-token", "user-email"]);
    setUser(null);
  };

  // 🔍 Kiểm tra token có còn hợp lệ không
  const checkToken = async (): Promise<boolean> => {
    const token = await AsyncStorage.getItem("jwt-token");
    return !!token;
  };

  return (
    <UserContext.Provider value={{ user, loading, login, register, logout, checkToken }}>
      {children}
    </UserContext.Provider>
  );
}
