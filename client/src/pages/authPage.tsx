import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";
import { loginFields, registerFields } from "../config/authFields.ts";
import api from "../services/api.ts";
import { authEndpoints } from "../services/endpoints.ts";

interface AuthPageProps {
  mode: "login" | "register";
}

type AuthFormData = {
  username?: string;
  email: string;
  password: string;
};

type AuthSuccessResponse = {
  message: string;
  data?: {
    accessToken?: string;
    refreshToken?: string;
  };
};

type AuthErrorResponse = {
  message?: string;
  error?: string | { message?: string } | Array<{ message?: string }>;
};

function getErrorMessage(error: unknown) {
  if (!isAxiosError<AuthErrorResponse>(error)) {
    return "Something went wrong. Please try again.";
  }

  const data = error.response?.data;

  if (Array.isArray(data?.error)) {
    const messages = data.error
      .map((issue) => issue.message)
      .filter(Boolean)
      .join(", ");

    if (messages) return messages;
  }

  if (typeof data?.message === "string") return data.message;
  if (typeof data?.error === "string") return data.error;
  if (
    data?.error &&
    !Array.isArray(data.error) &&
    typeof data.error === "object" &&
    typeof data.error.message === "string"
  ) {
    return data.error.message;
  }

  return "Something went wrong. Please try again.";
}

export default function AuthPage({ mode }: AuthPageProps) {
  const isLogin = mode === "login";
  const fields = isLogin ? loginFields : registerFields;
  const navigate = useNavigate();
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AuthFormData>({ mode: "onTouched" });

  const saveTokens = (response: AuthSuccessResponse) => {
    const accessToken = response.data?.accessToken;
    const refreshToken = response.data?.refreshToken;

    if (accessToken) localStorage.setItem("accessToken", accessToken);
    if (refreshToken) localStorage.setItem("refreshToken", refreshToken);
  };

  const onSubmit = async (data: AuthFormData) => {
    try {
      setIsSubmitting(true);
      setApiError(null);

      if (isLogin) {
        const response = await api.post<AuthSuccessResponse>(
          authEndpoints.signIn,
          {
            email: data.email,
            password: data.password,
          }
        );

        saveTokens(response.data);
      } else {
        await api.post(authEndpoints.signUp, {
          username: data.username,
          email: data.email,
          password: data.password,
        });

        const response = await api.post<AuthSuccessResponse>(
          authEndpoints.signIn,
          {
            email: data.email,
            password: data.password,
          }
        );

        saveTokens(response.data);
      }

      navigate("/dashboard");
    } catch (error) {
      setApiError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f5f7] px-4">
      <div className="flex w-full max-w-[820px] overflow-hidden rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.10)]">
        <div className="hidden w-[45%] shrink-0 flex-col items-center justify-center bg-teal-600 px-10 py-14 md:flex">
          <svg viewBox="0 0 48 48" fill="none" className="mb-5 h-14 w-14">
            <rect x="6" y="6" width="36" height="36" rx="8" fill="white" fillOpacity="0.15" stroke="white" strokeWidth="2" />
            <line x1="16" y1="32" x2="16" y2="24" stroke="white" strokeWidth="3" strokeLinecap="round" />
            <line x1="24" y1="32" x2="24" y2="16" stroke="white" strokeWidth="3" strokeLinecap="round" />
            <line x1="32" y1="32" x2="32" y2="20" stroke="white" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <h1 className="mb-2 text-[28px] font-bold tracking-tight text-white">Pulseboard</h1>

          <div className="mt-10 flex gap-2">
            <span className={`h-2 w-2 rounded-full bg-white ${isLogin ? "opacity-90" : "opacity-30"}`} />
            <span className={`h-2 w-2 rounded-full bg-white ${!isLogin ? "opacity-90" : "opacity-30"}`} />
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-center gap-3 bg-white px-10 py-12">
          <h2 className="mb-1 text-[22px] font-bold tracking-tight text-gray-900">
            {isLogin ? "Welcome back" : "Create an account"}
          </h2>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
            {apiError && (
              <div className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-500">
                {apiError}
              </div>
            )}

            {fields.map((field) => (
              <div key={field.name} className="flex flex-col gap-1.5">
                <label className="text-[12px] font-medium text-gray-600">{field.label}</label>
                <input
                  type={field.type}
                  placeholder={field.placeholder}
                  {...register(field.name as keyof AuthFormData, field.validation)}
                  className={[
                    "h-10 w-full rounded-xl border px-3 text-[13px] text-gray-800",
                    "bg-white placeholder-gray-300 outline-none transition-all",
                    errors[field.name as keyof AuthFormData]
                      ? "border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-50"
                      : "border-gray-200 focus:border-teal-400 focus:ring-2 focus:ring-teal-50",
                  ].join(" ")}
                />
                {errors[field.name as keyof AuthFormData] && (
                  <p className="text-[11px] text-red-400">
                    {errors[field.name as keyof AuthFormData]?.message as string}
                  </p>
                )}
              </div>
            ))}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 h-10 w-full rounded-xl bg-teal-600 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {isSubmitting ? "Please wait..." : isLogin ? "Login" : "Register"}
            </button>
          </form>

          <p className="mt-6 text-center text-[12px] text-gray-400">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <Link
              to={isLogin ? "/register" : "/login"}
              className="font-medium text-teal-600 hover:underline"
            >
              {isLogin ? "Register" : "Login"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
