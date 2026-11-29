import React, { useEffect, useState } from "react";
import { TabItem, TabList, TabPanel } from "../common/Tabs";
import { RegistrySubtab } from "../../api/types";
import { useStudioStore } from "../../store/useStudioStore";
import { DatasetsRegistryTab } from "./DatasetsRegistryTab";
import { ModelsRegistryTab } from "./ModelsRegistryTab";
import { SuiteConfigTab } from "./SuiteConfigTab";
import { PresetsRegistryTab } from "./PresetsRegistryTab";

const STUDIO_TABS: readonly TabItem<RegistrySubtab>[] = [
  {
    id: "datasets",
    label: "Datasets (unified_data.yaml)",
    ariaLabel: "Edit unified_data.yaml dataset definitions",
    domId: "registry-tab-datasets",
  },
  {
    id: "models",
    label: "Models (unified_models_v2.yaml)",
    ariaLabel: "Edit unified_models_v2.yaml model definitions",
    domId: "registry-tab-models",
  },
  {
    id: "suite-config",
    label: "Training Config (config.yaml)",
    ariaLabel: "Edit Training Suite config.yaml",
    domId: "registry-tab-suite-config",
  },
  {
    id: "presets",
    label: "Presets (presets.yaml)",
    ariaLabel: "Edit Dataset Compiler and Training Suite presets.yaml",
    domId: "registry-tab-presets",
  },
];

export const RegistryStudioPanel: React.FC = () => {
  const meshStatus = useStudioStore((s) => s.meshStatus);
  const registryTarget = useStudioStore((s) => s.registryTarget);
  const setRegistryTarget = useStudioStore((s) => s.setRegistryTarget);
  const [activeSubtab, setActiveSubtab] = useState<RegistrySubtab>(
    registryTarget?.subtab ?? "datasets"
  );
  const [targetEntryKey, setTargetEntryKey] = useState<string | null>(
    registryTarget?.entryKey ?? null
  );

  useEffect(() => {
    if (registryTarget) {
      setActiveSubtab(registryTarget.subtab);
      setTargetEntryKey(registryTarget.entryKey ?? null);
      setRegistryTarget(null);
    }
  }, [registryTarget, setRegistryTarget]);

  return (
    <section className="registry-studio" aria-label="Registry and Configuration Studio">
      <div className="registry-studio-header">
        <TabList
          idPrefix="registry-studio"
          label="Registry Studio sections"
          items={STUDIO_TABS}
          value={activeSubtab}
          onChange={setActiveSubtab}
          className="modal-tab-group"
          tabClassName={(selected) => `modal-tab-btn ${selected ? "active" : ""}`}
        />
      </div>

      <TabPanel
        idPrefix="registry-studio"
        items={STUDIO_TABS}
        value={activeSubtab}
        className="registry-studio"
      >
        {activeSubtab === "datasets" && (
          <DatasetsRegistryTab
            datasetCompilerOnline={meshStatus.datasetCompiler}
            initialKey={targetEntryKey}
          />
        )}
        {activeSubtab === "models" && (
          <ModelsRegistryTab
            trainingSuiteOnline={meshStatus.trainingSuite}
            datasetCompilerOnline={meshStatus.datasetCompiler}
            initialKey={targetEntryKey}
          />
        )}
        {activeSubtab === "suite-config" && (
          <SuiteConfigTab trainingSuiteOnline={meshStatus.trainingSuite} />
        )}
        {activeSubtab === "presets" && (
          <PresetsRegistryTab
            datasetCompilerOnline={meshStatus.datasetCompiler}
            trainingSuiteOnline={meshStatus.trainingSuite}
          />
        )}
      </TabPanel>
    </section>
  );
};
