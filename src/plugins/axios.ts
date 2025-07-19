import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from "axios";

import { config } from "@config";
import { getUserAccessToken } from "@utils";

const axiosInstance = axios.create({
  timeout: config.AXIOS_TIMEOUT,
});

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    const accessToken = getUserAccessToken(config);

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => {
    return response;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

export default axiosInstance;
