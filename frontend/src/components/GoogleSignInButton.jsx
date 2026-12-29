import { useEffect, useRef, useState } from "react";

const GSI_SCRIPT_SRC = "https://accounts.google.com/gsi/client";
const FALLBACK_CLIENT_ID = "1234567890-mockclientid.apps.googleusercontent.com";
const POLL_INTERVAL_MS = 100;
const LOAD_TIMEOUT_MS = 8000;

export default function GoogleSignInButton({
  text = "signin_with",
  disabled = false,
  onCredential,
}) {
  const buttonRef = useRef(null);
  const onCredentialRef = useRef(onCredential);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    onCredentialRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    let cancelled = false;
    let pollId = null;
    let timeoutId = null;

    const cleanup = () => {
      if (pollId) clearInterval(pollId);
      if (timeoutId) clearTimeout(timeoutId);
      if (scriptEl) {
        scriptEl.removeEventListener("load", tryRender);
        scriptEl.removeEventListener("error", handleScriptError);
      }
    };

    const tryRender = () => {
      if (cancelled || !buttonRef.current || !window.google?.accounts?.id) {
        return false;
      }

      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || FALLBACK_CLIENT_ID;
      const containerWidth = Math.floor(buttonRef.current.getBoundingClientRect().width) || 320;
      const width = String(Math.max(200, Math.min(containerWidth, 400)));

      buttonRef.current.innerHTML = "";
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => onCredentialRef.current?.(response.credential),
      });
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: "filled_blue",
        size: "large",
        width,
        text,
        shape: "rectangular",
      });

      setStatus("ready");
      cleanup();
      return true;
    };

    const handleScriptError = () => {
      if (!cancelled) {
        setStatus("error");
        cleanup();
      }
    };

    const scriptEl = document.querySelector(`script[src="${GSI_SCRIPT_SRC}"]`);

    if (!tryRender()) {
      if (window.__gsiLoadFailed) {
        setStatus("error");
        return () => {
          cancelled = true;
        };
      }
      if (scriptEl) {
        scriptEl.addEventListener("load", tryRender);
        scriptEl.addEventListener("error", handleScriptError);
      }
      pollId = setInterval(tryRender, POLL_INTERVAL_MS);
      timeoutId = setTimeout(() => {
        if (!cancelled && !tryRender()) {
          setStatus("error");
          cleanup();
        }
      }, LOAD_TIMEOUT_MS);
    }

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [text]);

  return (
    <div
      className={`relative mb-6 flex justify-center transition-opacity ${
        disabled ? "opacity-50 pointer-events-none" : ""
      }`}
    >
      <div
        ref={buttonRef}
        className={`w-full flex justify-center ${status === "error" ? "hidden" : ""}`}
        style={{ minHeight: "40px" }}
      />
      {status === "loading" && (
        <div className="absolute inset-0 flex items-center justify-center rounded border border-slate-800 bg-slate-950/60 text-xs text-slate-400">
          Loading Google Sign-In...
        </div>
      )}
      {status === "error" && (
        <div className="w-full rounded-lg border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-center text-xs text-slate-400">
          Google Sign-In couldn&apos;t load. Check your connection or ad blocker, or continue with email.
        </div>
      )}
    </div>
  );
}
