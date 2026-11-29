import React, { useCallback, useEffect, useState } from "react";
import { ManifestEditorTab } from "../config/ManifestEditorTab";
import { ValidationBanner } from "../common/ValidationBanner";
import { fetchManifestRegistry, restoreManifestBackup } from "../../api/client";
import { ManifestItem } from "../../api/types";
import { errorMessage } from "../../utils/logger";

export const RawYamlDiffTab: React.FC = () => {
  const [manifests, setManifests] = useState<ManifestItem[]>([]);
  const [selectedName, setSelectedName] = useState<string>("");
  const [registryError, setRegistryError] = useState<string | null>(null);
  const [restoreMsg, setRestoreMsg] = useState<string | null>(null);

  const loadList = useCallback(async () => {
    try {
      const items = await fetchManifestRegistry();
      setManifests(items);
      setSelectedName((prev) => (items.some((m) => m.name === prev) ? prev : items[0]?.name ?? ""));
      setRegistryError(null);
    } catch (err: unknown) {
      setManifests([]);
      setRegistryError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    loadList();
  }, [loadList]);

  const handleRestoreBackup = async () => {
    if (!selectedName) return;
    setRestoreMsg(null);
    try {
      const res = await restoreManifestBackup(selectedName);
      setRestoreMsg(`Restored .bak snapshot for ${res.name} (${res.bytes_written} bytes).`);
      await loadList();
    } catch (err: unknown) {
      setRestoreMsg(`Restore failed: ${errorMessage(err)}`);
    }
  };

  return (
    <div className="registry-studio">
      {restoreMsg && (
        <ValidationBanner
          type={restoreMsg.startsWith("Restore failed") ? "error" : "success"}
          message={restoreMsg}
          onDismiss={() => setRestoreMsg(null)}
        />
      )}
      <div className="registry-action-bar">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleRestoreBackup}
          disabled={!selectedName || registryError !== null}
        >
          Restore .bak Backup
        </button>
      </div>
      <ManifestEditorTab
        manifests={manifests}
        registryError={registryError}
        selectedName={selectedName}
        onSelectName={setSelectedName}
      />
    </div>
  );
};
