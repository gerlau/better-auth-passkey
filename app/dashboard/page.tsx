"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

type Passkey = {
  id: string;
  name: string;
  createdAt?: string; // always string for state
};

export default function Dashboard() {
  const router = useRouter();
  const [session, setSession] = useState<{ userName: string; userId: string } | null>(null);
  const [passkeys, setPasskeys] = useState<Passkey[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState<boolean | null>(null);
  const [qrUri, setQrUri] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState("");
  const [password, setPassword] = useState("");
  const [twoFactorLoading, setTwoFactorLoading] = useState(false);

  // Fetch session on mount
  useEffect(() => {
    const fetchSession = async () => {
      const { data, error } = await authClient.getSession();
      if (error || !data) {
        setSession(null);
      } else {
        setSession({ userName: data.user.name, userId: data.session.userId });
        setTwoFactorEnabled(Boolean(data.user.twoFactorEnabled));
      }
    };
    fetchSession();
  }, []);

  // Fetch user's passkeys
  const fetchPasskeys = async () => {
    setLoading(true);
    const { data, error } = await authClient.passkey.listUserPasskeys();
    if (!error && data) {
      // Normalize createdAt to string
      setPasskeys(
        data.map(pk => ({
          id: pk.id,
          name: pk.name || "Unnamed Passkey",
          createdAt: pk.createdAt ? pk.createdAt.toISOString() : undefined,
        }))
      );
    } else if (error) {
      setErrorMessage(error?.message || "An unexpected error occurred");
    }
    setLoading(false);
  };

  useEffect(() => {
    if (session) fetchPasskeys();
  }, [session]);

  // Add a new passkey
  const handleAddPasskey = async () => {
    setLoading(true);
    const { data, error } = await authClient.passkey.addPasskey({
      name: `passkey-${Date.now()}`,
      authenticatorAttachment: "cross-platform",
    });
    if (!error && data) {
      setPasskeys(prev => [
        ...prev,
        {
          id: data.id,
          name: data.name || "Unnamed Passkey",
          createdAt: data.createdAt?.toISOString(),
        },
      ]);
    } else if (error) {
      setErrorMessage(error?.message || "An unexpected error occurred");
    }
    setLoading(false);
  };

  // Delete a passkey
  const handleDeletePasskey = async (id: string) => {
    setLoading(true);
    const { error } = await authClient.passkey.deletePasskey({ id });
    if (!error) {
      setPasskeys(prev => prev.filter(pk => pk.id !== id));
    } else {
      setErrorMessage(error?.message || "An unexpected error occurred");
    }
    setLoading(false);
  };

  // Enable 2FA
  const handleEnable2FA = async () => {
      setTwoFactorLoading(true);
      setErrorMessage("");

      const { data, error } = await authClient.twoFactor.enable({
        password,
      });

      if (error) {
        setErrorMessage(error?.message || "An unexpected error occurred");
      } else {
        setQrUri(data.totpURI);
      }

      setTwoFactorLoading(false);
    };

    // Verify 2FA
    const handleVerify2FA = async () => {
    setTwoFactorLoading(true);
    setErrorMessage("");

    const { error } = await authClient.twoFactor.verifyTotp({
      code: totpCode,
      trustDevice: true,
    });

    if (error) {
      setErrorMessage(error?.message || "An unexpected error occurred");
    } else {
      setTwoFactorEnabled(true);
      setQrUri(null);
      setTotpCode("");
      setPassword("");
    }

    setTwoFactorLoading(false);
  };

  // Disable 2FA
  const handleDisable2FA = async () => {
    setTwoFactorLoading(true);
    setErrorMessage("");

    const { error } = await authClient.twoFactor.disable({
      password,
    });

    if (error) {
      setErrorMessage(error?.message || "An unexpected error occurred");
    } else {
      setTwoFactorEnabled(false);
      setPassword("");
    }

    setTwoFactorLoading(false);
  };

  // Sign out
  const handleSignOut = async () => {
    await authClient.signOut({
        fetchOptions: {
            onSuccess: () => {
                router.push("/authentication");
            },
        },  
    });
    setSession(null);
  };

  if (!session) return <p>Loading session...</p>;

  return (
    <div className="flex min-h-screen items-start justify-center bg-gray-100 p-6">
    <div className="w-full max-w-4xl rounded-xl bg-white p-6 shadow">
      <div className="flex flex-col md:flex-row gap-6">
                  
        {/* LEFT SIDE */}  
        <div className="md:w-1/3 border rounded-lg p-4">
          <h2 className="text-xl font-semibold mb-2">
            Hello, {session.userName}
          </h2>
          <p className="text-sm text-gray-700 mb-4">
            User ID: {session.userId}
            <br />
            Status: logged in   
          </p>
          <button
            onClick={handleSignOut}
            className="w-full rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
          Log out
          </button>
        </div>

        {/* RIGHT SIDE */}
        <div className="md:w-2/3 border rounded-lg p-4">
                  
          {/* PASSKEY MANAGEMENT */}
          <section>
            <h3 className="text-lg font-semibold mb-3">Your Passkeys</h3>
            <button
              onClick={handleAddPasskey}
              className="mb-4 rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
            >
              Add Passkey
            </button>

            {loading && <p>Loading...</p>}
            {errorMessage && (
              <p className="text-red-600 mb-2">{errorMessage}</p>
            )}

            {passkeys.length === 0 && !loading ? (
              <p className="text-gray-500">No passkeys yet.</p>
            ) : (
              <ul className="space-y-2">
                {passkeys.map(pk => (
                  <li
                    key={pk.id}
                    className="flex justify-between items-center border rounded px-3 py-2"
                    >
                    <span className="text-sm">
                      {pk.name}{" "}
                      <span className="text-gray-500">
                      ({pk.createdAt
                        ? new Date(pk.createdAt).toLocaleString()
                        : "unknown"})
                      </span>
                    </span>
                    <button
                      onClick={() => handleDeletePasskey(pk.id)}
                      className="rounded bg-red-500 px-2 py-1 text-white hover:bg-red-600 text-xs"
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
          
          {/* 2FA MANAGEMENT */}
          <section>
            <hr className="my-6" />
            <h3 className="text-lg font-semibold mb-3">
              Two-Factor Authentication
            </h3>
            <p className="text-sm mb-3">
              Status:{" "}
              
              <span className={twoFactorEnabled ? "text-green-600" : "text-red-600"}>
              {twoFactorEnabled ? "Enabled" : "Disabled"}
              </span>
            </p>

            {errorMessage && (
              
            <p className="text-red-600 mb-2">{errorMessage}</p>
            )}

            {/* ENABLE FLOW */}
            {!twoFactorEnabled && !qrUri && (
              
            <div className="space-y-2">
              <input
                type="password"
                placeholder="Confirm password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border rounded px-3 py-2 text-sm"
              />
              <button
                onClick={handleEnable2FA}
                disabled={twoFactorLoading}
                className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
              >
                Enable 2FA
              </button>
            </div>
            )}

            {/* QR + VERIFY */}
            {qrUri && (
              
            <div className="space-y-3">
              <p className="text-sm">
                Scan this QR code with Google Authenticator, Authy, etc.
              </p>
              <div className="bg-white p-3 inline-block">
                <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(qrUri)}`}
                alt="2FA QR Code"
                />
              </div>
              <input
                type="text"
                placeholder="6-digit code"
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                className="w-full border rounded px-3 py-2 text-sm"
              />
              <button
                onClick={handleVerify2FA}
                className="rounded bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700"
              >
                Verify & Enable
              </button>
            </div>
            )}

            {/* DISABLE FLOW */}
            {twoFactorEnabled && (
              
            <div className="space-y-2">
              <input
                type="password"
                placeholder="Confirm password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border rounded px-3 py-2 text-sm"
              />
              <button
                onClick={handleDisable2FA}
                className="rounded bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
              >
                Disable 2FA
              </button>
            </div>
            )}
          </section>
        </div>
      </div>
    </div>
  </div>
  );
}
