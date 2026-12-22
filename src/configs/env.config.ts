import * as z from "zod";
import { ValidationError } from "../lib/error.js";

const NodeEnvSchema = z.enum(["development", "test", "production"]).default("development");
const nodeEnv = NodeEnvSchema.safeParse(process.env.NODE_ENV);

// Only the database URL for the current NODE_ENV is required
const dbUrlFor = (target: z.infer<typeof NodeEnvSchema>, name: string) =>
  nodeEnv.success && nodeEnv.data === target
    ? z.string(`${name} is missing`)
    : z.string().optional();

const EnvSchema = z.object({
  NODE_ENV: NodeEnvSchema,
  PORT: z.string().default("3000"),
  LOG_LEVEL: z.string().default("http"),
  PG_DATABASE_DEV_URL: dbUrlFor("development", "PG_DATABASE_DEV_URL"),
  PG_DATABASE_TEST_URL: dbUrlFor("test", "PG_DATABASE_TEST_URL"),
  PG_DATABASE_PROD_URL: dbUrlFor("production", "PG_DATABASE_PROD_URL"),
  REDIS_PROD_URL: z.string().optional(),
  REDIS_DEV_URL: z.string().optional(),
  REDIS_TEST_URL: z.string().optional(),
  REDIS_HOST: z.string().default("127.0.0.1"),
  REDIS_PORT: z.string().default("6379"),
  REDIS_USERNAME: z.string().optional(),
  REDIS_PASSWORD: z.string().optional(),
  JWT_ACCESS_SECRET: z.string("JWT_ACCESS_SECRET is missing"),
  JWT_REFRESH_SECRET: z.string("JWT_REFRESH_SECRET is missing"),
  BREVO_API_KEY: z.string("BREVO_API_KEY is missing"),
  BREVO_EMAIL: z.string("BREVO_EMAIL is missing"),
  LOGOURL: z.string("LOGOURL is missing"),
  CEDAR_EMAIL: z.string("CEDAR_EMAIL is missing"),
  DEV_EMAIL: z.string("DEV_EMAIL is missing"),
  FRONTEND_BASEURL: z.string("FRONTEND_BASEURL is missing"),
  SMTP_USER_EMAIL: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  PAYSTACK_BASE_URL: z.string("PAYSTACK_BASE_URL is missing"),
  PAYSTACK_API_KEY: z.string("PAYSTACK_API_KEY is missing"),
  PAYSTACK_CALLBACK: z.string("PAYSTACK_CALLBACK is missing"),
  PAYSTACK_POST_DONATION_REDIRECT_URL: z.string("PAYSTACK_POST_DONATION_REDIRECT_URL is missing"),
  CLOUDINARY_NAME: z.string("CLOUDINARY_NAME is missing"),
  CLOUDINARY_KEY: z.string("CLOUDINARY_KEY is missing"),
  CLOUDINARY_SECRET: z.string("CLOUDINARY_SECRET is missing"),
});

const result = EnvSchema.safeParse(process.env);
if (!result.success) {
  const errors = result.error.issues.map((issue: any) => ({
    field: issue.path,
    message: issue.message,
  }));

  throw new ValidationError("Invalid environment configuration", errors);
}

export const env = result.data;
