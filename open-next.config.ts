import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Ohne R2-Bucket: Cache im Worker-Speicher. Für längere Live-Demos
// später R2 Incremental Cache ergänzen (siehe docs/hosting.md).
export default defineCloudflareConfig();
