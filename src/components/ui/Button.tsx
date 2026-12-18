import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "outline" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  icon?: ReactNode;
  iconPosition?: "left" | "right";
}

/**
 * One shape for every button: fully round. The primary button is solid blue, the accent, because it is the one
 * solid colour on the page; everything else stays quiet.
 */
export const buttonBase =
  "inline-flex items-center justify-center rounded-full font-medium transition-[background-color,border-color,color,transform,filter] duration-150 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60";

export const buttonVariants: Record<ButtonVariant, string> = {
  primary: "btn-sheen bg-accent text-accent-ink hover:bg-accent-light",
  outline: "border border-text-muted text-text-primary hover:border-text-primary hover:bg-text-primary/10",
  ghost: "text-text-secondary hover:bg-surface-raised hover:text-text-primary",
  danger: "text-danger hover:bg-danger/10",
};

export const buttonSizes: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "min-h-9 gap-1.5 px-3 text-sm",
  md: "min-h-10 gap-2 px-4 text-sm",
  lg: "min-h-11 gap-2 px-5 text-[0.9375rem]",
};

export function Button({
  variant = "ghost",
  size = "md",
  icon,
  iconPosition = "left",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button {...props} className={`${buttonBase} ${buttonVariants[variant]} ${buttonSizes[size]} ${className}`}>
      {icon && iconPosition === "left" ? icon : null}
      {children}
      {icon && iconPosition === "right" ? icon : null}
    </button>
  );
}
