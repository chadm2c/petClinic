import React, { useState, useEffect } from "react";
import { useAuth } from "../auth/AuthContext";

interface Props {
  petId: number;
  visit?: any;
  onSuccess: () => void;
}

interface FormData {
  visitDate: string;
  description: string;
}

interface FormErrors {
  visitDate?: string;
  description?: string;
}

const VisitForm: React.FC<Props> = ({ petId, visit, onSuccess }) => {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const [form, setForm] = useState<FormData>({
    visitDate: "",
    description: "",
  });

  // Populate form when editing
  useEffect(() => {
    if (visit) {
      setForm({
        visitDate: visit.visitDate || "",
        description: visit.description || "",
      });
    }
  }, [visit]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Visit date validation
    if (!form.visitDate.trim()) {
      newErrors.visitDate = "Visit date is required";
    } else {
      const visitDate = new Date(form.visitDate);
      const today = new Date();
      const oneYearFromNow = new Date();
      oneYearFromNow.setFullYear(today.getFullYear() + 1);

      // Allow visits from up to 10 years ago to 1 year in the future
      const tenYearsAgo = new Date();
      tenYearsAgo.setFullYear(today.getFullYear() - 10);

      if (visitDate < tenYearsAgo) {
        newErrors.visitDate = "Visit date cannot be more than 10 years ago";
      } else if (visitDate > oneYearFromNow) {
        newErrors.visitDate =
          "Visit date cannot be more than 1 year in the future";
      }
    }

    // Description validation
    if (!form.description.trim()) {
      newErrors.description = "Visit description is required";
    } else if (form.description.length < 10) {
      newErrors.description = "Description must be at least 10 characters";
    } else if (form.description.length > 500) {
      newErrors.description = "Description cannot exceed 500 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const method = visit ? "PUT" : "POST";
      const url = visit
        ? `http://localhost:8080/visits/${visit.id}`
        : "http://localhost:8080/visits";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...form, petId }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          errorText || `Failed to ${visit ? "update" : "create"} visit`,
        );
      }

      onSuccess();
    } catch (error) {
      console.error("Form submission error:", error);
      alert(
        `Error ${visit ? "updating" : "scheduling"} visit: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      );
    } finally {
      setLoading(false);
    }
  };

  const getCharacterCount = () => form.description.length;
  const getCharacterCountColor = () => {
    const count = getCharacterCount();
    if (count > 450) return "text-red-300";
    if (count > 400) return "text-yellow-300";
    return "text-white/60";
  };

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  };

  const commonVisitReasons = [
    "Annual checkup and vaccination",
    "Follow-up examination",
    "Injury or wound treatment",
    "Dental cleaning and examination",
    "Skin condition treatment",
    "Digestive issue consultation",
    "Behavioral consultation",
    "Emergency visit",
    "Spay/neuter procedure",
    "Microchip implantation",
  ];

  const insertCommonReason = (reason: string) => {
    setForm((prev) => ({
      ...prev,
      description: prev.description ? `${prev.description}\n${reason}` : reason,
    }));
  };

  return (
      <form onSubmit={handleSubmit} className="max-w-xl w-full mx-auto space-y-6 bg-white/5 border border-white/10 rounded-2xl p-6 shadow-lg shadow-black/20">
      <div className="space-y-4">
        {/* Visit Date */}
        <div>
          <label className="block text-white font-medium mb-2">
            Visit Date
            <span className="text-red-300 ml-1">*</span>
          </label>
          <input
            type="date"
            name="visitDate"
            value={form.visitDate}
            onChange={handleChange}
            disabled={loading}
            className={`
              w-full px-4 py-3 rounded-xl transition-all duration-200
              bg-white/10 border text-white
              focus:outline-none focus:ring-2 focus:ring-white/30 focus:bg-white/15
              disabled:opacity-50 disabled:cursor-not-allowed
              ${
                errors.visitDate
                  ? "border-red-400 bg-red-500/10"
                  : "border-white/20 hover:border-white/30"
              }
            `}
          />
          {errors.visitDate && (
            <p className="mt-2 text-red-300 text-sm flex items-center">
              <span className="mr-1">⚠️</span>
              {errors.visitDate}
            </p>
          )}
          <p className="mt-1 text-white/60 text-sm">
            💡 You can schedule visits up to 1 year in advance or record past
            visits up to 10 years ago
          </p>
        </div>

        {/* Visit Description */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-white font-medium">
              Visit Description
              <span className="text-red-300 ml-1">*</span>
            </label>
            <span className={`text-sm ${getCharacterCountColor()}`}>
              {getCharacterCount()}/500
            </span>
          </div>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the reason for visit, symptoms, treatment, notes..."
            disabled={loading}
            rows={6}
            maxLength={500}
            className={`
              w-full px-4 py-3 rounded-xl transition-all duration-200 resize-none
              bg-white/10 border text-white placeholder-white/50
              focus:outline-none focus:ring-2 focus:ring-white/30 focus:bg-white/15
              disabled:opacity-50 disabled:cursor-not-allowed
              ${
                errors.description
                  ? "border-red-400 bg-red-500/10"
                  : "border-white/20 hover:border-white/30"
              }
            `}
          />
          {errors.description && (
            <p className="mt-2 text-red-300 text-sm flex items-center">
              <span className="mr-1">⚠️</span>
              {errors.description}
            </p>
          )}
        </div>

        {/* Quick Insert Common Reasons */}
        <div className="bg-white/5 p-4 rounded-xl">
          <h4 className="text-white font-medium mb-3 flex items-center">
            <span className="mr-2">⚡</span>
            Quick Insert Common Visit Reasons:
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {commonVisitReasons.map((reason) => (
              <button
                key={reason}
                type="button"
                onClick={() => insertCommonReason(reason)}
                disabled={loading}
                className="text-left p-2 text-sm bg-white/10 hover:bg-white/20 text-white/80 hover:text-white rounded-lg transition-colors disabled:opacity-50"
              >
                {reason}
              </button>
            ))}
          </div>
          <p className="text-white/60 text-xs mt-2">
            Click any reason above to add it to your description
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex space-x-2">
        <button
          type="button"
          onClick={() =>
            setForm((prev) => ({ ...prev, visitDate: getTodayDate() }))
          }
          disabled={loading}
          className="px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg text-sm transition-colors disabled:opacity-50"
        >
          📅 Today
        </button>
        <button
          type="button"
          onClick={() => {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            setForm((prev) => ({
              ...prev,
              visitDate: tomorrow.toISOString().split("T")[0],
            }));
          }}
          disabled={loading}
          className="px-3 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-300 rounded-lg text-sm transition-colors disabled:opacity-50"
        >
          ➡️ Tomorrow
        </button>
        <button
          type="button"
          onClick={() => {
            const nextWeek = new Date();
            nextWeek.setDate(nextWeek.getDate() + 7);
            setForm((prev) => ({
              ...prev,
              visitDate: nextWeek.toISOString().split("T")[0],
            }));
          }}
          disabled={loading}
          className="px-3 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 rounded-lg text-sm transition-colors disabled:opacity-50"
        >
          📆 Next Week
        </button>
      </div>

      {/* Form Actions */}
      <div className="flex space-x-4 pt-4 border-t border-white/20">
        <button
          type="submit"
          disabled={loading || !form.visitDate || !form.description}
          className={`
            flex-1 btn-primary flex items-center justify-center space-x-2
            disabled:opacity-50 disabled:cursor-not-allowed
            ${loading ? "animate-pulse" : ""}
          `}
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Processing...</span>
            </>
          ) : (
            <>
              <span>{visit ? "💾" : "📋"}</span>
              <span>{visit ? "Update Visit" : "Schedule Visit"}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            if (visit) {
              setForm({
                visitDate: visit.visitDate || "",
                description: visit.description || "",
              });
            } else {
              setForm({
                visitDate: "",
                description: "",
              });
            }
            setErrors({});
          }}
          disabled={loading}
          className="px-6 py-3 rounded-xl font-semibold text-white/70 hover:text-white border border-white/20 hover:border-white/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          🔄 Reset
        </button>
      </div>

      {/* Form Help Text */}
      <div className="text-white/60 text-sm bg-white/5 p-4 rounded-xl">
        <p className="flex items-center mb-2">
          <span className="mr-2">💡</span>
          <strong>Visit Recording Tips:</strong>
        </p>
        <ul className="list-disc list-inside space-y-1 ml-6">
          <li>Include specific symptoms, behaviors, or concerns observed</li>
          <li>Note any treatments, medications, or procedures performed</li>
          <li>Record follow-up instructions or recommendations</li>
          <li>Use the quick insert buttons for common visit types</li>
          <li>
            Be as detailed as possible for better medical history tracking
          </li>
        </ul>
      </div>
    </form>
  );
};

export default VisitForm;
