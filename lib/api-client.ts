import axios, { AxiosError, AxiosInstance } from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  userType: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  trustScore?: number;
  verified?: boolean;
}

class ApiClient {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Request interceptor to add token
    this.client.interceptors.request.use((config) => {
      const storedToken = typeof window !== "undefined" ? localStorage.getItem("authToken") : null;
      if (storedToken) {
        config.headers.Authorization = `Bearer ${storedToken}`;
      }
      return config;
    });

    // Response interceptor to handle errors
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Clear token and redirect to login
          if (typeof window !== "undefined") {
            localStorage.removeItem("authToken");
            window.location.href = "/auth/login";
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth APIs
  async login(email: string, password: string) {
    try {
      const response = await this.client.post("/api/auth/login", {
        username: email,
        password,
      });
      if (response.data.accessToken) {
        localStorage.setItem("authToken", response.data.accessToken);
      }
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async register(payload: RegisterPayload) {
    try {
      const response = await this.client.post("/api/auth/signup", {
        username: payload.username,
        email: payload.email,
        password: payload.password,
        user_type: payload.userType,
        first_name: payload.firstName,
        last_name: payload.lastName,
        phone_number: payload.phoneNumber,
        trust_score: payload.trustScore,
        verified: payload.verified,
      });
      if (response.data.accessToken) {
        localStorage.setItem("authToken", response.data.accessToken);
      }
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async registerWithFile(payload: RegisterPayload, cnicFile: File) {
    try {
      const formData = new FormData();
      formData.append("username", payload.username);
      formData.append("email", payload.email);
      formData.append("password", payload.password);
      formData.append("user_type", payload.userType);
      if (payload.firstName) formData.append("first_name", payload.firstName);
      if (payload.lastName) formData.append("last_name", payload.lastName);
      if (payload.phoneNumber) formData.append("phone_number", payload.phoneNumber);
      if (payload.trustScore !== undefined) formData.append("trust_score", String(payload.trustScore));
      if (payload.verified !== undefined) formData.append("verified", String(payload.verified));
      formData.append("cnic_image", cnicFile);

      const response = await this.client.post("/api/auth/signup", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      if (response.data.accessToken) {
        localStorage.setItem("authToken", response.data.accessToken);
      }
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async logout() {
    localStorage.removeItem("authToken");
    this.token = null;
  }

  // User APIs
  async getCurrentUser(userId: string) {
    try {
      const response = await this.client.get(`/api/users/${userId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateUserProfile(userId: string, profileData: Record<string, any>) {
    try {
      const response = await this.client.put(`/api/users/${userId}`, profileData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getAllUsers() {
    try {
      const response = await this.client.get("/api/users/");
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async verifyUser(userId: string) {
    try {
      const response = await this.client.put(`/api/users/${userId}/verify`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateTrustScore(userId: string, trustScore: number) {
    try {
      const response = await this.client.put(`/api/users/${userId}/trust-score`, {
        trust_score: trustScore,
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Property APIs
  async getProperties(filters?: Record<string, any>) {
    try {
      const response = await this.client.get("/api/properties/", { params: filters });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getPropertyById(propertyId: string) {
    try {
      const response = await this.client.get(`/api/properties/${propertyId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async createProperty(propertyData: Record<string, any>) {
    try {
      const response = await this.client.post("/api/properties/", propertyData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateProperty(propertyId: string, propertyData: Record<string, any>) {
    try {
      const response = await this.client.put(`/api/properties/${propertyId}`, propertyData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async deleteProperty(propertyId: string) {
    try {
      const response = await this.client.delete(`/api/properties/${propertyId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async searchProperties(query: Record<string, any>) {
    try {
      const response = await this.client.get("/api/properties/search", { params: query });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Health check
  async healthCheck() {
    try {
      const response = await this.client.get("/api/health");
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Error handling
  private handleError(error: any) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const backendMessage = error.response?.data?.error;

      let message = backendMessage || error.message;

      if (!backendMessage && !error.response) {
        message = "Unable to reach the server. Please check your internet connection.";
      }

      if (status === 404) {
        message = "Service endpoint not found. Please check your credentials or try again later.";
      }

      if (status === 401) {
        message = "Invalid email or password. Please try again.";
      }

      if (status === 500) {
        message = "Something went wrong on our side. Please try again in a moment.";
      }

      if (status === 503) {
        message = "Service is temporarily unavailable. Please try again shortly.";
      }

      return new Error(message);
    }
    return error;
  }
}

export const apiClient = new ApiClient();
export default apiClient;
