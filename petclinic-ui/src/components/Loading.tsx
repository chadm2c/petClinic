import React from "react";

interface LoadingProps {
  message?: string;
  size?: "small" | "medium" | "large";
  overlay?: boolean;
}

const Loading: React.FC<LoadingProps> = ({
  message = "Loading...",
  size = "medium",
  overlay = false,
}) => {
  const sizeClasses = {
    small: "w-6 h-6",
    medium: "w-12 h-12",
    large: "w-16 h-16",
  };

  const textSizeClasses = {
    small: "text-sm",
    medium: "text-base",
    large: "text-lg",
  };

  const spinner = (
    <div className="flex flex-col items-center justify-center space-y-4">
      {/* Animated spinner */}
      <div
        className={`${sizeClasses[size]} border-4 border-white/20 border-t-white rounded-full animate-spin`}
      />

      {/* Loading message */}
      <p className={`text-white/80 ${textSizeClasses[size]} font-medium`}>
        {message}
      </p>
    </div>
  );

  if (overlay) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="glass p-8 rounded-xl">
          {spinner}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-12">
      {spinner}
    </div>
  );
};

export default Loading;
