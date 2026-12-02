import { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export function Button({
  className = "",
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#16865A]/30 disabled:opacity-50 disabled:pointer-events-none cursor-pointer";
  const variants = {
    primary: "bg-[#123B2A] hover:bg-[#16865A] text-white shadow-sm",
    secondary: "bg-white hover:bg-[#ECEFE9] text-[#123B2A] border border-[#DFE5DE]",
    ghost: "bg-transparent hover:bg-[#ECEFE9] text-[#46544C] hover:text-[#123B2A]",
    danger: "bg-red-600 hover:bg-red-700 text-white shadow-sm"
  };
  const sizes = {
    sm: "text-xs px-3 py-1.5",
    md: "text-sm px-4 py-2.5",
    lg: "text-sm px-6 py-3"
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}
