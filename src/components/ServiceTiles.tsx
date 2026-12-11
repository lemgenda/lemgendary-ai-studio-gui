import React from "react";
import { ConfirmDialog } from "./common/ConfirmDialog";
import { HelpTooltip } from "./HelpTooltip";
import { MeshStatus } from "../api/types";
import { ENV_BASE, DATASETS_BASE, TRAINING_BASE, MESH_SERVICES } from "../api/client";
import { ECOSYSTEM } from "../api/ecosystem";

interface ServiceTilesProps {
  meshStatus: MeshStatus;
  onNavigate: (tab: string) => void;
  onRunAudit: () => void;
  onStartService: (serviceId: string) => Promise<void> | void;
  onStopService: (serviceId: string) => Promise<void> | void;
  startingServiceId?: string | null;
  stoppingServiceId?: string | null;
}

interface ServiceCardProps {
  id: string;
  name: string;
  port: number;
  url: string;
  description: string;
  online: boolean;
  quickActionLabel: string;
  quickActionAriaLabel: string;
  onQuickAction: () => void;
  onStartService: (id: string) => void;
  onStopService: (id: string) => void;
  isStarting?: boolean;
  isStopping?: boolean;
  helpContent: string;
}

const ServiceCard: React.FC<ServiceCardProps> = ({
  id,
  name,
  port,
  url,
  description,
  online,
  quickActionLabel,
  quickActionAriaLabel,
  onQuickAction,
  onStartService,
  onStopService,
  isStarting,
  isStopping,
  helpContent,
}) => {
  const headingId = `service-card-title-${id}`;

  return (
    <article
      className={`card ${online ? "" : "service-card-offline"}`}
      aria-labelledby={headingId}
    >
      <div className="card-title">
        <h3 id={headingId} className="service-card-title">
          {name}{" "}
          <HelpTooltip content={helpContent} />
        </h3>
        <span
          className={`badge ${online ? "badge-success" : "badge-error"}`}
          aria-label={`Service status: ${online ? "Online" : "Offline"}`}
        >
          {online ? "ONLINE" : "OFFLINE"}
        </span>
      </div>

      <div className="metric-row">
        <span className="metric-label">Port</span>
        <span className="metric-value">{port}</span>
      </div>

      <div className="metric-row">
        <span className="metric-label">URL</span>
        <span className="metric-value metric-value-mono-muted">
          {url}
        </span>
      </div>

      <p className="service-desc">
        {description}
      </p>

      <div className="service-actions">
        <button
          type="button"
          className="btn btn-secondary btn-full"
          disabled={!online}
          aria-disabled={!online}
          aria-label={online ? quickActionAriaLabel : `${quickActionAriaLabel} (sidecar offline)`}
          onClick={onQuickAction}
        >
          {quickActionLabel}
        </button>

        {!online ? (
          <button
            type="button"
            className="btn btn-primary btn-full"
            aria-label={`Start ${name} background daemon`}
            disabled={isStarting}
            onClick={() => onStartService(id)}
          >
            {isStarting ? "Starting Service..." : "Start Service"}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-danger btn-full"
            aria-label={`Stop ${name} background daemon`}
            disabled={isStopping}
            onClick={() => onStopService(id)}
          >
            {isStopping ? "Stopping Service..." : "Stop Service"}
          </button>
        )}
      </div>
    </article>
  );
};

