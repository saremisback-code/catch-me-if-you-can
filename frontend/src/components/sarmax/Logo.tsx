import { Link } from "@tanstack/react-router";

interface LogoProps {
  size?: number;
  withWordmark?: boolean;
}

const PINK = "#ff3d8a";

export function SarmaxLogo({ size = 28, withWordmark = true }: LogoProps) {
  return (
    <Link
      to="/"
      className="flex items-center gap-2 hover:opacity-90 transition-opacity"
    >
      <span
        aria-hidden
        className="grid place-items-center font-semibold leading-none"
        style={{
          height: size,
          width: size,
          color: PINK,
          fontSize: Math.round(size * 0.78),
          letterSpacing: "-0.02em",
        }}
      >
        N
      </span>
      {withWordmark && (
        <span className="text-sm font-medium tracking-tight text-foreground">
          Nuvessia
        </span>
      )}
    </Link>
  );
}
