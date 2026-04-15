"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function TwoFactor() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleVerify = async () => {
    setLoading(true);
    setError("");

    const { error } = await authClient.twoFactor.verifyTotp({
      code,
      trustDevice: true, // optional
    });

    if (error) {
      setError(error?.message || "An unexpected error occurred");
    } else {
      // 🎉 sign-in is now complete
      router.push("/dashboard");
    }

    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-6">
      <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow">
        <h1 className="text-xl font-semibold mb-4">
          Two-Factor Authentication
        </h1>

        <p className="text-sm text-gray-600 mb-4">
          Enter the 6-digit code from your authenticator app.
        </p>

        {error && <p className="text-red-600 mb-2">{error}</p>}

        <input
          type="text"
          placeholder="123456"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full border rounded px-3 py-2 mb-4 text-sm"
        />

        <button
          onClick={handleVerify}
          disabled={loading}
          className="w-full rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Verify
        </button>
      </div>
    </div>
  );
}
