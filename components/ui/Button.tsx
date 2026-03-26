import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "default" | "outline" | "ghost";

const buttonVariants: Record<ButtonVariant, string> = {
  default: "bg-navy text-white hover:bg-navy/90",
  outline: "border border-navy bg-white text-navy hover:bg-gold-soft",
  ghost: "bg-transparent text-navy hover:bg-gold-soft",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function Button({ className, variant = "default", type = "button", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60",
        buttonVariants[variant],
        className,
      )}
      type={type}
      {...props}
    />
  );
}
