import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

type Props = {
  href?: string;
  children: React.ReactNode;
  variant?: "white" | "gold";
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
};

export default function GoldButton({ href, children, variant = "gold", className = "", onClick, type = "button", disabled }: Props) {
  const bg =
    variant === "white" ? "bg-white" : "bg-gradient-to-r from-white via-[#d8ceb4] to-[#8f7a45]";
  const cls = `inline-flex h-11 items-center justify-center gap-2 px-5 text-[14px] text-black transition-opacity hover:opacity-90 disabled:opacity-50 ${bg} ${className}`;
  const inner = (
    <>
      {children}
      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-black text-white">
        <FiArrowRight className="h-2.5 w-2.5" />
      </span>
    </>
  );
  return href ? (
    <Link href={href} className={cls}>{inner}</Link>
  ) : (
    <button type={type} onClick={onClick} disabled={disabled} className={cls}>{inner}</button>
  );
}

// reset