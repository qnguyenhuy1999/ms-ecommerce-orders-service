import * as dotenv from "dotenv";

dotenv.config();

const config = {
  port: process.env.PORT,
  env: process.env.ENVIRONMENT,
  JWT_SECRET: process.env.JWT_SECRET || "default_secret_key",
  DB_HOST: process.env.DB_HOST,
  DB_PORT: process.env.DB_PORT,
  DB_USERNAME: process.env.DB_USERNAME,
  DB_PASSWORD: process.env.DB_PASSWORD,
  DB_DATABASE: process.env.DB_DATABASE,
  AXIOS_TIMEOUT: Number(process.env.AXIOS_TIMEOUT) || 5000,
};

const thirdPartyConfig = {
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || "",
  FACEBOOK_CLIENT_ID: process.env.FACEBOOK_CLIENT_ID || "",
  FACEBOOK_APP_SECRET: process.env.FACEBOOK_CLIENT_SECRET || "",

  CLOUD_STORAGE: {
    CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
    CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || "",
    CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || "",
  },

  KAFKA: {
    brokers: [process.env.KAFKA_BROKER || "localhost:9092"],
    clientId: process.env.KAFKA_CLIENT_ID || "ecommerce-orders",
  },
  ELASTIC: { node: process.env.ELASTIC_URL || "http://localhost:9200", index: process.env.ELASTIC_INDEX || "orders" },
  REDIS: { url: process.env.REDIS_URL || "redis://localhost:6379" },
  RABBIT: {
    url: process.env.RABBIT_URL || "amqp://localhost:5672",
    queue: process.env.RABBIT_QUEUE || "tasks",
    exchange: process.env.RABBIT_EXCHANGE || "tasks_exchange",
    prefetchCount: Number(process.env.RABBIT_PREFETCH_COUNT) || 10,
  },

  STRIPE: {
    secretKey: process.env.STRIPE_SECRET_KEY || "",
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
  },
};

const SERVICES_URL = {
  GATEWAY: process.env.GATEWAY_SERVICE_URL || "http://localhost:4000",
  USER: process.env.USER_SERVICE_URL || "http://localhost:4001",
  PERMISSION: process.env.PERMISSION_SERVICE_URL || "http://localhost:4002",
  PRODUCT: process.env.PRODUCT_SERVICE_URL || "http://localhost:4003",
  ORDER: process.env.ORDER_SERVICE_URL || "http://localhost:4004",
  PAYMENT: process.env.PAYMENT_SERVICE_URL || "http://localhost:4005",
  INVENTORY: process.env.INVENTORY_SERVICE_URL || "http://localhost:4006",
  ADMINISTRATION: process.env.ADMINISTRATION_SERVICE_URL || "http://localhost:4007",
  NOTIFICATION: process.env.NOTIFICATION_SERVICE_URL || "http://localhost:4008",
};

const CLIENT_BASE_URL = process.env.CLIENT_URL || "http://localhost:3000";

const corsOptions = {
  origin: "*",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"], // Allow specific HTTP methods
  allowedHeaders: ["Content-Type"], // Allow specific headers
  exposedHeaders: [""], // Expose a custom header
  credentials: true,
};

export { CLIENT_BASE_URL, config, corsOptions, SERVICES_URL, thirdPartyConfig };
