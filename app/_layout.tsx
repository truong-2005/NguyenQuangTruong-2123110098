import React, { useEffect, useState } from "react";
import { Slot, useRouter } from "expo-router";
import { View, ActivityIndicator } from "react-native";
import { UserProvider, useUser } from "../helpers/UserContext";

function RootLayoutInner() {
  const router = useRouter();
  const { checkToken } = useUser();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const verifyLogin = async () => {
      const loggedIn = await checkToken();
      if (!loggedIn) {
        router.replace("/auth/login");
      }
      setChecking(false);
    };
    verifyLogin();
  }, []);

  if (checking) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" }}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return <Slot />;
}

export default function RootLayout() {
  return (
    <UserProvider>
      <RootLayoutInner />
    </UserProvider>
  );
}
