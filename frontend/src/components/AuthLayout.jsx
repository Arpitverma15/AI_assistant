import { Link } from "react-router-dom";
import GoogleSignInButton from "./GoogleSignInButton";
import EarthCanvas from "../pages/Earth";

export default function AuthLayout({
  title,
  subtitle,
  error,
  loading,
  googleText,
  onGoogleCredential,
  switchPrompt,
  switchLinkText,
  switchTo,
  children,
}) {
  return (
    <div className="min-h-screen w-full relative flex flex-col justify-between bg-neutral-950 overflow-x-hidden">
      {/* Campus Background with Neutral Dark Overlay */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          src="/campus-bg.png"
          alt="Campus Background"
          className="w-full h-full object-cover scale-105 filter blur-[2px] brightness-[0.6] contrast-[1.05]"
        />
        <div className="absolute inset-0 bg-black/60" />
      </div>

      {/* Header - Clean Typography without Harsh Gradients */}
      <header className="w-full pt-10 pb-2 text-center z-20 animate-fade-in px-4 max-w-4xl mx-auto">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
          Welcome to <span className="text-indigo-400">RankUp</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-300 mt-2 font-normal max-w-xl mx-auto leading-relaxed">
          Turn your study notes into live multiplayer quiz battles. Challenge your peers and rank up.
        </p>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-6xl mx-auto flex-1 flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-8 lg:gap-14 px-6 lg:px-8 py-6 z-10 my-auto">
        {/* Auth Panel (Left) - Structured SaaS Card */}
        <div className="w-full lg:w-[420px] max-w-md bg-slate-900/90 border border-slate-800 rounded-2xl p-7 sm:p-8 shadow-xl shadow-black/40 backdrop-blur-md animate-fade-in">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-white tracking-tight">{title}</h2>
            <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
          </div>

          {error && (
            <div className="mb-5 bg-red-950/40 border border-red-800/50 text-red-300 text-xs rounded-lg px-3.5 py-2.5">
              {error}
            </div>
          )}

          {!import.meta.env.VITE_GOOGLE_CLIENT_ID && (
            <div className="mb-5 bg-amber-950/40 border border-amber-800/40 text-amber-300 text-xs rounded-lg px-3.5 py-2.5">
              <strong>Note:</strong> Google Client ID not detected in `.env`.
            </div>
          )}

          {children}

          <div className="relative my-6 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800" />
            </div>
            <span className="relative bg-slate-900 px-3 text-xs text-slate-500 uppercase tracking-wider font-medium">Or continue with</span>
          </div>

          <GoogleSignInButton
            text={googleText}
            disabled={loading}
            onCredential={onGoogleCredential}
          />

          <p className="text-center text-xs text-slate-400">
            {switchPrompt}{" "}
            <Link to={switchTo} className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
              {switchLinkText}
            </Link>
          </p>
        </div>

        {/* Proportioned Rotating Earth (Right) */}
        <div className="w-full lg:w-1/2 flex items-center justify-center">
          <div className="w-full h-[380px] sm:h-[450px] lg:h-[520px] cursor-grab active:cursor-grabbing">
            <EarthCanvas />
          </div>
        </div>
      </main>
    </div>
  );
}