export const ServiceTiles: React.FC<ServiceTilesProps> = ({
  meshStatus,
  onNavigate,
  onRunAudit,
  onStartService,
  onStopService,
  startingServiceId,
  stoppingServiceId,
}) => {
  /** Service whose Stop button was pressed, waiting for confirmation. */
  const [pendingStopId, setPendingStopId] = React.useState<string | null>(null);
  const services: Omit<ServiceCardProps, "onStartService" | "onStopService" | "isStarting" | "isStopping">[] = [
    {
      id: "env-manager",
      name: "LemGendary Environment Manager",
      port: MESH_SERVICES["env-manager"].defaultPort,
      url: ENV_BASE,
      description:
        `Orchestrates virtual environments, system hardware audits, toolchain validation, and the ${ECOSYSTEM.pipeline_steps.length}-step clean install pipeline across all workspace projects.`,
      online: meshStatus.envManager,
      quickActionLabel: "Run Full System Audit",
      quickActionAriaLabel: "Trigger a full system audit via the Environment Manager pipeline",
      onQuickAction: onRunAudit,
      helpContent:
        `Port ${MESH_SERVICES["env-manager"].defaultPort} sidecar. Powers hardware profiling, project health audits, version drift matrices, and the deterministic clean install pipeline.`,
    },
    {
      id: "dataset-compiler",
      name: "LemGendary Dataset Compiler Suite",
      port: MESH_SERVICES["dataset-compiler"].defaultPort,
      url: DATASETS_BASE,
      description:
        "Manages the manifold catalog, streaming WebDataset and MDS shard compilation, multi-source ingestion from Kaggle, HuggingFace, Google Drive, and GitHub.",
      online: meshStatus.datasetCompiler,
      quickActionLabel: "Open Dataset Compiler",
      quickActionAriaLabel: "Navigate to the Dataset Compiler panel",
      onQuickAction: () => onNavigate("datasets"),
      helpContent:
        `Port ${MESH_SERVICES["dataset-compiler"].defaultPort} sidecar. Provides manifold format inspection, streaming compilation, and automated WebP transcoding for all 20 production manifolds.`,
    },
    {
      id: "training-suite",
      name: "LemGendary Model Training Suite",
      port: MESH_SERVICES["training-suite"].defaultPort,
      url: TRAINING_BASE,
      description:
        "Hosts the neural architecture registry, dynamic spatial ladder training dispatch, Sawtooth Governor VRAM telemetry, and ONNX export packaging.",
      online: meshStatus.trainingSuite,
      quickActionLabel: "Open Training Suite",
      quickActionAriaLabel: "Navigate to the Master Training Suite panel",
      onQuickAction: () => onNavigate("training"),
      helpContent:
        `Port ${MESH_SERVICES["training-suite"].defaultPort} sidecar. Controls model training runs, architecture selection, hyperparameter configuration, and safetensors checkpoint export.`,
    },
    {
      id: "ailemgend",
      name: "LemGendary AI Helper",
      port: MESH_SERVICES["ailemgend"].defaultPort,
      url: MESH_SERVICES["ailemgend"].httpUrl,
      description:
        "Hosts the local ONNX GenAI INT8 inference engine and RAG-backed AIHelperLemGend technical assistant sidecar.",
      online: Boolean(meshStatus.ailemgend),
      quickActionLabel: "Open AI Helper",
      quickActionAriaLabel: "Open the LemGendary AI Helper assistant URL",
      onQuickAction: () => {
        window.open(MESH_SERVICES["ailemgend"].httpUrl, "_blank", "noopener,noreferrer");
      },
      helpContent:
        `Port ${MESH_SERVICES["ailemgend"].defaultPort} sidecar. Serves the local onnxruntime-genai INT8 CPU model and health endpoints.`,
    },
  ];

  return (
    <section aria-labelledby="service-tiles-heading" className="service-section">
      <div className="section-header-bar">
        <h3 id="service-tiles-heading" className="card-heading">
          Ecosystem Sidecar Services
        </h3>
        <HelpTooltip content="Live status of all four local microservices. Each sidecar must be running to enable its respective GUI panel. Click 'Start Service' on any card to launch its background daemon." />
      </div>

      <div className="card-grid service-grid-4">
        {services.map((svc) => (
          <ServiceCard
            key={svc.id}
            {...svc}
            onStartService={onStartService}
            onStopService={setPendingStopId}
            isStarting={startingServiceId === svc.id || startingServiceId === "all"}
            isStopping={stoppingServiceId === svc.id || stoppingServiceId === "all"}
          />
        ))}
      </div>

      <ConfirmDialog
        isOpen={pendingStopId !== null}
        id="dash-dialog-stop-service"
        title="Stop this service?"
        message={`${services.find((svc) => svc.id === pendingStopId)?.name ?? pendingStopId} stops now. Running jobs on it (compilations, training, pipeline steps) are interrupted.`}
        confirmLabel="Stop service"
        onCancel={() => setPendingStopId(null)}
        onConfirm={() => {
          const id = pendingStopId;
          setPendingStopId(null);
          if (id) void onStopService(id);
        }}
      />
    </section>
  );
};

export default ServiceTiles;
