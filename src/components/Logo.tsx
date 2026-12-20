import { appConfig } from "@/config/app";

interface Props {
  /** Show the app name next to the mark. */
  wordmark?: boolean;
  className?: string;
  size?: number;
}

/** Node-graph logo mark. Labelled when it stands alone, decorative next to the name. */
export function Logo({ wordmark = true, className = "", size = 28 }: Props) {
  return (
    <span className={`d-inline-flex align-items-center gap-2 fw-bold ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        role={wordmark ? undefined : "img"}
        aria-hidden={wordmark ? true : undefined}
        aria-label={wordmark ? undefined : appConfig.name}
      >
        <rect width="32" height="32" rx="8" fill="#0f766e" />
        <g stroke="#fff" strokeWidth="2" strokeLinecap="round">
          <line x1="10" y1="10" x2="22" y2="12" />
          <line x1="10" y1="10" x2="13" y2="22" />
          <line x1="22" y1="12" x2="13" y2="22" />
          <line x1="22" y1="12" x2="23" y2="23" />
        </g>
        <g fill="#fff">
          <circle cx="10" cy="10" r="3" />
          <circle cx="22" cy="12" r="3" />
          <circle cx="13" cy="22" r="3" />
        </g>
        <circle cx="23" cy="23" r="2.2" fill="#5eead4" />
      </svg>
      {wordmark && <span className="logo-wordmark" style={{ fontSize: "1.1rem", letterSpacing: "-0.01em" }}>{appConfig.name}</span>}
    </span>
  );
}
