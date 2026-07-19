import pino from "pino";
import { NODE_ENV } from "../config/env.js";

const logger = pino({
  level: "info",
  transport: NODE_ENV === "development" ? { target: "pino-pretty" } : undefined,
});

export const logStream = {
    write: (message: string) => {
      // .trim() removes the extra newline character Morgan automatically appends
      logger.info(message.trim());
    },
};

export default logger;
