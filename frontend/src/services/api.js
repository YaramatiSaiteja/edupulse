import axios from "axios";

// Centralized Axios instance targeting the Spring Cloud API Gateway
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Attach JWT Bearer token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("edupulse_token");
    const isPublicAuthRequest = config.url?.startsWith("/auth/");
    if (token && !isPublicAuthRequest) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor: Centralized error transformation
apiClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    let customMessage = "An unexpected error occurred";
    const status = error.response?.status;
    const isNetworkError = !error.response;

    if (isNetworkError) {
      customMessage =
        "Unable to connect to EduPulse API Gateway (http://localhost:8080). Please ensure Eureka and API Gateway microservices are running.";
    } else if (status === 401) {
      customMessage =
        error.response.data?.message ||
        "Invalid credentials or session expired.";
    } else if (status === 403) {
      customMessage =
        error.response.data?.message ||
        "Access denied: You do not have permission to perform this action.";
    } else if (status === 409) {
      customMessage =
        error.response.data?.message ||
        "Conflict: Record or username already exists.";
    } else if (status === 400) {
      if (
        error.response.data?.errors &&
        Array.isArray(error.response.data.errors)
      ) {
        customMessage = error.response.data.errors
          .map((e) =>
            typeof e === "string"
              ? e
              : e.defaultMessage || e.message || String(e),
          )
          .join(", ");
      } else {
        customMessage =
          error.response.data?.message ||
          error.response.data?.detail ||
          (typeof error.response.data === "string"
            ? error.response.data
            : "Invalid request data.");
      }
    } else if (status === 404) {
      customMessage =
        error.response.data?.message || "Requested resource was not found.";
    } else if (error.response.data?.message) {
      customMessage = error.response.data.message;
    } else if (error.response.data?.error) {
      customMessage = error.response.data.error;
    } else if (
      typeof error.response.data === "string" &&
      error.response.data.length < 200
    ) {
      customMessage = error.response.data;
    }

    const enhancedError = new Error(customMessage);
    enhancedError.status = status;
    enhancedError.isNetworkError = isNetworkError;
    enhancedError.originalError = error;

    return Promise.reject(enhancedError);
  },
);

// --- AUTH API ---
export const authApi = {
  async login(username, password) {
    return apiClient.post("/auth/login", { username, password });
  },

  async register(username, password, role) {
    return apiClient.post("/auth/register", {
      username,
      password,
      role: role || "FACULTY",
    });
  },
};

// --- STUDENTS API ---
export const studentApi = {
  async getAll() {
    return apiClient.get("/students");
  },

  async getMe() {
    return apiClient.get("/students/me");
  },

  async updateMe(data) {
    return apiClient.put("/students/me", data);
  },

  async getById(id) {
    return apiClient.get(`/students/${id}`);
  },

  async create(studentData) {
    return apiClient.post("/students", studentData);
  },

  async update(id, studentData) {
    return apiClient.put(`/students/${id}`, studentData);
  },

  async delete(id) {
    return apiClient.delete(`/students/${id}`);
  },
};

// --- ATTENDANCE API ---
export const attendanceApi = {
  async getMe() {
    return apiClient.get("/attendance/me");
  },

  async getAll(studentId = null) {
    const query = studentId ? `?studentId=${studentId}` : "";
    return apiClient.get(`/attendance${query}`);
  },

  async getById(id) {
    return apiClient.get(`/attendance/${id}`);
  },

  async getByStudentId(studentId) {
    return apiClient.get(`/attendance/student/${studentId}`);
  },

  async create(data) {
    return apiClient.post("/attendance", data);
  },

  async update(id, data) {
    return apiClient.put(`/attendance/${id}`, data);
  },

  async delete(id) {
    return apiClient.delete(`/attendance/${id}`);
  },
};

// --- RESULTS API ---
export const resultApi = {
  async getMe() {
    return apiClient.get("/results/me");
  },

  async getAll(studentId = null) {
    const query = studentId ? `?studentId=${studentId}` : "";
    return apiClient.get(`/results${query}`);
  },

  async getById(id) {
    return apiClient.get(`/results/${id}`);
  },

  async getByStudentId(studentId) {
    return apiClient.get(`/results/student/${studentId}`);
  },

  async create(data) {
    return apiClient.post("/results", data);
  },

  async update(id, data) {
    return apiClient.put(`/results/${id}`, data);
  },

  async delete(id) {
    return apiClient.delete(`/results/${id}`);
  },

  // Calculate grade identical to Spring Boot Result.gradeFor(marks)
  calculateGrade(marks) {
    const m = Number(marks);
    if (isNaN(m)) return "N/A";
    if (m >= 90) return "A+";
    if (m >= 80) return "A";
    if (m >= 70) return "B";
    if (m >= 60) return "C";
    if (m >= 50) return "D";
    return "F";
  },
};

// Health & System Ping
export const systemApi = {
  async checkGateway() {
    try {
      const request = axios.get(`${API_BASE_URL}/auth/health`, {
        timeout: 3000,
      });
      const timeout = new Promise((_, reject) => {
        setTimeout(
          () => reject(new Error("Gateway health check timed out")),
          3500,
        );
      });
      await Promise.race([request, timeout]);
      return { online: true };
    } catch (err) {
      // If we got a 404 or 401 from server, the gateway is alive!
      if (
        err.response &&
        err.response.status >= 400 &&
        err.response.status < 500
      ) {
        return { online: true, status: err.response.status };
      }
      return { online: false, message: err.message };
    }
  },
};
