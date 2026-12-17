/**
 * LemGendary AI Studio - dashboard grid of the managed workspace projects,
 * with a refresh of their environment health from `GET /api/projects`
 * (lighter than the full health audit behind the header refresh).
 */

import React, { useState } from "react";
import { HelpTooltip } from "./HelpTooltip";
import { ProjectCard } from "./ProjectCard";
import { ValidationBanner } from "./common/ValidationBanner";
import { fetchProjects } from "../api/client";
import { ProjectHealth } from "../api/types";
import { useStudioStore } from "../store/useStudioStore";
import { errorMessage } from "../utils/logger";

interface ManagedProjectsSectionProps {
  projects: ProjectHealth[];
  onInstall: (projectName: string) => void;
  isProcessing: boolean;
  /** True while no health report is loaded: the cards show placeholders. */
  isOffline: boolean;
  envManagerOnline: boolean;
}

export const ManagedProjectsSection: React.FC<ManagedProjectsSectionProps> = ({
  projects,
  onInstall,
  isProcessing,
  isOffline,
  envManagerOnline,
}) => {
  const setProjects = useStudioStore((s) => s.setProjects);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  const handleRefreshProjects = async () => {
    setIsRefreshing(true);
    setRefreshError(null);
    try {
      setProjects(await fetchProjects());
    } catch (err: unknown) {
      setRefreshError(`Project health refresh failed: ${errorMessage(err)}`);
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div>
      <div className="section-header-bar">
        <h3 className="card-heading">Managed Workspace Projects</h3>
        <HelpTooltip content="Independent sub-repositories in the workspace governed by the LemGendary environment manager. Each card provides status, package metrics, and individual virtual environment reconciliation." />
        <button
          type="button"
          id="dash-btn-refresh-projects"
          className="btn btn-secondary btn-toolbar-sm section-header-refresh"
          onClick={() => void handleRefreshProjects()}
          disabled={isRefreshing || isProcessing || isOffline || !envManagerOnline}
          title={isRefreshing ? "Refreshing..." : "Refresh Projects"}
          aria-label="Refresh Projects"
        >
          <svg
            className={isRefreshing ? "icon-spin" : undefined}
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <polyline points="21 3 21 9 15 9" />
          </svg>
        </button>
      </div>
      {refreshError && (
        <ValidationBanner
          type="error"
          message={refreshError}
          onDismiss={() => setRefreshError(null)}
          className="banner-space-bottom banner-text-sm"
        />
      )}
      <div className="card-grid">
        {projects.map((p) => (
          <ProjectCard key={p.name} project={p} onInstall={onInstall} isProcessing={isProcessing} isOffline={isOffline} />
        ))}
      </div>
    </div>
  );
};
