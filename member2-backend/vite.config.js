import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const backendDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(backendDirectory, "..");

export default defineConfig({
  root: repositoryRoot,
  envDir: repositoryRoot,
  server: {
    fs: {
      allow: [repositoryRoot]
    }
  },
  build: {
    outDir: path.join(repositoryRoot, "dist"),
    emptyOutDir: true,
    rollupOptions: {
      input: [
        path.join(repositoryRoot, "index.html"),
        path.join(repositoryRoot, "member1-fronted/index.html"),
        path.join(repositoryRoot, "member1-fronted/farmer-login.html"),
        path.join(repositoryRoot, "member1-fronted/farmer-register.html"),
        path.join(repositoryRoot, "member1-fronted/farmer.html"),
        path.join(repositoryRoot, "member1-fronted/farmer-profile.html"),
        path.join(repositoryRoot, "member1-fronted/buyer-login.html"),
        path.join(repositoryRoot, "member1-fronted/buyer-register.html"),
        path.join(repositoryRoot, "member1-fronted/buyer.html"),
        path.join(repositoryRoot, "member3-ai/chatbot/chatbot.html"),
        path.join(repositoryRoot, "member4-module/transactions.html"),
        path.join(repositoryRoot, "member4-module/index (1).html"),
        path.join(repositoryRoot, "member2-backend/index.html")
      ]
    }
  }
});
