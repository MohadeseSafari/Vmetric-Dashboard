import axios from "axios";
import config from "@/providers/config";

const DEFAULT_TIMEOUT = 15000;

const createHttpClient = (baseURL?: string) => {
  const client = axios.create({
    baseURL,
    timeout: DEFAULT_TIMEOUT,
  });

  client.interceptors.request.use((requestConfig) => requestConfig);

  client.interceptors.response.use(
    (response) => response,
    (error) => Promise.reject(error)
  );

  return client;
};

export const dummyjsonApi = createHttpClient(config.DUMMYJSON_BASE_URL);

export const rawgApi = createHttpClient(config.RAWG_BASE_URL);
