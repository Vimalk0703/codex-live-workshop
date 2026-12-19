export default (phase) => {
  const sharedPreview = phase === "phase-development-server"
    && process.env.NEXT_PUBLIC_WORKSHOP_DATABASE === "true";

  return {
    distDir: sharedPreview ? ".next/shared" : ".next",
    devIndicators: false,
    agentRules: false,
    experimental: {agentUpgrade: false},
  };
};
