import connectMongoDB from "./mongoDB.js";
import { connectRedis } from "./redisClient.js";

const setConfig = async () => {
  await connectMongoDB();
  await connectRedis();
};

export default setConfig;
