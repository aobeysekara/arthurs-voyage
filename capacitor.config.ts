import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.example.arthursvoyage",
  appName: "Arthur's Voyage",
  webDir: "dist",
  ios: {
    contentInset: "always",
  },
};

export default config;
