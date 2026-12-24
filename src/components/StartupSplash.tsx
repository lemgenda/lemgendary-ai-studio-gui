import React from "react";
import { MESH_SERVICES } from "../api/client";
import { MeshStatus } from "../api/types";
import brandLogo from "../branding/ai-studio-logo.webp";
import packageJson from "../../package.json";

interface StartupSplashProps {
  meshStatus: MeshStatus;
  isStarting: boolean;
  guiLoaded: boolean;
  errorMessage: string | null;
}

interface SplashServiceRow {
  id: string;
  name: string;
  subtitle: string;
  online: boolean;
  activeLabel: string;
  isActive: boolean;
}

export const StartupSplash: React.FC<StartupSplashProps> = ({
  meshStatus,
  isStarting,
  guiLoaded,
  errorMessage,
}) => {
  const allServicesReady =
    meshStatus.envManager &&
    meshStatus.datasetCompiler &&
    meshStatus.trainingSuite &&
    Boolean(meshStatus.ailemgend);

  const rows: SplashServiceRow[] = [
    {
      id: "env-manager",
      name: MESH_SERVICES["env-manager"].name,
      subtitle: `Port ${MESH_SERVICES["env-manager"].defaultPort}`,
      online: meshStatus.envManager,
      activeLabel: "STARTING...",
      isActive: isStarting,
    },
    {
      id: "dataset-compiler",
      name: MESH_SERVICES["dataset-compiler"].name,
      subtitle: `Port ${MESH_SERVICES["dataset-compiler"].defaultPort}`,
      online: meshStatus.datasetCompiler,
      activeLabel: "STARTING...",
      isActive: isStarting,
    },
    {
      id: "training-suite",
      name: MESH_SERVICES["training-suite"].name,
      subtitle: `Port ${MESH_SERVICES["training-suite"].defaultPort}`,
      online: meshStatus.trainingSuite,
      activeLabel: "STARTING...",
      isActive: isStarting,
    },
    {
      id: "ailemgend",
      name: MESH_SERVICES["ailemgend"].name,
      subtitle: `Port ${MESH_SERVICES["ailemgend"].defaultPort}`,
      online: Boolean(meshStatus.ailemgend),
      activeLabel: "STARTING...",
      isActive: isStarting,
    },
    {
      id: "gui-workspace",
      name: "Load LemGendary AI Studio",
      subtitle: "Desktop GUI",
      online: allServicesReady && guiLoaded,
      activeLabel: "LOADING...",
      isActive: allServicesReady && !guiLoaded,
    },
  ];

  const readyCount = rows.filter((r) => r.online).length;
  const totalCount = rows.length;
  const allReady = allServicesReady;
  const pct = Math.round((readyCount / totalCount) * 100);

  return (
    <div className="splash-backdrop" role="main" aria-labelledby="splash-title">
      <div className="splash-brand-corner">
        <img
          src={brandLogo}
          alt="LemGendary AI Studio"
          className="splash-brand-logo"
          width={140}
          height={36}
        />
        <div className="splash-version-block">
          <span className="splash-version-label">Version</span>
          <span className="splash-version-value">{packageJson.version}</span>
        </div>
      </div>

      <div className="splash-card">
        <div className="splash-header">
          <h1 id="splash-title" className="splash-title">
            LemGendary AI Studio
          </h1>
          <p className="splash-subtitle" role="status" aria-live="polite">
            {allReady
              ? "Preparing LemGendary AI Studio GUI for you."
              : isStarting
                ? "Starting ecosystem services and verifying health..."
                : "Checking ecosystem service status..."}
          </p>
        </div>

        <div className="splash-progress-section">
          <div className="splash-progress-meta">
            <span>Service Readiness</span>
            <span>
              {readyCount} / {totalCount} ready ({pct}%)
            </span>
          </div>
          <progress
            className="splash-progress-bar"
            value={readyCount}
            max={totalCount}
            aria-label="Ecosystem services startup progress"
          />
        </div>

        <ul className="splash-service-list" aria-label="Ecosystem services status">
          {rows.map((svc) => {
            const stateLabel = svc.online ? "ONLINE" : svc.isActive ? svc.activeLabel : "OFFLINE";
            const stateClass = svc.online
              ? "splash-badge splash-badge-online"
              : svc.isActive
                ? "splash-badge splash-badge-starting"
                : "splash-badge splash-badge-offline";
            return (
              <li key={svc.id} className="splash-service-item">
                <div className="splash-service-info">
                  <span className="splash-service-name">{svc.name}</span>
                  <span className="splash-service-port">{svc.subtitle}</span>
                </div>
                <span className={stateClass}>{stateLabel}</span>
              </li>
            );
          })}
        </ul>

        {errorMessage && (
          <div className="splash-error" role="alert">
            {errorMessage}
          </div>
        )}
      </div>
    </div>
  );
};
