import { useEffect, useState } from "react";
import "./App.css";

function getStatus(value) {
  if (value >= 90) {
    return "critical";
  }

  if (value >= 70) {
    return "warning";
  }

  return "healthy";
}

function getStatusText(value) {
  if (value >= 90) {
    return "Critical";
  }

  if (value >= 70) {
    return "Warning";
  }

  return "Healthy";
}

function formatUptime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return `${hours}h ${minutes}m`;
}

function App() {
  const [metrics, setMetrics] = useState(null);
  const [error, setError] = useState("");

  const fetchMetrics = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/metrics");

      if (!response.ok) {
        throw new Error("Failed to fetch metrics");
      }

      const data = await response.json();

      setMetrics(data);
      setError("");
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

  const statuses = [cpuStatus, memoryStatus, diskStatus];

  let overallStatus = "healthy";

  if (statuses.includes("critical")) {
    overallStatus = "critical";
  } else if (statuses.includes("warning")) {
    overallStatus = "warning";
  }

  return (
    <div className="dashboard">
      <header className="header">
        <div>
          <h1>System Monitor</h1>
          <p>Real-time Linux system health dashboard</p>
        </div>

        <div className={`status ${overallStatus}`}>
          <span className="status-dot"></span>

          {overallStatus === "healthy" && "SYSTEM HEALTHY"}
          {overallStatus === "warning" && "SYSTEM WARNING"}
          {overallStatus === "critical" && "SYSTEM CRITICAL"}
        </div>
      </header>

      <main>
        <section className="stats-grid">
          <div className={`card metric-card ${cpuStatus}`}>
            <h3>CPU Usage</h3>

            <div className="value">
              {metrics.cpu}%
            </div>

            <div className="progress">
              <div
                className="progress-fill cpu"
                style={{ width: `${metrics.cpu}%` }}
              ></div>
            </div>

            <p className="metric-status">
              {getStatusText(metrics.cpu)}
            </p>
          </div>

          <div className={`card metric-card ${memoryStatus}`}>
            <h3>Memory Usage</h3>

            <div className="value">
              {metrics.memory}%
            </div>

            <div className="progress">
              <div
                className="progress-fill memory"
                style={{ width: `${metrics.memory}%` }}
              ></div>
            </div>

            <p className="metric-status">
              {getStatusText(metrics.memory)}
            </p>
          </div>

          <div className={`card metric-card ${diskStatus}`}>
            <h3>Disk Usage</h3>

            <div className="value">
              {metrics.disk}%
            </div>

            <div className="progress">
              <div
                className="progress-fill disk"
                style={{ width: `${metrics.disk}%` }}
              ></div>
            </div>

            <p className="metric-status">
              {getStatusText(metrics.disk)}
            </p>
          </div>
        </section>

        <section className="card system-info">
          <h2>System Information</h2>

          <div className="info-grid">
            <div>
              <span>Operating System</span>
              <strong>Ubuntu Linux</strong>
            </div>

            <div>
              <span>Uptime</span>
              <strong>{formatUptime(metrics.uptime)}</strong>
            </div>

            <div>
              <span>CPU Status</span>
              <strong>{getStatusText(metrics.cpu)}</strong>
            </div>

            <div>
              <span>Disk Status</span>
              <strong>{getStatusText(metrics.disk)}</strong>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
