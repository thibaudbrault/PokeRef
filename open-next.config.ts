// Deployment on Cloudflare Workers with OpenNext (https://opennext.js.org/cloudflare)
import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import r2IncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache';
import memoryQueue from '@opennextjs/cloudflare/overrides/queue/memory-queue';

export default defineCloudflareConfig({
  // The pages rendered on demand (getStaticProps with fallback) are kept in
  // an R2 bucket, and regenerated in the background once their `revalidate`
  // time is over (the memory queue calls the worker itself)
  incrementalCache: r2IncrementalCache,
  queue: memoryQueue,
});
