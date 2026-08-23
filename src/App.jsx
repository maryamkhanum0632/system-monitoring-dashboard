import { useEffect, useState } from "react";
import "./App.css";

function getStatus(value) {
  if (value >= 90) return "critical";
  if (value >= 70) return "warning";
  return "healthy";
}

function getStatusText(value) {
  if (value >= 90) return "Critical";
  if (value >= 70) return "Warning";
  return "Healthy";
}

function formatUptime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return `${hours}h ${minutes}m`;
}

function HistoryChart({ title, data, type }) {
  const width = 700;
  const height = 220;
  const padding = 30;

  const points = data.map((item, index) => {
    const x =
      data.length === 1
        ? width / 2
        : padding +
          (index / (data.length - 1)) *
            (width - padding * 2);

    const y =
      height -
      padding -
      (item.value / 100) *
        (height - padding * 2);

    return `${x},${y}`;
  });

  const latestValue =
    data.length > 0
      ? data[data.length - 1].value
      : 0;

  return (
    <div className="chart-card">
      <div className="chart-header">
        <div>
          <h3>{title}</h3>
          <p>Last {data.length} readings</p>
        </div>

        <strong>{latestValue}%</strong>
      </div>

      <svg
        className={`history-chart ${type}`}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
      >
        <line
          x1={padding}
          y1={height - padding}
          x2={width - padding}
          y2={height - padding}
          className="grid-line"
        />

        <line
          x1={padding}
          y1={height / 2}
          x2={width - padding}
          y2={height / 2}
          className="grid-line"
        />

        <line
          x1={padding}
          y1={padding}
          x2={width - padding}
          y2={padding}
          className="grid-line"
        />

        {points.length > 1 && (
          <polyline
            points={points.join(" ")}
            className="chart-line"
            fill="none"
          />
        )}

        {data.map((item, index) => {
          const x =
            data.length === 1
              ? width / 2
              : padding +
                (index / (data.length - 1)) *
                  (width - padding * 2);

          const y =
            height -
            padding -
            (item.value / 100) *
              (height - padding * 2);

          return (
            <circle
              key={index}
              cx={x}
              cy={y}
              r="3"
              className="chart-point"
            />
          );
        })}
      </svg>

      <div className="chart-scale">
        <span>0%</span>
        <span>50%</span>
        <span>100%</span>
      </div>
    </div>
  );
}

