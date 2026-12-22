import { Queue } from "bullmq";
import { env } from "../configs/env.config.js";

const redis_username = env.REDIS_USERNAME as string;
const redis_password = env.REDIS_PASSWORD as string;
const redis_host = env.REDIS_HOST as string;
const redis_port = Number(env.REDIS_PORT);

export const deleteAssetQueue = new Queue("asset-removal", {
  connection: {
    username: redis_username,
    password: redis_password,
    host: redis_host,
    port: redis_port,
  },
  // The defaultJobOptions apply to every job added to this queue.
  // To add options to specific jobs, add them as the third argument to the queue.add() function
  // Where the first argument is the name: string, second is data: object, and third options: object
  defaultJobOptions: {
    attempts: 3, // attempt 3 retries on failure
    backoff: {
      type: "exponential",
      delay: 3000, // 3 secs in-between retries
    },
    removeOnComplete: { count: 200 }, // keep up to 200 jobs then cleanup older jobs automatically
    removeOnFail: { count: 500 }, // keep up to 500 jobs then cleanup older jobs automatically
  },
});

export const addAssetToDeletionQueue = async (
  publicId: string,
  resourceType: string,
  ownerId?: string,
  correlationId?: string,
) => {
  const job = await deleteAssetQueue.add("delete-asset", {
    publicId,
    resourceType,
    ownerId,
    correlationId,
  });
  return job.id;
};
