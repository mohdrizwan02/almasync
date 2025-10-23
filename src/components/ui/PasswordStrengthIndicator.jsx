import React from "react";
import { Check, X } from "lucide-react";

const PasswordStrengthIndicator = ({ password }) => {
  const requirements = [
    {
      id: "length",
      label: "At least 8 characters",
      test: (pwd) => pwd.length >= 8,
    },
    {
      id: "lowercase",
      label: "One lowercase letter",
      test: (pwd) => /[a-z]/.test(pwd),
    },
    {
      id: "uppercase",
      label: "One uppercase letter",
      test: (pwd) => /[A-Z]/.test(pwd),
    },
    {
      id: "number",
      label: "One number",
      test: (pwd) => /\d/.test(pwd),
    },
    {
      id: "special",
      label: "One special character (@$!%*?&)",
      test: (pwd) => /[@$!%*?&]/.test(pwd),
    },
  ];

  const calculateStrength = () => {
    const passed = requirements.filter((req) => req.test(password)).length;
    if (passed === 0)
      return { level: "none", color: "bg-gray-200", width: "0%" };
    if (passed <= 2)
      return { level: "weak", color: "bg-red-500", width: "33%" };
    if (passed <= 3)
      return { level: "medium", color: "bg-yellow-500", width: "66%" };
    if (passed <= 4)
      return { level: "good", color: "bg-blue-500", width: "83%" };
    return { level: "strong", color: "bg-green-500", width: "100%" };
  };

  const strength = calculateStrength();

  if (!password) return null;

  return (
    <div className="mt-3 space-y-3">
      {/* Strength Bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Password Strength</span>
          <span
            className={`capitalize font-medium ${
              strength.level === "weak"
                ? "text-red-600"
                : strength.level === "medium"
                  ? "text-yellow-600"
                  : strength.level === "good"
                    ? "text-blue-600"
                    : strength.level === "strong"
                      ? "text-green-600"
                      : "text-gray-500"
            }`}
          >
            {strength.level === "none" ? "Very Weak" : strength.level}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${strength.color}`}
            style={{ width: strength.width }}
          />
        </div>
      </div>

      {/* Requirements List */}
      <div className="space-y-1">
        <p className="text-sm font-medium text-gray-700">
          Password Requirements:
        </p>
        <div className="grid grid-cols-1 gap-1">
          {requirements.map((req) => {
            const isPassed = req.test(password);
            return (
              <div
                key={req.id}
                className={`flex items-center text-xs ${
                  isPassed ? "text-green-600" : "text-gray-500"
                }`}
              >
                {isPassed ? (
                  <Check className="w-3 h-3 mr-2 flex-shrink-0" />
                ) : (
                  <X className="w-3 h-3 mr-2 flex-shrink-0" />
                )}
                <span>{req.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PasswordStrengthIndicator;
