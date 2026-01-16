import React, { useState, useEffect } from "react";
import { useAuth } from "../auth/AuthContext";

interface Props {
  owner?: any;
  onSuccess: () => void;
}

interface FormData {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  email: string;
  phone: string;
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  address?: string;
  city?: string;
  email?: string;
  phone?: string;
}

const OwnerForm: React.FC<Props> = ({ owner, onSuccess }) => {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const [form, setForm] = useState<FormData>({
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    email: "",
    phone: "",
  });

  // Populate form when editing
  useEffect(() => {
    if (owner) {
      setForm({
        firstName: owner.firstName || "",
        lastName: owner.lastName || "",
        address: owner.address || "",
        city: owner.city || "",
        email: owner.email || "",
        phone: owner.phone || "",
      });
    }
  }, [owner]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Required field validation
    if (!form.firstName.trim()) {
      newErrors.firstName = "First name is required";
    } else if (form.firstName.length < 2) {
      newErrors.firstName = "First name must be at least 2 characters";
    }

    if (!form.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    } else if (form.lastName.length < 2) {
      newErrors.lastName = "Last name must be at least 2 characters";
    }

    if (!form.address.trim()) {
      newErrors.address = "Address is required";
    }

    if (!form.city.trim()) {
      newErrors.city = "City is required";
    }

    if (!form.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!form.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^[\d\s\-\+\(\)]+$/.test(form.phone)) {
      newErrors.phone = "Please enter a valid phone number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      const method = owner ? "PUT" : "POST";
      const url = owner
        ? `http://localhost:8080/owners/${owner.id}`
        : "http://localhost:8080/owners";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          errorText || `Failed to ${owner ? "update" : "create"} owner`,
        );
      }

      onSuccess();
    } catch (error) {
      console.error("Form submission error:", error);
      alert(
        `Error ${owner ? "updating" : "creating"} owner: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    } finally {
      setLoading(false);
    }
  };

  const formFields = [
    {
      name: "firstName",
      label: "First Name",
      type: "text",
      placeholder: "Enter first name",
    },
    {
      name: "lastName",
      label: "Last Name",
      type: "text",
      placeholder: "Enter last name",
    },
    {
      name: "email",
      label: "Email",
      type: "email",
      placeholder: "Enter email address",
    },
    {
      name: "phone",
      label: "Phone",
      type: "tel",
      placeholder: "Enter phone number",
    },
    {
      name: "address",
      label: "Address",
      type: "text",
      placeholder: "Enter street address",
    },
    { name: "city", label: "City", type: "text", placeholder: "Enter city" },
  ];

  return (
    <form onSubmit={handleSubmit} className="max-w-xl w-full mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {formFields.map((field) => (
          <div
            key={field.name}
            className={field.name === "address" ? "md:col-span-2" : ""}
          >
            <label className="block text-white font-medium mb-2">
              {field.label}
              <span className="text-red-300 ml-1">*</span>
            </label>
            <input
              type={field.type}
              name={field.name}
              value={form[field.name as keyof FormData]}
              onChange={handleChange}
              placeholder={field.placeholder}
              disabled={loading}
              className={`
                w-full px-4 py-3 rounded-xl transition-all duration-200
                bg-white/10 border text-white placeholder-white/50
                focus:outline-none focus:ring-2 focus:ring-white/30 focus:bg-white/15
                disabled:opacity-50 disabled:cursor-not-allowed
                ${
                  errors[field.name as keyof FormErrors]
                    ? "border-red-400 bg-red-500/10"
                    : "border-white/20 hover:border-white/30"
                }
              `}
            />
            {errors[field.name as keyof FormErrors] && (
              <p className="mt-2 text-red-300 text-sm flex items-center">
                <span className="mr-1">⚠️</span>
                {errors[field.name as keyof FormErrors]}
              </p>
            )}
          </div>
        ))}
      </div>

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
              <span>{owner ? "💾" : "➕"}</span>
              <span>{owner ? "Update Owner" : "Create Owner"}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            if (owner) {
              setForm({
                firstName: owner.firstName || "",
                lastName: owner.lastName || "",
                address: owner.address || "",
                city: owner.city || "",
                email: owner.email || "",
                phone: owner.phone || "",
              });
            } else {
              setForm({
                firstName: "",
                lastName: "",
                address: "",
                city: "",
                email: "",
                phone: "",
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
          <li>Email must be in valid format (e.g., user@example.com)</li>
          <li>Phone number can include spaces, dashes, and parentheses</li>
        </ul>
      </div>
    </form>
  );
};

export default OwnerForm;
