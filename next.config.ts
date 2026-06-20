import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  reactStrictMode: true,
};

const payloadWrappedConfig = withPayload(nextConfig);

export default payloadWrappedConfig;
