import axios from "axios";
import config from "@/providers/config";

const REQUEST_TIMEOUT_MS = 15_000;
const CLIENT_API_BASE_URL = config.CLIENT_API_BASE_URL;
const CLIENT_WITH_CREDENTIALS = config.CLIENT_API_WITH_CREDENTIALS;

export const clientHttp = axios.create({
  baseURL: CLIENT_API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  withCredentials: CLIENT_WITH_CREDENTIALS
});

clientHttp.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(error)
);
