import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No incremental cache: every page is static and nothing is revalidated at runtime.
export default defineCloudflareConfig({});
