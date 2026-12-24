import React from "react";
import { useStudioStore } from "./store/useStudioStore";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { HardwareCard } from "./components/HardwareCard";
import { ManagedProjectsSection } from "./components/ManagedProjectsSection";
import { StatusBar } from "./components/StatusBar";
import { ServiceTiles } from "./components/ServiceTiles";
import { MeshOfflineBanner, RefreshErrorBanner } from "./components/MeshBanners";
import { WeeklyUpgradeBanner } from "./components/WeeklyUpgradeBanner";

const HealthPanel = React.lazy(() =>
  import("./components/HealthPanel").then((m) => ({ default: m.HealthPanel })),
);
const DocumentationPanel = React.lazy(() =>
  import("./components/DocumentationPanel").then((m) => ({ default: m.DocumentationPanel })),
);
const CompilerPanel = React.lazy(() =>
  import("./components/CompilerPanel").then((m) => ({ default: m.CompilerPanel })),
);
const TrainingPanel = React.lazy(() =>
  import("./components/TrainingPanel").then((m) => ({ default: m.TrainingPanel })),
);
const RegistryStudioPanel = React.lazy(() =>
  import("./components/registry/RegistryStudioPanel").then((m) => ({
    default: m.RegistryStudioPanel,
  })),
);
const ConfigEditorModal = React.lazy(() =>
  import("./components/ConfigEditorModal").then((m) => ({ default: m.ConfigEditorModal })),
);
const TestModal = React.lazy(() =>
  import("./components/TestModal").then((m) => ({ default: m.TestModal })),
);
const BugReportModal = React.lazy(() =>
  import("./components/bugReport/BugReportModal").then((m) => ({ default: m.BugReportModal })),
);
const AiHelperModal = React.lazy(() =>
  import("./components/AiHelperModal").then((m) => ({ default: m.AiHelperModal })),
);
import { isCompilerEvent } from "./api/client";
import { workspaceTabTitle } from "./navigation/workspaceTabs";
import { trackAiHelperEvent } from "./api/aiHelper";
import { FALLBACK_PROJECTS } from "./app/fallbackProjects";
import { useMeshSync } from "./app/useMeshSync";
import { triggerSafeUpdate } from "./api/client";
import { useServiceControls } from "./app/useServiceControls";
import { usePipelineControls } from "./app/usePipelineControls";
import { LiveLogPanel, LivePipelinePanel, LivePipelineStepCards } from "./app/liveViews";

