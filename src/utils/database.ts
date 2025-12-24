import mongoose from "mongoose";
import { DATABASE_URL } from "./env";

async function connect() {
  try {
    await mongoose.connect(DATABASE_URL, {
      dbName: "cluster-wpu-course",
    });

    return Promise.resolve("Database Connected ✅");
  } catch (error) {
    return Promise.reject(error);
  }
}

export default connect