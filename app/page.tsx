"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

type AuthMode = "login" | "signup";

export default function Home() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");

  const isLogin = mode === "login";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("This preview isn't connected to an account service yet.");
  }

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setNotice("");
  }

  return (
    <main className="auth-page">
      <section className="welcome-panel" aria-label="Welcome to Tinda">
        <Link className="brand" href="/" aria-label="Tinda home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path
                d="M7 14.5h18l-1.6 12H8.6L7 14.5Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M11.5 14.5v-3a4.5 4.5 0 0 1 9 0v3M12 20.5c2.4 2.2 5.6 2.2 8 0"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M21.5 7.5c2.8 0 4.7 1.4 5 4-2.8.1-4.7-1.3-5-4Z"
                fill="currentColor"
              />
            </svg>
          </span>
          <span>tinda</span>
        </Link>

        <div className="welcome-copy">
          <span className="eyebrow">A GOOD PLACE TO BEGIN</span>
          <h1>Find your next favorite thing.</h1>
          <p>
            A little more of what you love, and a lot closer to home. Welcome
            to a marketplace that feels like your own.
          </p>
        </div>

        <div className="welcome-art" aria-hidden="true">
          <div className="art-sun" />
          <div className="art-leaf art-leaf-one" />
          <div className="art-leaf art-leaf-two" />
          <div className="art-stem" />
          <div className="art-ground" />
          <div className="art-note">
            <span className="note-dot" />
            <span>Good things grow together</span>
          </div>
        </div>

        <p className="welcome-caption">A little closer to what you love.</p>
      </section>

      <section className="form-panel" aria-label="Account access">
        <div className="mobile-brand">
          <Link className="brand" href="/" aria-label="Tinda home">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <path
                  d="M7 14.5h18l-1.6 12H8.6L7 14.5Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M11.5 14.5v-3a4.5 4.5 0 0 1 9 0v3M12 20.5c2.4 2.2 5.6 2.2 8 0"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M21.5 7.5c2.8 0 4.7 1.4 5 4-2.8.1-4.7-1.3-5-4Z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <span>tinda</span>
          </Link>
        </div>

        <div className="auth-content">
          <div className="auth-heading">
            <span className="eyebrow">YOUR LITTLE CORNER OF TINDA</span>
            <h2>{isLogin ? "Welcome back" : "Come on in"}</h2>
            <p>
              {isLogin
                ? "Sign in to pick up right where you left off."
                : "Create an account and find something lovely."}
            </p>
          </div>

          <div className="mode-switch" role="group" aria-label="Account type">
            <button
              type="button"
              className={isLogin ? "mode-option is-active" : "mode-option"}
              aria-pressed={isLogin}
              onClick={() => switchMode("login")}
            >
              Sign in
            </button>
            <button
              type="button"
              className={!isLogin ? "mode-option is-active" : "mode-option"}
              aria-pressed={!isLogin}
              onClick={() => switchMode("signup")}
            >
              Create account
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="field">
                <label htmlFor="name">Your name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="What should we call you?"
                  autoComplete="name"
                  required
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="password">Password</label>
                {isLogin && (
                  <span className="field-hint">At least 8 characters</span>
                )}
              </div>
              <div className="password-input">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  minLength={8}
                  required
                />
                <button
                  className="password-toggle"
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                      />
                      <path
                        d="M9.9 5.2A10.7 10.7 0 0 1 12 5c5.2 0 8.5 5 9 7-.2.7-1.2 2.4-2.9 3.9M6.2 6.3C4.2 7.7 3.2 9.7 3 12c.5 2 3.8 7 9 7 1.1 0 2.1-.2 3-.6"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M3 12s3.3-7 9-7 9 7 9 7-3.3 7-9 7-9-7-9-7Z"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinejoin="round"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r="2.5"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {isLogin && (
              <label className="remember-option">
                <input type="checkbox" name="remember" />
                <span>Keep me signed in</span>
              </label>
            )}

            <button className="submit-button" type="submit">
              {isLogin ? "Sign in to Tinda" : "Create my account"}
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M4 10h12m-5-5 5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <p className="form-notice" role="status" aria-live="polite">
              {notice}
            </p>
          </form>

          <p className="switch-prompt">
            {isLogin ? "New around here?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => switchMode(isLogin ? "signup" : "login")}
            >
              {isLogin ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>

        <p className="form-footer">Made with care, for good finds.</p>
      </section>
    </main>
  );
}
