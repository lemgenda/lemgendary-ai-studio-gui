import React from "react";
import { HelpTooltip } from "./HelpTooltip";
import { ProjectHealth, getProjectDisplayName } from "../api/types";
import { servicePort } from "../api/config";

interface ProjectCardProps {
  project: ProjectHealth;
  onInstall: (projectName: string) => void;
  isProcessing: boolean;
  isOffline?: boolean;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onInstall,
  isProcessing,
  isOffline = false,
}) => {
  const headingId = `proj-title-${project.name.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
  const displayName = getProjectDisplayName(project.name);
  const isGui = project.name.includes("gui");
  const isDocs = project.name.includes("docs");

  return (
    <article className="card" aria-labelledby={headingId}>
      <div className="card-title">
        <div className="row-gap-sm">
          <h3 id={headingId} className="project-card-title">{displayName}</h3>
          <HelpTooltip content={isDocs ? "Static Markdown and HTML/CSS documentation hub with canonical capability registries and manifest indexes." : "Independent workspace project governed via SSOT requirements manifest."} />
        </div>
        <div className="row-gap-sm">
          <span
            className={`badge ${isOffline ? "badge-warning" : project.is_healthy ? "badge-success" : "badge-warning"}`}
            aria-label={`Project status: ${isOffline ? "Unknown" : project.is_healthy ? "Healthy" : "Attention required"}`}
          >
            {isOffline ? "UNKNOWN" : project.is_healthy ? "HEALTHY" : "ATTENTION"}
          </span>
          <HelpTooltip content={isOffline ? `Status unavailable — Environment Manager (Port ${servicePort("env-manager")}) is offline.` : isDocs ? "Documentation hub files, manifests, and indexes are present and healthy." : project.is_healthy ? "All required packages installed without missing dependencies." : "One or more required packages are missing or mismatched."} />
        </div>
      </div>

      {isDocs ? (
        <>
          <div className="metric-row">
            <span className="metric-label">Project Type</span>
            <span className="metric-value">Markdown / HTML / CSS</span>
          </div>

          <div className="metric-row">
            <span className="metric-label">Runtime Environment</span>
            <span className="metric-value">Static Assets</span>
          </div>

          <div className="metric-row">
            <span className="metric-label">Indexes &amp; Registries</span>
            <span className="metric-value">
              {isOffline ? "--" : project.venv_exists ? "Present" : "Missing"}
            </span>
          </div>

          <div className="metric-row">
            <span className="metric-label">Packages</span>
            <span className="metric-value">None Required</span>
          </div>
        </>
      ) : (
        <>
          <div className="metric-row">
            <span className="metric-label">{isGui ? "Package Manager" : "Virtual Environment"}</span>
            <span className="metric-value">
              {isGui
                ? (project.venv_exists ? "Operational (node_modules)" : "Missing")
                : (project.venv_exists ? "Operational (.venv)" : "Missing")}
            </span>
          </div>

          <div className="metric-row">
            <span className="metric-label">{isGui ? "Runtime Environment" : "Python Environment"}</span>
            <span className="metric-value">{project.python_version || (isGui ? "Node.js (npm)" : "N/A")}</span>
          </div>

          <div className="metric-row">
            <span className="metric-label">Installed / Direct Deps</span>
            <span className="metric-value">
              {isOffline ? "-- / --" : `${project.total_installed} / ${project.total_required}`}
            </span>
          </div>

          <div className="metric-row">
            <span className="metric-label">Missing Packages</span>
            <span className={`metric-value ${!isOffline && project.missing_packages.length > 0 ? "metric-value-danger" : ""}`}>
              {isOffline ? "--" : project.missing_packages.length}
            </span>
          </div>
        </>
      )}

      {!isDocs && project.missing_packages.length > 0 && (
        <div className="project-missing-list">
          Missing: {project.missing_packages.slice(0, 4).join(", ")}
          {project.missing_packages.length > 4 ? ` +${project.missing_packages.length - 4} more` : ""}
        </div>
      )}

      <div className="project-card-footer">
        <button
          type="button"
          className="btn btn-secondary btn-full"
          onClick={() => onInstall(project.name)}
          disabled={isProcessing || isOffline}
          aria-label={isOffline ? `${isDocs ? "Validation" : "Reconcile"} unavailable for ${project.name} — Environment Manager offline` : `${isDocs ? "Validate documentation" : "Reconcile environment"} for project ${project.name}`}
          aria-disabled={isOffline}
          aria-busy={isProcessing}
        >
          {isProcessing ? "Processing..." : isOffline ? `${isDocs ? "Validate Documentation" : "Reconcile Environment"} (Sidecar Required)` : isDocs ? "Validate Documentation" : "Reconcile Environment"}
        </button>
        <HelpTooltip content={isOffline ? `Requires Environment Manager (Port ${servicePort("env-manager")}) to be running.` : isDocs ? `Validates Markdown, HTML/CSS, and manifest indexes for ${project.name}. No pip or npm environment required.` : `Reconciles virtual environment for ${project.name}. Synchronizes pip wheels to match the SSOT manifest.`} />
      </div>
    </article>
  );
};

export default ProjectCard;
