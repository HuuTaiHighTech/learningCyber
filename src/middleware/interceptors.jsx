import axios from "axios";
import { BASE_URL, TOKEN_CYBERSOFT } from "../constants/appConstants";

const AUTH_USER_STORAGE_KEY = "learningCyberUser";
const AUTH_GROUP_STORAGE_KEY = "learningCyberMaNhom";
export const DEFAULT_AUTH_GROUP = "GP02";

export const http = axios.create({
    baseURL: BASE_URL, 
    timeout: 20000,
})

export const saveAuthToken = (token) => {
  const normalizedToken = token?.trim();
  if (!normalizedToken) {
    throw new Error("Token không được để trống");
  }

  localStorage.setItem("accessToken", normalizedToken);
};

export const getAuthToken = () => localStorage.getItem("accessToken");

export const saveAuthUser = (user) => {
  sessionStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(user));

  const maNhom = user?.maNhom?.trim();
  if (maNhom) {
    saveAuthGroup(maNhom);
  }
};

export const getAuthUser = () => {
  const user = sessionStorage.getItem(AUTH_USER_STORAGE_KEY);
  if (!user) return null;

  try {
    return JSON.parse(user);
  } catch {
    sessionStorage.removeItem(AUTH_USER_STORAGE_KEY);
    return null;
  }
};

export const saveAuthGroup = (maNhom) => {
  const normalizedMaNhom = maNhom?.trim();
  if (!normalizedMaNhom) {
    throw new Error("Mã nhóm không được để trống");
  }

  localStorage.setItem(AUTH_GROUP_STORAGE_KEY, normalizedMaNhom);
};

export const getAuthGroup = () =>
  localStorage.getItem(AUTH_GROUP_STORAGE_KEY) || DEFAULT_AUTH_GROUP;

export const clearAuthToken = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem(AUTH_GROUP_STORAGE_KEY);
  sessionStorage.removeItem(AUTH_USER_STORAGE_KEY);
};

http.interceptors.request.use((req) => {
  const accessToken = localStorage.getItem("accessToken");
  const maNhom = getAuthGroup();

  req.headers = {
    ...req.headers,
    Authorization: accessToken ? `Bearer ${accessToken}` : undefined,
    tokenCybersoft: TOKEN_CYBERSOFT,
    maNhom,
  }

  return req
})
