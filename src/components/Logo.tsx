import Image from "next/image";

export function LogoMark({ size = 30 }: { size?: number }) {
  return <Image src="/logo.png" alt="" width={Math.round(size * 1.2)} height={size} className="h-auto" style={{ width: Math.round(size * 1.2) }} priority />;
}
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark />
      <span className="font-display text-xl font-bold tracking-tight">crainx</span>
    </span>
  );
}
