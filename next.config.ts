import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep every route statically exportable so Capacitor can bundle the same UI later.
  output: "export",
  poweredByHeader: false,
  devIndicators: false,
};

export default nextConfig;
