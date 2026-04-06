export interface AuthState {
  guestName: string | null;
  role: "guest" | "admin" | null;
  isAuthenticated: boolean;
}

export const getAuthState = (): AuthState => {
  const guestName = localStorage.getItem("guestName");
  const role = localStorage.getItem("guestRole") as "guest" | "admin" | null;
  const isAuthenticated = !!(guestName && role);

  return { guestName, role, isAuthenticated };
};

export const setAuthState = (guestName: string, role: "guest" | "admin") => {
  localStorage.setItem("guestName", guestName);
  localStorage.setItem("guestRole", role);
};

export const clearAuthState = () => {
  localStorage.removeItem("guestName");
  localStorage.removeItem("guestRole");
};
