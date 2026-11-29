import type { ReactNode } from 'react';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  scale?: number;
  glareOpacity?: number;
  perspective?: number;
  floating?: boolean;
  floatDelay?: number;
}

/** Static card container with 3D tilt, glare, and floating animations removed. */
export default function TiltCard({ children, className = '' }: TiltCardProps) {
  return (
    <div className={`tilt-card ${className}`.trim()} data-motion="reduced">
      <div className="tilt-float">
        <div className="tilt-card-inner">{children}</div>
      </div>
    </div>
  );
}
