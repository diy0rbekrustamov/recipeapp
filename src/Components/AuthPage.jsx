import { useState } from "react";
import {
  ChefHat,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Utensils,
  CheckCircle2,
  AlertCircle,
  KeyRound,
} from "lucide-react";
import {
  loginWithEmail,
  registerWithEmail,
  loginWithGoogle,
  sendPasswordReset,
} from "../firebase-config";
import { toast } from "react-toastify";

const AuthPage = ({ onAuthSuccess }) => {
  const [mode, setMode] = useState("login"); // 'login' | 'register' | 'forgot'
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const getFriendlyErrorMessage = (code) => {
    switch (code) {
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Invalid email or password. Please check your credentials and try again.";
      case "auth/email-already-in-use":
        return "An account with this email already exists. Please switch to Sign In.";
      case "auth/weak-password":
        return "Password is too weak. It must be at least 6 characters long.";
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/popup-closed-by-user":
        return "Google sign-in popup was closed. Please try again.";
      case "auth/network-request-failed":
        return "Network connection error. Please check your internet connection.";
      default:
        return "An authentication error occurred. Please verify your information and try again.";
    }
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!email || !email.includes("@")) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (mode === "forgot") {
      try {
        setIsLoading(true);
        await sendPasswordReset(email.trim());
        toast.success("Password reset link has been sent to your email!");
        setMode("login");
      } catch (err) {
        setErrorMessage(getFriendlyErrorMessage(err.code));
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (!password || password.length < 6) {
      setErrorMessage("Password must be at least 6 characters long.");
      return;
    }

    if (mode === "register") {
      if (!displayName.trim()) {
        setErrorMessage("Please enter your name.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage("Passwords do not match.");
        return;
      }
    }

    try {
      setIsLoading(true);
      let user;
      if (mode === "register") {
        user = await registerWithEmail(email.trim(), password, displayName.trim());
        toast.success(`Welcome, ${user.displayName || "Chef"}! 🎉 Your personal cookbook is ready.`);
      } else {
        user = await loginWithEmail(email.trim(), password);
        toast.success(`Welcome back! Loading your recipes... 🍳`);
      }
      if (onAuthSuccess) onAuthSuccess(user);
    } catch (err) {
      console.error("Auth error:", err);
      setErrorMessage(getFriendlyErrorMessage(err.code));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage("");
    try {
      setIsLoading(true);
      const user = await loginWithGoogle();
      toast.success(`Signed in as ${user.displayName || user.email} ✨`);
      if (onAuthSuccess) onAuthSuccess(user);
    } catch (err) {
      console.error("Google login error:", err);
      setErrorMessage(getFriendlyErrorMessage(err.code));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-amber-50/90 via-orange-50/50 to-amber-100/70 flex items-center justify-center p-3.5 sm:p-6 lg:p-8 font-sans selection:bg-amber-500 selection:text-white overflow-x-hidden">
      {/* Decorative background blurs */}
      <div className="fixed top-12 left-12 w-64 sm:w-72 h-64 sm:h-72 bg-amber-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-12 right-12 w-64 sm:w-80 h-64 sm:h-80 bg-orange-400/15 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10 my-auto">
        {/* Brand / Logo Header */}
        <div className="text-center mb-5 sm:mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-3xl bg-gradient-to-tr from-amber-600 to-orange-500 text-white shadow-xl shadow-amber-500/25 mb-2.5 sm:mb-3 border-2 border-white">
            <ChefHat className="w-8 h-8 sm:w-9 sm:h-9 stroke-[2.2]" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Recipe Book
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium px-4">
            Your personal culinary sanctuary & recipe organizer
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl p-5 sm:p-8 shadow-2xl shadow-amber-950/10 border border-amber-100 backdrop-blur-sm">
          {/* Tab Switcher (Sign In / Register) */}
          {mode !== "forgot" && (
            <div className="flex p-1 bg-amber-50/80 rounded-2xl mb-5 sm:mb-6 border border-amber-200/60">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setErrorMessage("");
                }}
                className={`flex-1 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all ${
                  mode === "login"
                    ? "bg-white text-amber-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setErrorMessage("");
                }}
                className={`flex-1 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all ${
                  mode === "register"
                    ? "bg-white text-amber-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {/* Forgot Password Header */}
          {mode === "forgot" && (
            <div className="mb-5 text-center">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-2">
                <KeyRound className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Reset Password
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter your email address and we will send you a reset link
              </p>
            </div>
          )}

          {/* Google Sign-in Button */}
          {mode !== "forgot" && (
            <>
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-2xl border border-slate-200 hover:border-amber-400 bg-white hover:bg-amber-50/40 text-slate-700 text-xs sm:text-sm font-bold transition-all shadow-xs active:scale-[0.98] disabled:opacity-50 min-h-[44px]"
              >
                <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="relative my-4 sm:my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200/80" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 text-slate-400 font-medium">
                    or continue with email
                  </span>
                </div>
              </div>
            </>
          )}

          {/* Error Banner */}
          {errorMessage && (
            <div className="mb-4 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2 animate-fade-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span className="font-medium leading-relaxed">{errorMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleEmailAuth} className="space-y-3 sm:space-y-3.5">
            {mode === "register" && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name (Display Name)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Alex Chef"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all min-h-[44px]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="chef@example.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all min-h-[44px]"
                />
              </div>
            </div>

            {mode !== "forgot" && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Password
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode("forgot");
                        setErrorMessage("");
                      }}
                      className="text-[11px] font-bold text-amber-700 hover:text-amber-800 transition-colors"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all min-h-[44px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors min-h-[44px] px-2"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {mode === "register" && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all min-h-[44px]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 active:scale-[0.98] text-white text-xs sm:text-sm font-bold shadow-lg shadow-amber-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-60 min-h-[44px]"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>
                    {mode === "login"
                      ? "Sign In"
                      : mode === "register"
                      ? "Create Account"
                      : "Send Reset Link"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Forgot mode back button */}
          {mode === "forgot" && (
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMessage("");
              }}
              className="w-full mt-3 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors text-center min-h-[44px] flex items-center justify-center"
            >
              ← Back to Sign In
            </button>
          )}
        </div>

        {/* Security badge footer */}
        <div className="flex items-center justify-center gap-2 mt-5 sm:mt-6 text-xs text-slate-500 font-medium text-center px-4">
          <Utensils className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
          <span>Each chef&apos;s recipes are private and securely synced to Firestore</span>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
