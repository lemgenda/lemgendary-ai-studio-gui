import React from "react";
import { useStudioStore } from "./store/useStudioStore";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { HardwareCard } from "./components/HardwareCard";
import { ManagedProjectsSection } from "./components/ManagedProjectsSection";
import { HealthPanel } from "./components/HealthPanel";
import { DocumentationPanel } from "./components/DocumentationPanel";
import { StatusBar } from "./components/StatusBar";
import { CompilerPanel } from "./components/CompilerPanel";
import { TrainingPanel } from "./components/TrainingPanel";
import { RegistryStudioPanel } from "./components/registry/RegistryStudioPanel";
import { ConfigEditorModal } from "./components/ConfigEditorModal";
import { TestModal } from "./components/TestModal";
import { BugReportModal } from "./components/bugReport/BugReportModal";
import { ServiceTiles } from "./components/ServiceTiles";
import { MeshOfflineBanner, RefreshErrorBanner } from "./components/MeshBanners";
import { isCompilerEvent } from "./api/client";
import { workspaceTabTitle } from "./navigation/workspaceTabs";
import { FALLBACK_PROJECTS } from "./app/fallbackProjects";
import { useMeshSync } from "./app/useMeshSync";
import { useServiceControls } from "./app/useServiceControls";
import { usePipelineControls } from "./app/usePipelineControls";
import { LiveLogPanel, LivePipelinePanel, LivePipelineStepCards } from "./app/liveViews";

export const App: React.FC = () => {
  const currentTab = useStudioStore((s) => s.currentTab);
  const setCurrentTab = useStudioStore((s) => s.setCurrentTab);
  const hardware = useStudioStore((s) => s.hardware);
  const health = useStudioStore((s) => s.health);
  const isRunningPipeline = useStudioStore((s) => s.isRunningPipeline);
  const meshStatus = useStudioStore((s) => s.meshStatus);
  const addTelemetryLog = useStudioStore((s) => s.addTelemetryLog);
  const activeModal = useStudioStore((s) => s.activeModal);
  const openModal = useStudioStore((s) => s.openModal);
  const closeModal = useStudioStore((s) => s.closeModal);

  const { loadData, refreshMeshStatus, lastUpdated, refreshError, setRefreshError } = useMeshSync();
  const { startingServiceId, stoppingServiceId, handleStartService, handleStopService, handleStartAllServices } =
    useServiceControls({ refreshMeshStatus, loadData, setRefreshError });
  const { handleRunPipeline, handleReconcileProject, handleRunPipelineStep } = usePipelineControls({ setRefreshError });

  const displayProjects = health?.projects ?? FALLBACK_PROJECTS;

  return (
    <div className="app-container">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        meshStatus={meshStatus}
        onOpenConfigEditor={() => openModal("config")}
        onOpenTestModal={() => openModal("tests")}
      />

      <div className="main-content">
        <Header
          title={workspaceTabTitle(currentTab)}
          onOpenBugReport={() => openModal("bug-report")}
        />

        <main
          id="main-content"
          className="view-container"
          aria-labelledby={`tab-${currentTab}`}
          tabIndex={-1}
        >
          {/* Global offline banner — shown across all tabs when entire mesh is down */}
          {!meshStatus.envManager && !meshStatus.datasetCompiler && !meshStatus.trainingSuite && (
            <MeshOfflineBanner startingServiceId={startingServiceId} onStartAll={handleStartAllServices} />
          )}

          {/* Dismissible refresh error banner */}
          {refreshError && <RefreshErrorBanner message={refreshError} onDismiss={() => setRefreshError(null)} />}

          {currentTab === "dashboard" && (
            <>
              <ServiceTiles
                meshStatus={meshStatus}
                onNavigate={setCurrentTab}
                onRunAudit={() => handleRunPipeline(false)}
                onStartService={handleStartService}
                onStopService={handleStopService}
                startingServiceId={startingServiceId}
                stoppingServiceId={stoppingServiceId}
              />

              <div className="card-grid card-grid-dashboard">
                <HardwareCard
                  hardware={hardware}
                  onStartEnvManager={() => handleStartService("env-manager")}
                />
                <LivePipelinePanel onRunPipeline={handleRunPipeline} />
              </div>

              <ManagedProjectsSection
                projects={displayProjects}
                onInstall={handleReconcileProject}
                isProcessing={isRunningPipeline}
                isOffline={!health}
                envManagerOnline={meshStatus.envManager}
              />

              <LiveLogPanel />
            </>
          )}

          {currentTab === "datasets" && (
            <>
              <CompilerPanel datasetCompilerOnline={meshStatus.datasetCompiler} />
              <LiveLogPanel filter={isCompilerEvent} />
            </>
          )}

          {currentTab === "training" && (
            <TrainingPanel
              trainingSuiteOnline={meshStatus.trainingSuite}
              onOpenConfigEditor={() => openModal("config")}
              onStartTrainingSuite={() => handleStartService("training-suite")}
              logSlot={<LiveLogPanel />}
            />
          )}

          {currentTab === "docs" && (
            <DocumentationPanel envManagerOnline={meshStatus.envManager} />
          )}

          {currentTab === "pipeline" && (
            <>
              <LivePipelineStepCards onRunStep={handleRunPipelineStep} onRunPipeline={handleRunPipeline} />
              <LiveLogPanel />
            </>
          )}

          {currentTab === "health" && (
            <>
              <HealthPanel report={health} onStartEnvManager={() => handleStartService("env-manager")} />
              <LiveLogPanel />
            </>
          )}

          {currentTab === "registry" && <RegistryStudioPanel />}
        </main>

        <StatusBar
          meshStatus={meshStatus}
          backend={hardware?.primary_backend || "unknown"}
          projectCount={health?.projects.length || 0}
          lastUpdated={lastUpdated}
        />
      </div>

      <ConfigEditorModal
        isOpen={activeModal === "config"}
        onClose={closeModal}
      />
      <TestModal
        isOpen={activeModal === "tests"}
        onClose={closeModal}
        trainingSuiteOnline={meshStatus.trainingSuite}
        datasetCompilerOnline={meshStatus.datasetCompiler}
        onLogMessage={addTelemetryLog}
      />
      <BugReportModal
        isOpen={activeModal === "bug-report"}
        onClose={closeModal}
      />
    </div>
  );
};

export default App;
