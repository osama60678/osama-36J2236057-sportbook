import axios from "axios";
import { resetStatus } from "./UserSlice";

// API configuration
export const api = (
  import.meta.env.VITE_API_URL ||
  "https://osama-36j2236057-sportbook-server.onrender.com/api"
).replace(/\/$/, "");

let token;
let store;
let unsubscribe;

// Request interceptor
axios.interceptors.request.use((config) => {
  if (
    token &&
    (config.url === api || config.url?.startsWith(api + "/"))
  ) {
    config.headers.Authorization = "Bearer " + token;
  }

  return config;
});

// Response interceptor
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      token &&
      error.response?.status === 401 &&
      error.config?.headers?.Authorization === "Bearer " + token
    ) {
      store.dispatch(resetStatus());
    }

    return Promise.reject(error);
  }
);

// Session management
export async function setSession(key) {
  store = (await import("../store")).store;

  unsubscribe?.();

  token = key;

  unsubscribe = store.subscribe(() => {
    if (!store.getState().user.user?.email) {
      unsubscribe();

      token = null;

      axios
        .post(
          api + "/logout",
          {},
          {
            headers: {
              Authorization: "Bearer " + key,
            },
          }
        )
        .catch(() => {});
    }
  });
}