function App() {
  const [metrics, setMetrics] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");

  const fetchMetrics = async () => {
    try {
      // Same-origin API.
      // This works locally and inside Docker.
      const response = await fetch("/api/metrics");

      if (!response.ok) {
        throw new Error("Failed to fetch metrics");
      }

      const data = await response.json();

      setMetrics(data);
      setError("");

      setHistory((previousHistory) => {
        const newReading = {
          time: new Date().toLocaleTimeString(),
          cpu: data.cpu,
          memory: data.memory,
          disk: data.disk,
        };

        return [...previousHistory, newReading].slice(-20);
      });
    } catch (error) {
      setError("Metrics server is unavailable");
    }
  };

  useEffect(() => {
    fetchMetrics();

    const interval = setInterval(fetchMetrics, 3000);

    return () => clearInterval(interval);
  }, []);

  if (error && !metrics) {
    return (
      <div className="loading">
        <h2>System Monitor</h2>
        <p>{error}</p>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="loading">
        <h2>System Monitor</h2>
        <p>Loading system metrics...</p>
      </div>
    );
  }

  const cpuStatus = getStatus(metrics.cpu);
  const memoryStatus = getStatus(metrics.memory);
  const diskStatus = getStatus(metrics.disk);

  const statuses = [
    cpuStatus,
    memoryStatus,
    diskStatus,
  ];

  let overallStatus = "healthy";

  if (statuses.includes("critical")) {
    overallStatus = "critical";
  } else if (statuses.includes("warning")) {
    overallStatus = "warning";
  }

  const resources = [
    {
      name: "CPU",
      value: metrics.cpu,
      status: cpuStatus,
    },
    {
      name: "Memory",
      value: metrics.memory,
      status: memoryStatus,
    },
    {
      name: "Disk",
      value: metrics.disk,
      status: diskStatus,
    },
  ];

  const highestResource = resources.reduce(
    (highest, current) =>
      current.value > highest.value
        ? current
        : highest
  );

  const alerts = [];

  if (cpuStatus === "critical") {
    alerts.push({
      type: "critical",
      message: `CPU usage is critical: ${metrics.cpu}%`,
    });
  } else if (cpuStatus === "warning") {
    alerts.push({
      type: "warning",
      message: `CPU usage is high: ${metrics.cpu}%`,
    });
  }

  if (memoryStatus === "critical") {
    alerts.push({
      type: "critical",
      message: `Memory usage is critical: ${metrics.memory}%`,
    });
  } else if (memoryStatus === "warning") {
    alerts.push({
      type: "warning",
      message: `Memory usage is high: ${metrics.memory}%`,
    });
  }

  if (diskStatus === "critical") {
    alerts.push({
      type: "critical",
      message: `Disk usage is critical: ${metrics.disk}%`,
    });
  } else if (diskStatus === "warning") {
    alerts.push({
      type: "warning",
      message: `Disk usage is high: ${metrics.disk}%`,
    });
  }

  const cpuHistory = history.map((item) => ({
    time: item.time,
    value: item.cpu,
  }));

  const memoryHistory = history.map((item) => ({
    time: item.time,
    value: item.memory,
  }));

  const diskHistory = history.map((item) => ({
    time: item.time,
    value: item.disk,
  }));

  return (
    <div className="dashboard">

      <header className="header">
        <div>
          <h1>System Monitor</h1>
          <p>
            Real-time Linux system health dashboard
          </p>
        </div>

        <div className={`status ${overallStatus}`}>
          <span className="status-dot"></span>

          {overallStatus === "healthy" &&
            "SYSTEM HEALTHY"}

          {overallStatus === "warning" &&
            "SYSTEM WARNING"}

          {overallStatus === "critical" &&
            "SYSTEM CRITICAL"}
        </div>
      </header>

      <main>

        <section className="stats-grid">

          <div
            className={`card metric-card ${cpuStatus}`}
          >
            <h3>CPU Usage</h3>

            <div className="value">
              {metrics.cpu}%
            </div>

            <div className="progress">
              <div
                className="progress-fill cpu"
                style={{
                  width: `${metrics.cpu}%`,
                }}
              />
            </div>

            <p className="metric-status">
              {getStatusText(metrics.cpu)}
            </p>
          </div>

          <div
            className={`card metric-card ${memoryStatus}`}
          >
            <h3>Memory Usage</h3>

            <div className="value">
              {metrics.memory}%
            </div>

            <div className="progress">
              <div
                className="progress-fill memory"
                style={{
                  width: `${metrics.memory}%`,
                }}
              />
            </div>

            <p className="metric-status">
              {getStatusText(metrics.memory)}
            </p>
          </div>

          <div
            className={`card metric-card ${diskStatus}`}
          >
            <h3>Disk Usage</h3>

            <div className="value">
              {metrics.disk}%
            </div>

            <div className="progress">
              <div
                className="progress-fill disk"
                style={{
                  width: `${metrics.disk}%`,
                }}
              />
            </div>

            <p className="metric-status">
              {getStatusText(metrics.disk)}
            </p>
          </div>

        </section>

        <section className="card summary-section">

          <div className="section-title">
            <div>
              <h2>Resource Usage Summary</h2>
              <p>
                Current system resource overview
              </p>
            </div>
          </div>

          <div className="summary-grid">

            {resources.map((resource) => (
              <div
                key={resource.name}
                className={`summary-item ${resource.status}`}
              >
                <div className="summary-top">
                  <span>{resource.name}</span>

                  <strong>
                    {resource.value}%
                  </strong>
                </div>

                <div className="summary-progress">
                  <div
                    className={`summary-fill ${resource.status}`}
                    style={{
                      width: `${resource.value}%`,
                    }}
                  />
                </div>

                <span className="summary-status">
                  {getStatusText(resource.value)}
                </span>
              </div>
            ))}

          </div>

          <div className="summary-bottom">

            <div>
              <span>Overall System Status</span>

              <strong
                className={`summary-overall ${overallStatus}`}
              >
                {overallStatus.toUpperCase()}
              </strong>
            </div>

            <div>
              <span>Highest Usage</span>

              <strong>
                {highestResource.name} —{" "}
                {highestResource.value}%
              </strong>
            </div>

            <div>
              <span>Samples Collected</span>

              <strong>
                {history.length}
              </strong>
            </div>

          </div>

        </section>

        <section className="alerts-section">

          <div className="section-title">
            <div>
              <h2>Threshold Alerts</h2>
              <p>
                Automatic alerts based on resource usage
              </p>
            </div>
          </div>

          {alerts.length === 0 ? (
            <div className="alert-box alert-healthy">
              <span>✓</span>

              <div>
                <strong>No Active Alerts</strong>
                <p>
                  All monitored resources are within
                  safe limits.
                </p>
              </div>
            </div>
          ) : (
            <div className="alerts-list">

              {alerts.map((alert, index) => (
                <div
                  key={index}
                  className={`alert-box alert-${alert.type}`}
                >
                  <span className="alert-icon">
                    {alert.type === "critical"
                      ? "🔴"
                      : "⚠️"}
                  </span>

                  <div>
                    <strong>
                      {alert.type === "critical"
                        ? "Critical Alert"
                        : "Warning"}
                    </strong>

                    <p>{alert.message}</p>
                  </div>
                </div>
              ))}

            </div>
          )}

        </section>

        <section className="charts-section">

          <div className="section-title">
            <div>
              <h2>Live Resource History</h2>
              <p>
                Resources are updated every 3 seconds
              </p>
            </div>

            <span className="live-indicator">
              ● LIVE
            </span>
          </div>

          <div className="charts-grid">

            <HistoryChart
              title="CPU History"
              data={cpuHistory}
              type="cpu-chart"
            />

            <HistoryChart
              title="Memory History"
              data={memoryHistory}
              type="memory-chart"
            />

            <HistoryChart
              title="Disk History"
              data={diskHistory}
              type="disk-chart"
            />

          </div>

        </section>

        <section className="card system-info">

          <h2>System Information</h2>

          <div className="info-grid">

            <div>
              <span>Hostname</span>
              <strong>
                {metrics.system.hostname}
              </strong>
            </div>

            <div>
              <span>Operating System</span>
              <strong>
                {metrics.system.distro}
              </strong>
            </div>

            <div>
              <span>OS Version</span>
              <strong>
                {metrics.system.release}
              </strong>
            </div>

            <div>
              <span>CPU Model</span>
              <strong>
                {metrics.system.cpuModel}
              </strong>
            </div>

            <div>
              <span>Total Memory</span>
              <strong>
                {metrics.system.totalMemoryGB} GB
              </strong>
            </div>

            <div>
              <span>Manufacturer</span>
              <strong>
                {metrics.system.manufacturer}
              </strong>
            </div>

            <div>
              <span>Device Model</span>
              <strong>
                {metrics.system.model}
              </strong>
            </div>

            <div>
              <span>Running Processes</span>
              <strong>
                {metrics.system.processes}
              </strong>
            </div>

            <div>
              <span>System Uptime</span>
              <strong>
                {formatUptime(metrics.uptime)}
              </strong>
            </div>

          </div>

        </section>

      </main>
    </div>
  );
}

export default App;
