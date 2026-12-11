import React from "react";

interface CloseIconButtonProps {
  onClick: () => void;
  ariaLabel?: string;
  id?: string;
  className?: string;
}

export const CloseIconButton: React.FC<CloseIconButtonProps> = ({
  onClick,
  ariaLabel = "Close",
  id,
  className = "",
}) => (
  <button
    type="button"
    id={id}
    className={`modal-close-icon-btn${className ? ` ${className}` : ""}`}
    onClick={onClick}
    aria-label={ariaLabel}
    title="Close"
  >
    <svg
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
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  </button>
);

export default CloseIconButton;
