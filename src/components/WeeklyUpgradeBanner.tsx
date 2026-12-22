import { useEffect, useState } from "react";
import { ECOSYSTEM, ecosystemService } from "../api/ecosystem";

function envManagerBaseUrl(): string {
  const { port } = ecosystemService("env-manager");
  return `http://${ECOSYSTEM.identity.bind_host}:${port}`;
}

interface UpgradeItem {
  name: string;
  current: string;
  latest: string;
}

interface WeeklyUpgradeResponse {
  due: boolean;
  pip_outdated: UpgradeItem[];
  npm_outdated: UpgradeItem[];
  total_outdated: number;
}

interface WeeklyUpgradeBannerProps {
  onOpenHealth: () => void;
}

export function WeeklyUpgradeBanner({ onOpenHealth }: WeeklyUpgradeBannerProps) {
  const [data, setData] = useState<WeeklyUpgradeResponse | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let active = true;
    const base = envManagerBaseUrl();
    fetch(`${base}/api/upgrades/weekly-check`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: WeeklyUpgradeResponse | null) => {
        if (active && payload && payload.due && payload.total_outdated > 0) {
          setData(payload);
        }
      })
      .catch((err: unknown) => {
        console.debug("[WeeklyUpgradeBanner] check skipped:", err);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!data || dismissed) {
    return null;
  }

  const handleDismiss = (): void => {
    setDismissed(true);
    const base = envManagerBaseUrl();
    fetch(`${base}/api/upgrades/dismiss`, { method: "POST" }).catch((err: unknown) => {
      console.debug("[WeeklyUpgradeBanner] dismiss failed:", err);
    });
  };

  return (
    <div
      className="weekly-upgrade-banner"
      role="status"
      aria-live="polite"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        padding: "10px 16px",
        marginBottom: "12px",
        borderRadius: "8px",
        background: "rgba(59, 130, 246, 0.14)",
        border: "1px solid rgba(59, 130, 246, 0.35)",
      }}
    >
      <span>
        <strong>Weekly Dependency Check:</strong> {data.pip_outdated.length} pip and{" "}
        {data.npm_outdated.length} npm package upgrades are available.
      </span>
      <div style={{ display: "flex", gap: "8px" }}>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => {
            setDismissed(true);
            onOpenHealth();
          }}
        >
          Review &amp; Upgrade
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleDismiss}>
          Remind Me Next Week
        </button>
      </div>
    </div>
  );
}
