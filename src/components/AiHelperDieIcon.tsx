import React from "react";

const FACES = Array.from({ length: 20 }, (_, i) => i + 1);

interface AiHelperDieIconProps {
  size?: "sm" | "lg";
}

export const AiHelperDieIcon: React.FC<AiHelperDieIconProps> = ({ size = "sm" }) => (
  <span
    className={`ai-helper-die-stage${size === "lg" ? " ai-helper-die-stage-lg" : ""}`}
    aria-hidden="true"
  >
    <span className="ai-helper-die-scale">
      <div className="die">
        {FACES.map((n) => (
          <figure key={n} className={`face face-${n}`} />
        ))}
      </div>
    </span>
  </span>
);

export default AiHelperDieIcon;
