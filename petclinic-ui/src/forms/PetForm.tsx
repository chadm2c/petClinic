import React, { useState, useEffect } from "react";
import { useAuth } from "../auth/AuthContext";

interface Props {
  ownerId: number;
  pet?: any;
  onSuccess: () => void;
}

interface FormData {
  name: string;
  type: string;
  birthDate: string;
}

interface FormErrors {
  name?: string;
  type?: string;
  birthDate?: string;
}

const PetForm: React.FC<Props> = ({ ownerId, pet, onSuccess }) => {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const [form, setForm] = useState<FormData>({
    name: "",
    type: "",
    birthDate: "",
  });

  // Populate form when editing
  useEffect(() => {
    if (pet) {
      setForm({
        name: pet.name || "",
        type: pet.type || "",
        birthDate: pet.birthDate || "",
      });
    }
  }, [pet]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Required field validation
    if (!form.name.trim()) {
      newErrors.name = "Pet name is required";
    } else if (form.name.length < 2) {
      newErrors.name = "Pet name must be at least 2 characters";
    }

    if (!form.type.trim()) {
      newErrors.type = "Pet type is required";
    } else if (form.type.length < 2) {
      newErrors.type = "Pet type must be at least 2 characters";
    }

    if (!form.birthDate.trim()) {
      newErrors.birthDate = "Birth date is required";
    } else {
      const birthDate = new Date(form.birthDate);
      const today = new Date();
      if (birthDate > today) {
        newErrors.birthDate = "Birth date cannot be in the future";
      }
      // Check if birth date is not too far in the past (100 years)
      const hundredYearsAgo = new Date();
      hundredYearsAgo.setFullYear(today.getFullYear() - 100);
      if (birthDate < hundredYearsAgo) {
        newErrors.birthDate = "Please enter a valid birth date";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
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
      const method = pet ? "PUT" : "POST";
      const url = pet
        ? `http://localhost:8080/pets/${pet.id}`
        : "http://localhost:8080/pets";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...form, ownerId }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          errorText || `Failed to ${pet ? "update" : "create"} pet`,
        );
      }

      onSuccess();
    } catch (error) {
      console.error("Form submission error:", error);
      alert(
        `Error ${pet ? "updating" : "creating"} pet: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    } finally {
      setLoading(false);
    }
  };

  const commonPetTypes = [
    "Dog",
    "Cat",
    "Bird",
    "Rabbit",
    "Hamster",
    "Guinea Pig",
    "Fish",
    "Turtle",
    "Snake",
    "Lizard",
    "Other",
  ];

  return (
    <form onSubmit={handleSubmit} className="max-w-xl w-full mx-auto space-y-6">
      <div className="space-y-4">
        {/* Pet Name */}
        <div>
          <label className="block text-white font-medium mb-2">
            Pet Name
            <span className="text-red-300 ml-1">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter pet's name"
            disabled={loading}
            className={`
              w-full px-4 py-3 rounded-xl transition-all duration-200
              bg-white/10 border text-white placeholder-white/50
              focus:outline-none focus:ring-2 focus:ring-white/30 focus:bg-white/15
              disabled:opacity-50 disabled:cursor-not-allowed
              ${
                errors.name
                  ? "border-red-400 bg-red-500/10"
                  : "border-white/20 hover:border-white/30"
              }
            `}
          />
          {errors.name && (
            <p className="mt-2 text-red-300 text-sm flex items-center">
              <span className="mr-1">⚠️</span>
              {errors.name}
            </p>
          )}
        </div>

        {/* Pet Type */}
        <div>
          <label className="block text-white font-medium mb-2">
            Pet Type
            <span className="text-red-300 ml-1">*</span>
          </label>
          <select
            name="type"
            value={form.type}
            onChange={handleChange}
            disabled={loading}
            className={`
              w-full px-4 py-3 rounded-xl transition-all duration-200
              bg-white/10 border text-white
              focus:outline-none focus:ring-2 focus:ring-white/30 focus:bg-white/15
              disabled:opacity-50 disabled:cursor-not-allowed
              ${
                errors.type
                  ? "border-red-400 bg-red-500/10"
                  : "border-white/20 hover:border-white/30"
              }
            `}
          >
            <option value="" className="bg-gray-800">
              Select pet type...
            </option>
            {commonPetTypes.map((type) => (
              <option key={type} value={type} className="bg-gray-800">
                {type}
              </option>
            ))}
          </select>
          {errors.type && (
            <p className="mt-2 text-red-300 text-sm flex items-center">
              <span className="mr-1">⚠️</span>
              {errors.type}
            </p>
          )}
        </div>

        {/* Custom type input if "Other" is selected */}
        {form.type === "Other" && (
          <div>
            <label className="block text-white font-medium mb-2">
              Custom Pet Type
              <span className="text-red-300 ml-1">*</span>
            </label>
            <input
              type="text"
              name="type"
              value={form.type === "Other" ? "" : form.type}
              onChange={handleChange}
              placeholder="Enter custom pet type"
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30"
            />
          </div>
        )}

        {/* Birth Date */}
        <div>
          <label className="block text-white font-medium mb-2">
            Birth Date
            <span className="text-red-300 ml-1">*</span>
          </label>
          <input
            type="date"
            name="birthDate"
            value={form.birthDate}
            onChange={handleChange}
            disabled={loading}
            max={new Date().toISOString().split("T")[0]} // Prevent future dates
            className={`
              w-full px-4 py-3 rounded-xl transition-all duration-200
              bg-white/10 border text-white
              focus:outline-none focus:ring-2 focus:ring-white/30 focus:bg-white/15
              disabled:opacity-50 disabled:cursor-not-allowed
              ${
                errors.birthDate
                  ? "border-red-400 bg-red-500/10"
                  : "border-white/20 hover:border-white/30"
              }
            `}
          />
          {errors.birthDate && (
            <p className="mt-2 text-red-300 text-sm flex items-center">
              <span className="mr-1">⚠️</span>
              {errors.birthDate}
            </p>
          )}
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex space-x-4 pt-4 border-t border-white/20">
        <button
          type="submit"
          disabled={loading}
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
              <span>{pet ? "💾" : "🐾"}</span>
              <span>{pet ? "Update Pet" : "Add Pet"}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            if (pet) {
              setForm({
                name: pet.name || "",
                type: pet.type || "",
                birthDate: pet.birthDate || "",
              });
            } else {
              setForm({
                name: "",
                type: "",
                birthDate: "",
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
          <strong>Tips:</strong>
        </p>
        <ul className="list-disc list-inside space-y-1 ml-6">
          <li>All fields marked with * are required</li>
          <li>Choose the most appropriate type from the dropdown</li>
          <li>Birth date cannot be in the future</li>
          <li>
            If your pet type isn't listed, select "Other" to enter a custom type
          </li>
        </ul>
      </div>
    </form>
  );
};

export default PetForm;
