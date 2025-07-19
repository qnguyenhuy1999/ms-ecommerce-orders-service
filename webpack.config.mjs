import Dotenv from "dotenv-webpack";
import path from "path";
import { fileURLToPath } from "url";
import nodeExternals from "webpack-node-externals";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default {
  mode: "development", // Set to 'production' for production builds
  target: "node", // Ensures webpack bundles for Node.js
  entry: "./src/index.ts", // Main entry point of your backend service
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "server.js",
    clean: true, // Cleans the output folder before emit
  },
  resolve: {
    extensions: [".ts", ".js"], // Resolve these extensions
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@config": path.resolve(__dirname, "src/config"),
      "@constants": path.resolve(__dirname, "src/constants"),
      "@controllers": path.resolve(__dirname, "src/controllers"),
      "@db-action": path.resolve(__dirname, "src/db-action"),
      "@enums": path.resolve(__dirname, "src/enums"),
      "@middlewares": path.resolve(__dirname, "src/middlewares"),
      "@migrations": path.resolve(__dirname, "src/migrations"),
      "@models": path.resolve(__dirname, "src/models"),
      "@plugins": path.resolve(__dirname, "src/plugins"),
      "@routes": path.resolve(__dirname, "src/routes"),
      "@services": path.resolve(__dirname, "src/services"),
      "@utils": path.resolve(__dirname, "src/utils"),
      "@validations": path.resolve(__dirname, "src/validations"),
    },
  },
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: "ts-loader",
        exclude: /node_modules/,
      },
    ],
  },
  externals: [nodeExternals()], // Exclude node_modules from the bundle
  plugins: [
    new Dotenv({
      path: path.resolve(__dirname, ".env"),
    }),
  ],
  devtool: "source-map", // Useful for debugging TypeScript
  optimization: {
    minimize: false, // Optional: disable minimization for backend
  },
};
