const express = require("express");
const cors = require("cors");
const path = require("path");
const si = require("systeminformation");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

/*
========================================
API: SYSTEM METRICS
========================================
*/

app.get("/api/metrics", async (req, res) => {
  try {
    const cpu = await si.currentLoad();
    const memory = await si.mem();
    const disk = await si.fsSize();

    const osInfo = await si.osInfo();
    const cpuInfo = await si.cpu();
    const systemInfo = await si.system();
    const processes = await si.processes();

    const rootDisk =
      disk.find((item) => item.mount === "/") || disk[0];

    const uptime = si.time().uptime;

    res.json({
      cpu: Math.round(cpu.currentLoad),

      memory: Math.round(
        (memory.used / memory.total) * 100
      ),

      disk: rootDisk
        ? Math.round(rootDisk.use)
        : 0,

      uptime: uptime,

      system: {
        hostname: osInfo.hostname,
        platform: osInfo.platform,
        distro: osInfo.distro,
        release: osInfo.release,

        cpuModel: cpuInfo.brand,

        totalMemoryGB: Number(
          (
            memory.total /
            1024 /
            1024 /
            1024
          ).toFixed(2)
        ),

        manufacturer: systemInfo.manufacturer,
        model: systemInfo.model,

        processes: processes.all,
      },
    });
  } catch (error) {
    console.error(
      "Metrics error:",
      error
    );

    res.status(500).json({
      error: "Unable to collect system metrics",
    });
  }
});


/*
========================================
REACT PRODUCTION BUILD
========================================
*/

const distPath = path.join(
  __dirname,
  "../dist"
);

app.use(
  express.static(distPath)
);


/*
========================================
ROOT ROUTE
========================================
*/

app.get("/", (req, res) => {
  res.sendFile(
    path.join(
      distPath,
      "index.html"
    )
  );
});


/*
========================================
START SERVER
========================================
*/

app.listen(
  PORT,
  "0.0.0.0",
  () => {
    console.log(
      `System Monitor running on http://localhost:${PORT}`
    );
  }
);
