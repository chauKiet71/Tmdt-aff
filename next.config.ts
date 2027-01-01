import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // The standalone server needs the catalogue and the uploaded photos next to it, and all of sharp's own
  // libraries, some of which Next.js does not find by itself.
  outputFileTracingIncludes: { "/*": ["./data/**/*", "./node_modules/@img/**/*"] },
};

export default nextConfig;
