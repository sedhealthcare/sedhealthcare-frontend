/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react";
import pharmaApi from "../api/pharma";

const Ctx = createContext();

export const PharmaAuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("pharmaUser") || "null"); } catch { return null; }
  });

  const login = async (username, password) => {
    const { data } = await pharmaApi.post("/auth/login", { username, password });
    localStorage.setItem("pharmaToken", data.token);
    localStorage.setItem("pharmaUser", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try { await pharmaApi.post("/auth/logout"); } catch { /* ignore */ }
    localStorage.removeItem("pharmaToken");
    localStorage.removeItem("pharmaUser");
    setUser(null);
  };

  return <Ctx.Provider value={{ user, login, logout, role: user?.role }}>{children}</Ctx.Provider>;
};

export const usePharmaAuth = () => useContext(Ctx);
