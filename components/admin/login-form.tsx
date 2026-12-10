"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";

interface LoginFormProps {
  nextPath?: string;
}

export function AdminLoginForm({ nextPath }: LoginFormProps) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function syncCapsLock(event: KeyboardEvent<HTMLInputElement>) {
    setCapsLockOn(event.getModifierState("CapsLock"));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError("Username dan password wajib diisi sebelum melanjutkan.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error || "Kredensial tidak sesuai. Periksa kembali username dan password Anda.");
        setSubmitting(false);
        return;
      }

      const target =
        nextPath && nextPath.startsWith("/admin") && nextPath !== "/admin/login"
          ? nextPath
          : "/admin";
      router.push(target);
      router.refresh();
    } catch {
      setError("Koneksi ke server terputus. Periksa jaringan Anda lalu coba kembali.");
      setSubmitting(false);
    }
  }

  return (
    <form className="adm-login-form" onSubmit={handleSubmit} noValidate>
      {error ? (
        <div className="adm-login-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="adm-login-field">
        <label htmlFor="admin-username">Username</label>
        <input
          id="admin-username"
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          disabled={submitting}
          placeholder="Masukkan username pengurus"
        />
      </div>

      <div className="adm-login-field">
        <label htmlFor="admin-password">Password</label>
        <div className="adm-login-password-wrap">
          <input
            id="admin-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={syncCapsLock}
            onKeyUp={syncCapsLock}
            onBlur={() => setCapsLockOn(false)}
            disabled={submitting}
            placeholder="Masukkan password"
          />
          <button
            type="button"
            className="adm-login-pw-toggle"
            aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={submitting}
          >
            {showPassword ? (
              <EyeOff size={18} aria-hidden="true" />
            ) : (
              <Eye size={18} aria-hidden="true" />
            )}
          </button>
        </div>
        {capsLockOn ? (
          <p className="adm-login-capslock" role="status">
            Tombol Caps Lock sedang aktif pada papan ketik Anda.
          </p>
        ) : null}
      </div>

      <button type="submit" className="adm-login-submit" disabled={submitting}>
        {submitting ? (
          <>
            <Loader2 size={18} className="adm-spin" aria-hidden="true" />
            <span>Memverifikasi kredensial...</span>
          </>
        ) : (
          <span>Masuk ke Ruang Kendali</span>
        )}
      </button>
    </form>
  );
}
