import * as React from "react"
import { Slot } from "@radix-ui/react-slot"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
  variant?: "default" | "outline" | "ghost" | "link" | "teal"
  size?: "default" | "sm" | "lg" | "icon"
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
    // If you don't have @radix-ui/react-slot installed, we can just fallback to button
    const Comp = asChild ? Slot : "button"
    
    // Tailwind v4 classes
    const baseStyles = "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-prisma-teal disabled:pointer-events-none disabled:opacity-50"
    
    const variants = {
      default: "bg-(--color-prisma-orange) text-white hover:bg-(--color-prisma-orange-hover)",
      teal: "bg-(--color-prisma-teal) text-white hover:bg-(--color-prisma-teal-dark)",
      outline: "border border-(--color-border) bg-(--color-surface) hover:bg-(--color-background) text-(--color-foreground)",
      ghost: "hover:bg-(--color-background) hover:text-(--color-foreground) text-(--color-text-muted)",
      link: "text-(--color-prisma-teal) underline-offset-4 hover:underline",
    }
    
    const sizes = {
      default: "h-10 px-4 py-2",
      sm: "h-9 rounded-md px-3",
      lg: "h-11 rounded-md px-8",
      icon: "h-10 w-10",
    }
    
    const classes = `${baseStyles} ${variants[variant]} ${sizes[size]} ${className || ""}`

    return (
      <Comp
        className={classes}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
