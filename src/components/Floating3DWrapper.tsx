import type { ReactNode } from 'react';

export interface Floating3DWrapperProps {
  children: ReactNode;
  className?: string;
  depth?: number;
  tiltIntensity?: number;
  floatAmplitude?: number;
  floatDuration?: number;
  floatDelay?: number;
  enableHoverDepth?: boolean;
}

/** Static layout wrapper with 3D perspective, tilt, and floating animations removed. */
export default function Floating3DWrapper({ children, className = '' }: Floating3DWrapperProps) {
  return (
    <div className={`floating-wrapper ${className}`.trim()} data-motion="reduced">
      <div className="floating-content">{children}</div>
    </div>
  );
}
