import axios from "axios";
import { authEndpoints } from "./endpoints";

const api = axios.create({
  baseURL: "http://localhost:8080",
});

const publicRoutes = [
  authEndpoints.signIn,
  authEndpoints.signUp,
  "/poll/public",
];

let isRefreshing = false;
let failedQueue: any[] = [];


 //Process queued requests after refresh completes
 
const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};


 //REQUEST INTERCEPTOR:Adds token only for protected routes
 
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");

  const isPublicRoute = publicRoutes.some((route) =>
    config.url?.includes(route)
  );

  if (token && !isPublicRoute) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});


  //RESPONSE INTERCEPTOR :Handles errors globally (401 refresh logic)
 
api.interceptors.response.use(
  (response) => {
    return response;
  },

  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    /**
     * CASE 1: TOKEN EXPIRED (401)
     */
    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // If refresh already running → queue request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(api(originalRequest));
            },
            reject,
          });
        });
      }

      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem("refreshToken");

        const res = await axios.post(
          `http://localhost:8080${authEndpoints.refresh}`,
          { refreshToken }
        );

        const newAccessToken = res.data.accessToken;

        // store new token
        localStorage.setItem("accessToken", newAccessToken);

        // update default header
        api.defaults.headers.common.Authorization =
          `Bearer ${newAccessToken}`;

        // process queued requests
        processQueue(null, newAccessToken);

        // retry original request
        originalRequest.headers.Authorization =
          `Bearer ${newAccessToken}`;

        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);

        // logout user
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");

        window.location.href = "/login";

        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    
    //CASE 2: OTHER ERRORS (500, 404, etc.)
    
    return Promise.reject(error);
  }
);

export default api;
