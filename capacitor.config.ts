import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.example.arthursvoyage",
  appName: "Arthur's Voyage",
  webDir: "dist",
  ios: {
    contentInset: "never",
  },
};

export default config;
