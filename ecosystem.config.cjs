module.exports = {
  apps: [
    {
      name: "book",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 4500 -H 127.0.0.1",
      cwd: __dirname,
      env: { NODE_ENV: "production" },
      max_memory_restart: "400M",
      out_file: "logs/out.log",
      error_file: "logs/error.log",
      time: true,
    },
  ],
};
