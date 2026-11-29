import Image from "next/image";

export default function Mascot({ className = "" }: { className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <Image src="/pebs.png" alt="Pebs, a friendly stack of stones with a sprout on top" width={720} height={776} className="h-auto w-full" />
      <span className="absolute right-[2%] top-[42%] rounded bg-[#E7CDB8] px-2 py-0.5 font-display text-xs font-medium text-[#4a2b1b]">Pebs</span>
    </div>
  );
}