export const App: React.FC = () => {
  const currentTab = useStudioStore((s) => s.currentTab);
  const setCurrentTab = useStudioStore((s) => s.setCurrentTab);

  React.useEffect(() => {
    void trackAiHelperEvent("navigate", currentTab, workspaceTabTitle(currentTab));
  }, [currentTab]);
  const hardware = useStudioStore((s) => s.hardware);
  const health = useStudioStore((s) => s.health);
  const isRunningPipeline = useStudioStore((s) => s.isRunningPipeline);
  const meshStatus = useStudioStore((s) => s.meshStatus);
  const addTelemetryLog = useStudioStore((s) => s.addTelemetryLog);
  const activeModal = useStudioStore((s) => s.activeModal);
  const openModal = useStudioStore((s) => s.openModal);
  const closeModal = useStudioStore((s) => s.closeModal);

  const { loadData, refreshMeshStatus, lastUpdated, refreshError, setRefreshError } = useMeshSync();

  React.useEffect(() => {
    if (!meshStatus.envManager || useStudioStore.getState().latestVersionsLoaded) return;
    let cancelled = false;
    void triggerSafeUpdate(true)
      .then((res) => {
        if (cancelled || !res.plan) return;
        const plan = res.plan as {
          projects?: Array<{
            outdated_packages?: Array<{ name: string; latest_version?: string }>;
            safe_packages?: Array<{ name: string; latest_version?: string }>;
          }>;
        };
        const latestMap: Record<string, string> = {};
        const safeList: string[] = [];
        if (Array.isArray(plan.projects)) {
          for (const proj of plan.projects) {
            for (const pkg of proj.outdated_packages ?? []) {
              if (pkg.name && pkg.latest_version) {
                latestMap[pkg.name.toLowerCase().replace(/[-_.]+/g, "-")] = pkg.latest_version;
                latestMap[pkg.name] = pkg.latest_version;
              }
            }
            for (const pkg of proj.safe_packages ?? []) {
              if (pkg.name) {
                safeList.push(pkg.name.toLowerCase().replace(/[-_.]+/g, "-"), pkg.name);
                if (pkg.latest_version) {
                  latestMap[pkg.name.toLowerCase().replace(/[-_.]+/g, "-")] = pkg.latest_version;
                  latestMap[pkg.name] = pkg.latest_version;
                }
              }
            }
          }
        }
        useStudioStore.getState().setPackageVersionProbe(latestMap, safeList);
      })
      .catch(() => {
        // HealthPanel will retry if needed
      });
    return () => {
      cancelled = true;
    };
  }, [meshStatus.envManager]);
  const { startingServiceId, stoppingServiceId, handleStartService, handleStopService, handleStartAllServices } =
    useServiceControls({ refreshMeshStatus, loadData, setRefreshError });
  const { handleRunPipeline, handleReconcileProject, handleRunPipelineStep } = usePipelineControls({ setRefreshError });

  const allServicesOnline =
    meshStatus.envManager &&
    meshStatus.datasetCompiler &&
    meshStatus.trainingSuite &&
    Boolean(meshStatus.ailemgend);
  const guiDataLoaded = health !== null && hardware !== null;
  const readyForWorkspace = allServicesOnline && guiDataLoaded;
  const splashHandedOffRef = React.useRef(false);
  const bootStartedRef = React.useRef(false);

  React.useEffect(() => {
    if (bootStartedRef.current) return;
    bootStartedRef.current = true;
    void handleStartAllServices();
  }, [handleStartAllServices]);

  React.useEffect(() => {
    if (!readyForWorkspace || splashHandedOffRef.current) return;
    splashHandedOffRef.current = true;
    void (async () => {
      try {
        const { getCurrentWindow } = await import("@tauri-apps/api/window");
        const { WebviewWindow } = await import("@tauri-apps/api/webviewWindow");
        const mainWin = getCurrentWindow();
        await mainWin.maximize();
        await mainWin.show();
        await mainWin.setFocus();
        const splashWin = await WebviewWindow.getByLabel("splash");
        if (splashWin) {
          await splashWin.close();
        }
      } catch (err: unknown) {
        console.debug("[Splash] Non-Tauri browser session; skipping native window handoff:", err);
      }
    })();
  }, [readyForWorkspace]);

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
          onOpenAiHelper={() => openModal("ai-helper")}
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

          {/* Weekly pip/npm upgrade availability prompt */}
          <WeeklyUpgradeBanner onOpenHealth={() => setCurrentTab("health")} />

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

          <React.Suspense fallback={null}>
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
          </React.Suspense>
        </main>

        <StatusBar
          meshStatus={meshStatus}
          backend={hardware?.primary_backend || "unknown"}
          projectCount={health?.projects.length || 0}
          lastUpdated={lastUpdated}
        />
      </div>

      <React.Suspense fallback={null}>
        {activeModal === "config" && (
          <ConfigEditorModal isOpen onClose={closeModal} />
        )}
        {activeModal === "tests" && (
          <TestModal
            isOpen
            onClose={closeModal}
            trainingSuiteOnline={meshStatus.trainingSuite}
            datasetCompilerOnline={meshStatus.datasetCompiler}
            onLogMessage={addTelemetryLog}
          />
        )}
        {activeModal === "bug-report" && (
          <BugReportModal isOpen onClose={closeModal} />
        )}
        {activeModal === "ai-helper" && (
          <AiHelperModal isOpen onClose={closeModal} />
        )}
      </React.Suspense>
    </div>
  );
};

export default App;
