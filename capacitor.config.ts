import type { CapacitorConfig } from "@capacitor/cli";
import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";

const local = "ios/Signing.local.xcconfig";
const signing = existsSync(local) ? parseEnv(readFileSync(local, "utf8")) : {};

const config: CapacitorConfig = {
  appId: signing.PRODUCT_BUNDLE_IDENTIFIER ?? "com.example.arthursvoyage",
  appName: "Arthur's Voyage",
  webDir: "dist",
  ios: {
    contentInset: "never",
  },
};

export default config;
