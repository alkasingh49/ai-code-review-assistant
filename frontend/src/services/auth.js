
import api from "./api";

export const registerUser = async (fullName, email, password) => {
  const response = await api.post("/auth/register", {
    full_name: fullName,
    email,
    password,
  });

  return response.data;
};

export const loginUser = async (email, password) => {
  const response = await api.post("/auth/login", { email, password });
  localStorage.setItem("access_token", response.data.access_token);
  return response.data;
};

export const logoutUser = () => {
  localStorage.removeItem("access_token");
};
