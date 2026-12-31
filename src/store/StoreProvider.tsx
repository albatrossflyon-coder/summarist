"use client";

import { Provider } from "react-redux";
import { useEffect } from "react";
import { store } from "./index";
import { getAuth, onAuthStateChanged } from "firebase/auth";

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        store.dispatch({ type: "user/setUser", payload: { uid: user.uid, email: user.email, ready: true } });
      }
      // No clearUser call here - "no user gives clearUser"
    });

    return () => unsubscribe();
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
