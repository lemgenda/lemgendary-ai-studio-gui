import React from "react";
import { HelpTooltip } from "../HelpTooltip";
import { servicePort } from "../../api/config";

export interface CompilerToolbarProps {
  activeSectionTab: "catalog" | "modernize" | "reduction";
  onTabChange: (tab: "catalog" | "modernize" | "reduction") => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: string;
  onStatusFilterChange: (s: string) => void;
  formatFilter: string;
  onFormatFilterChange: (f: string) => void;
  taskFilter: string;
  onTaskFilterChange: (t: string) => void;
  uniqueFormats: string[];
  uniqueTasks: string[];
  onResetFilters: () => void;
  datasetCompilerOnline: boolean;
  isRefreshing: boolean;
  onRefreshCatalog: () => void;
  isUpdatingAllMetadata: boolean;
  onUpdateAllMetadata: () => void;
  isRegeneratingIndex: boolean;
  onRegenerateIndex: () => void;
  isValidatingSchema: boolean;
  onValidateSchema: () => void;
  onNewDataset?: () => void;
  onOpenPresets?: () => void;
  totalDatasetsCount: number;
  filteredDatasetsCount: number;
}

export const CompilerToolbar: React.FC<CompilerToolbarProps> = ({
  activeSectionTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  formatFilter,
  onFormatFilterChange,
  taskFilter,
  onTaskFilterChange,
  uniqueFormats,
  uniqueTasks,
  onResetFilters,
  datasetCompilerOnline,
  isRefreshing,
  onRefreshCatalog,
  isUpdatingAllMetadata,
  onUpdateAllMetadata,
  isRegeneratingIndex,
  onRegenerateIndex,
  isValidatingSchema,
  onValidateSchema,
  onNewDataset,
  onOpenPresets,
  totalDatasetsCount,
  filteredDatasetsCount,
}) => {
  const hasActiveFilters =
    searchQuery !== "" ||
    statusFilter !== "ALL" ||
    formatFilter !== "ALL" ||
    taskFilter !== "ALL";

  return (
    <div className="toolbar-wrapper">
      {/* Top Header & Section Tab Switcher */}
      <div className="toolbar-header">
        <div className="row-gap-lg row-wrap">
          <h3 className="card-heading-bold">
            Dataset Compiler &amp; Manifold Hub ({filteredDatasetsCount} / {totalDatasetsCount})
          </h3>
          <HelpTooltip content="Authoritative compilation hub. Converts loose imagery into high-throughput WebDataset (.data), Parquet, and MDS streaming containers." />

          {/* Section Tabs */}
          <div className="segmented-control segmented-control-compact" role="group" aria-label="Section views">
            <button
              id="compiler-subtabs-tab-catalog"
              type="button"
              aria-pressed={activeSectionTab === "catalog"}
              className={`segmented-btn segmented-btn-compact ${activeSectionTab === "catalog" ? "active" : ""}`}
              onClick={() => onTabChange("catalog")}
            >
              Manifolds Catalog
            </button>
            <button
              id="compiler-subtabs-tab-queue"
              type="button"
              aria-pressed={activeSectionTab === "modernize"}
              className={`segmented-btn segmented-btn-compact ${activeSectionTab === "modernize" ? "active" : ""}`}
              onClick={() => onTabChange("modernize")}
            >
              Modernization Queue
            </button>
            <button
              id="compiler-subtabs-tab-reduce"
              type="button"
              aria-pressed={activeSectionTab === "reduction"}
              className={`segmented-btn segmented-btn-compact ${activeSectionTab === "reduction" ? "active" : ""}`}
              onClick={() => onTabChange("reduction")}
            >
              Scale Reduction
            </button>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="row-gap-md row-wrap">
          {onNewDataset && (
            <button
              id="comp-btn-new-dataset"
              type="button"
              className="btn btn-primary btn-toolbar"
              onClick={onNewDataset}
              disabled={!datasetCompilerOnline}
              title="Open Registry & Config Studio to create a new dataset entry in unified_data.yaml"
            >
              <span>+ New Dataset</span>
            </button>
          )}
          {onOpenPresets && (
            <button
              id="comp-btn-presets"
              type="button"
              className="btn btn-secondary btn-toolbar"
              onClick={onOpenPresets}
              disabled={!datasetCompilerOnline}
              title="Open Registry & Config Studio to edit dataset presets.yaml"
            >
              <span>Presets</span>
            </button>
          )}
          <button
            id="comp-btn-update-all-kaggle"
            type="button"
            className="btn btn-secondary btn-toolbar"
            onClick={onUpdateAllMetadata}
            disabled={isUpdatingAllMetadata || !datasetCompilerOnline}
            title="Batch push dataset-metadata.json descriptors to Kaggle Cloud for all registered manifolds"
          >
            <span>{isUpdatingAllMetadata ? "Updating Metadata..." : "Update All Kaggle Metadata"}</span>
          </button>

          <button
            id="comp-btn-regen-manifolds"
            type="button"
            className="btn btn-secondary btn-toolbar"
            onClick={onRegenerateIndex}
            disabled={isRegeneratingIndex || !datasetCompilerOnline}
            title="Re-scans all disk manifolds in LemGendaryDatasets and regenerates unified_data.yaml index"
          >
            <span>{isRegeneratingIndex ? "Regenerating..." : "Regen Index"}</span>
          </button>

          <button
            id="compiler-btn-validate-schema"
            type="button"
            className="btn btn-secondary btn-toolbar"
            onClick={onValidateSchema}
            disabled={isValidatingSchema || !datasetCompilerOnline}
            title="Validates unified_data.yaml against the Dataset Compiler config schema (read-only)"
          >
            <span>{isValidatingSchema ? "Validating..." : "Validate Schema"}</span>
          </button>

          <button
            id="comp-btn-refresh-catalog"
            type="button"
            className="btn-icon-action"
            onClick={onRefreshCatalog}
            disabled={isRefreshing}
            aria-label={isRefreshing ? "Refreshing catalog..." : "Refresh Catalog"}
            title="Refresh Catalog"
          >
            {/* Refresh/Reload SVG icon */}
            <svg
              className={isRefreshing ? "icon-spin" : undefined}
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.19" />
            </svg>
          </button>
          <HelpTooltip content={`Poll port ${servicePort("dataset-compiler")} sidecar to detect local disk changes and Kaggle Cloud sync status.`} />
        </div>
      </div>

      {/* Filter Controls Bar (Visible on Catalog Tab) */}
      {activeSectionTab === "catalog" && (
        <div className="filter-bar">
          {/* Live Search Input */}
          <div className="filter-search-box">
            <input
              type="text"
              aria-label="Filter manifolds by name, format or task"
              placeholder="Filter by manifold name, format, task..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="editor-input form-control-wide-md"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear manifold filter"
                className="btn-clear-search"
              >
                X
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div className="row-gap-sm">
            <span className="filter-label">
              Status:
            </span>
            <select
              aria-label="Status filter"
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="editor-select filter-select"
            >
              <option value="ALL">All Statuses</option>
              <option value="COMPILED">Compiled</option>
              <option value="UNCOMPILED">Uncompiled</option>
            </select>
          </div>

          {/* Format Filter */}
          <div className="row-gap-sm">
            <span className="filter-label">
              Format:
            </span>
            <select
              aria-label="Format filter"
              value={formatFilter}
              onChange={(e) => onFormatFilterChange(e.target.value)}
              className="editor-select filter-select"
            >
              <option value="ALL">All Formats</option>
              {uniqueFormats.map((f) => (
                <option key={f} value={f}>
                  {f.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          {/* Task Filter */}
          <div className="row-gap-sm">
            <span className="filter-label">
              Task:
            </span>
            <select
              aria-label="Task filter"
              value={taskFilter}
              onChange={(e) => onTaskFilterChange(e.target.value)}
              className="editor-select filter-select"
            >
              <option value="ALL">All Tasks</option>
              {uniqueTasks.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-secondary btn-xs"
              onClick={onResetFilters}
            >
              Reset Filters
            </button>
          )}
        </div>
      )}
    </div>
  );
};
