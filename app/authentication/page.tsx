"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function Authentication() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(true);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [passkeyLoading, setPasskeyLoading] = useState(false);

  // Auto-dismiss messages after 5 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      if (isSignUp) {
        // Client-side signup
        await authClient.signUp.email(
          {
            name: formData.name,
            email: formData.email,
            password: formData.password,
            callbackURL: "/dashboard", // redirect after signup
          },
          {
            onSuccess: () => {
              setSuccessMessage("Account created successfully!");
              setFormData({ name: "", email: "", password: "" });
              setIsSignUp(false); // switch to login
            },
            onError: (ctx) => {
              setErrorMessage(ctx.error.message);
            },
          }
        );
      } else {
        // Client-side signin
        await authClient.signIn.email(
          {
            email: formData.email,
            password: formData.password,
            callbackURL: "/dashboard",
          },
          {
            onSuccess: (ctx) => {
                router.push("/dashboard");
            },
            onError: (ctx) => {
              setErrorMessage(ctx.error.message);
            },
          }
        );
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasskeySignIn = async () => {
    if (passkeyLoading) return;

    setPasskeyLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await authClient.signIn.passkey({
        autoFill: false,
        fetchOptions: {
          onSuccess() {
            router.push("/dashboard");
          },
          onError(context) {
            setErrorMessage(
              context.error?.message || "Passkey authentication failed."
            );
          }
        }
      });
    } catch (err: any) {
      setErrorMessage(err?.message || "Unexpected passkey error.");
    } finally {
      setPasskeyLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md rounded-xl bg-white dark:bg-gray-800 p-6 shadow">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-900 dark:text-white">
          {isSignUp ? "Sign Up" : "Sign In"}
        </h2>

        {/* Success message */}
        {successMessage && (
          <div className="mb-4 flex items-center justify-between rounded border-l-4 border-yellow-400 bg-yellow-100 p-3 text-yellow-800">
            <span>{successMessage}</span>
            <button onClick={() => setSuccessMessage("")} className="ml-2 font-bold">
              ✕
            </button>
          </div>
        )}

        {/* Error message */}
        {errorMessage && (
          <div className="mb-4 flex items-center justify-between rounded border-l-4 border-red-400 bg-red-100 p-3 text-red-800">
            <span>{errorMessage}</span>
            <button onClick={() => setErrorMessage("")} className="ml-2 font-bold">
              ✕
            </button>
          </div>
        )}

        {/* PASSKEY SIGN IN */}
        {!isSignUp && (
          <>
            <button
              type="button"
              onClick={handlePasskeySignIn}
              disabled={passkeyLoading}
              className="mb-4 flex w-full items-center justify-center gap-2 rounded-md bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50"
            >
              {passkeyLoading ? "Waiting for passkey…" : "🔐 Sign in with Passkey"}
            </button>

            <div className="mb-4 flex items-center">
              <div className="flex-grow border-t border-gray-300 dark:border-gray-600" />
              <span className="mx-2 text-xs text-gray-500">OR</span>
              <div className="flex-grow border-t border-gray-300 dark:border-gray-600" />
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isSignUp && (
            <input
              type="text"
              name="name"
              placeholder="Name"
              value={formData.name}
              onChange={handleChange}
              className="input"
              required
            />
          )}

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            className="input"
            autoComplete="username webauthn"
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="input"
            autoComplete="current-password webauthn"
            required
          />

          {!isSignUp && (
            <a href="#" className="text-xs text-blue-600 hover:underline">
              Forgot password?
            </a>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`btn ${isSignUp ? "btn-green" : "btn-blue"}`}
          >
            {loading ? "Processing..." : isSignUp ? "Sign Up" : "Log In"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
          {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-blue-600 font-medium hover:underline"
          >
            {isSignUp ? "Sign In" : "Sign Up"}
          </button>
        </p>
      </div>

      <style jsx>{`
        .input {
          width: 100%;
          padding: 0.5rem;
          border-radius: 0.5rem;
          border: 1px solid #ccc;
          background-color: white;
          color: black;
        }
        .input:focus {
          outline: none;
          border-color: #3b82f6;
        }
        .btn {
          width: 100%;
          padding: 0.5rem;
          border-radius: 0.5rem;
          font-weight: 500;
          color: white;
        }
        .btn-green {
          background-color: #16a34a;
        }
        .btn-green:hover {
          background-color: #15803d;
        }
        .btn-blue {
          background-color: #2563eb;
        }
        .btn-blue:hover {
          background-color: #1d4ed8;
        }
      `}</style>
    </div>
  );
}
