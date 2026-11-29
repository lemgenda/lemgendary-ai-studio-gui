import React, { useState, useEffect, useCallback } from "react";
import { HelpTooltip } from "./HelpTooltip";
import { Modal } from "./common/Modal";
import { SecretsEditorTab } from "./config/SecretsEditorTab";
import { fetchSecrets } from "../api/client";
import { SecretDraft } from "../api/types";
import { logger } from "../utils/logger";

interface ConfigEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ConfigEditorModal: React.FC<ConfigEditorModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [secrets, setSecrets] = useState<SecretDraft[]>([]);
  const [isSecretsLoading, setIsSecretsLoading] = useState<boolean>(false);

  const loadSecretsList = useCallback(async () => {
    setIsSecretsLoading(true);
    try {
      const data = await fetchSecrets();
      setSecrets(data);
    } catch (err: unknown) {
      logger.warn("Secrets list could not be loaded", err);
    } finally {
      setIsSecretsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadSecretsList();
    }
  }, [isOpen, loadSecretsList]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      id="config-editor-modal"
      title="Configure Secrets & Tokens Vault"
      headerActions={
        <div className="modal-header-actions-fill">
          <HelpTooltip content="Manage multi-service credentials and API tokens (Kaggle mandatory; HuggingFace, GitHub, Google Drive, MT5 optional). Stored values are write-only." />
          <div className="modal-header-close-group">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              aria-label="Close configure secrets modal"
            >
              Close
            </button>
          </div>
        </div>
      }
    >
      <SecretsEditorTab
        secrets={secrets}
        setSecrets={setSecrets}
        isSecretsLoading={isSecretsLoading}
      />
    </Modal>
  );
};
