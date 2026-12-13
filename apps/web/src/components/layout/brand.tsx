import Image from "next/image";
import Link from "next/link";

export function Brand() {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label="YOMPI home">
      <Image src="/brand/yompi-mark.png" alt="" width={44} height={40} priority />
      <span className="flex flex-col leading-none">
        <span className="text-[28px] font-extrabold tracking-tight lowercase">yompi</span>
        <span className="mt-1 text-[11px] text-muted">Your Himalayan Buddy</span>
      </span>
    </Link>
  );
}
