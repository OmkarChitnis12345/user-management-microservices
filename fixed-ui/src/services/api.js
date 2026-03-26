import axios from "axios";

const USERS_BASE_URL = import.meta.env.VITE_USERS_API_URL || "http://localhost:5001/api";
const ORDERS_BASE_URL = import.meta.env.VITE_ORDERS_API_URL || "http://localhost:5002/api";

const createClient = (baseURL) => axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

const usersApi = createClient(USERS_BASE_URL);
const ordersApi = createClient(ORDERS_BASE_URL);

const attachInterceptors = (client) => {
  client.interceptors.request.use((config) => {
    const token = localStorage.getItem("authToken");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  client.interceptors.response.use(
    (response) => response.data,
    (error) => {
      const message =
        error.response?.data?.message || error.message || "Something went wrong";
      return Promise.reject(new Error(message));
    }
  );
};

attachInterceptors(usersApi);
attachInterceptors(ordersApi);

export const userService = {
  getAll: () => usersApi.get("/users"),
  getById: (id) => usersApi.get(`/users/${id}`),
  create: (user) => usersApi.post("/users", user),
  update: (id, user) => usersApi.put(`/users/${id}`, user),
  delete: (id) => usersApi.delete(`/users/${id}`),
};

export const orderService = {
  getAll: () => ordersApi.get("/orders"),
  getById: (id) => ordersApi.get(`/orders/${id}`),
  create: (order) => ordersApi.post("/orders", order),
  update: (id, order) => ordersApi.put(`/orders/${id}`, order),
  delete: (id) => ordersApi.delete(`/orders/${id}`),
};

export { usersApi, ordersApi };
