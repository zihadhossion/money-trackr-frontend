import { createRequestHandler } from "@react-router/node";
import * as serverBuild from "../build/server/index.js";

export default createRequestHandler({
  build: serverBuild,
  mode: process.env.NODE_ENV,
});
