import { cn } from "@/lib/utils";

export function Loader({ size = "md", variant = "spinner", className, text }) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8",
    xl: "w-12 h-12",
  };

  const textSizeClasses = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
    xl: "text-xl",
  };

  if (variant === "spinner") {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-3",
          className
        )}
      >
        <div
          className={cn(
            "animate-spin rounded-full border-2 border-amber-200 border-t-amber-500",
            sizeClasses[size]
          )}
        />
        {text && (
          <p
            className={cn("text-amber-600 font-medium", textSizeClasses[size])}
          >
            {text}
          </p>
        )}
      </div>
    );
  }

  if (variant === "dots") {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-3",
          className
        )}
      >
        <div className="flex space-x-1">
          <div
            className={cn(
              "bg-amber-500 rounded-full animate-bounce",
              sizeClasses[size]
            )}
            style={{ animationDelay: "0ms" }}
          />
          <div
            className={cn(
              "bg-amber-500 rounded-full animate-bounce",
              sizeClasses[size]
            )}
            style={{ animationDelay: "150ms" }}
          />
          <div
            className={cn(
              "bg-amber-500 rounded-full animate-bounce",
              sizeClasses[size]
            )}
            style={{ animationDelay: "300ms" }}
          />
        </div>
        {text && (
          <p
            className={cn("text-amber-600 font-medium", textSizeClasses[size])}
          >
            {text}
          </p>
        )}
      </div>
    );
  }

  if (variant === "pulse") {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-3",
          className
        )}
      >
        <div
          className={cn(
            "bg-amber-500 rounded-full animate-pulse",
            sizeClasses[size]
          )}
        />
        {text && (
          <p
            className={cn(
              "text-amber-600 font-medium animate-pulse",
              textSizeClasses[size]
            )}
          >
            {text}
          </p>
        )}
      </div>
    );
  }

  return null;
}

// Full-screen overlay loader for page-level loading
export function FullScreenLoader({
  text = "Loading...",
  variant = "spinner",
  size = "lg",
}) {
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <Loader variant={variant} size={size} text={text} />
    </div>
  );
}

// Inline loader for component-level loading states
export function InlineLoader({
  text,
  variant = "spinner",
  size = "md",
  className,
}) {
  return (
    <div className={cn("flex items-center justify-center p-4", className)}>
      <Loader variant={variant} size={size} text={text} />
    </div>
  );
}
