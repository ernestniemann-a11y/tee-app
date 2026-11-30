import type { SVGProps } from "react";

function Icon({ size = 26, children, ...rest }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      aria-hidden={rest["aria-label"] ? undefined : true}
      role={rest["aria-label"] ? "img" : undefined}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
      {...rest}
    >
      {children}
    </svg>
  );
}

type Props = { size?: number; "aria-label"?: string; className?: string };

export const SettingsIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
    <circle cx="16" cy="7" r="2.6" />
    <circle cx="8" cy="17" r="2.6" />
  </Icon>
);
export const CheckIcon = (p: Props) => (
  <Icon strokeWidth={3} {...p}>
    <path d="M4.5 12.5l5 5L19.5 7" />
  </Icon>
);
export const LockIcon = (p: Props) => (
  <Icon {...p}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Icon>
);
export const CloseIcon = (p: Props) => (
  <Icon strokeWidth={2.6} {...p}>
    <path d="M5 5l14 14M19 5L5 19" />
  </Icon>
);
export const InfoIcon = (p: Props) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v6M12 7.5v.5" />
  </Icon>
);
export const FlameIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z" />
  </Icon>
);
export const StarIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6-4.5-4.1 6-.7z" />
  </Icon>
);
export const PencilIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M4 20h4L19 9l-4-4L4 16z" />
    <path d="M13 7l4 4" />
  </Icon>
);
export const ChatIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M4 5h16v11H9l-5 4z" />
    <path d="M8 10h8" />
  </Icon>
);
export const ComputerIcon = (p: Props) => (
  <Icon {...p}>
    <rect x="3" y="4" width="18" height="12" rx="2" />
    <path d="M8 20h8M12 16v4" />
  </Icon>
);
export const PlayIcon = ({ size = 26, className }: Props) => (
  <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" className={`shrink-0 ${className ?? ""}`}>
    <path d="M8 5l12 7-12 7z" fill="currentColor" />
  </svg>
);
export const BadgeIcon = (p: Props) => (
  <Icon strokeWidth={2} {...p}>
    <circle cx="12" cy="9" r="6" />
    <path d="M8.5 14L7 22l5-3 5 3-1.5-8" />
  </Icon>
);
/** One icon per key-idea slot, so each idea reads at a glance. */
export const IdeaIcons = [
  (p: Props) => (
    <Icon {...p}>
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
    </Icon>
  ),
  (p: Props) => (
    <Icon {...p}>
      <path d="M3 12V3h9l9 9-9 9z" />
      <circle cx="8" cy="8" r="1.5" />
    </Icon>
  ),
  (p: Props) => (
    <Icon {...p}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4" />
    </Icon>
  ),
];
