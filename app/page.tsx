"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

// ─── JWT Auth Panel ───────────────────────────────────────────────────────────

type AuthMode = "login" | "register";
type AuthState = "idle" | "loading" | "success" | "error";

function base64url(obj: object) {
  return btoa(JSON.stringify(obj))
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function mockJWT(email: string): string {
  const header = base64url({ alg: "HS256", typ: "JWT" });
  const payload = base64url({
    sub: email,
    name: email.split("@")[0],
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
    role: "customer",
  });
  const sig = base64url({ mock: true });
  return `${header}.${payload}.${sig}`;
}

function decodePayload(token: string) {
  try {
    const [, payload] = token.split(".");
    return JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
  } catch {
    return null;
  }
}

function JWTAuthPanel() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<AuthState>("idle");
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [decoded, setDecoded] = useState<Record<string, unknown> | null>(null);
  const [showToken, setShowToken] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Email and password are required."); return; }
    if (mode === "register" && !name) { setError("Name is required."); return; }

    setStatus("loading");
    setTimeout(() => {
      const jwt = mockJWT(email);
      setToken(jwt);
      setDecoded(decodePayload(jwt));
      setStatus("success");
    }, 900);
  }

  function handleLogout() {
    setToken(null);
    setDecoded(null);
    setStatus("idle");
    setEmail("");
    setPassword("");
    setName("");
    setShowToken(false);
  }

  if (status === "success" && token && decoded) {
    return (
      <div className="authPanel">
        <div className="authSuccess">
          <div className="authSuccessIcon">✓</div>
          <h3>Welcome, {String(decoded.name)}!</h3>
          <p className="authSubtitle">Authenticated via JWT · Role: <span className="authBadge">{String(decoded.role)}</span></p>

          <div className="tokenSection">
            <div className="tokenHeader">
              <span>JWT Token</span>
              <button className="toggleTokenBtn" onClick={() => setShowToken(v => !v)}>
                {showToken ? "Hide" : "Reveal"}
              </button>
            </div>
            {showToken && (
              <div className="tokenBox">
                <span className="tokenPart tokenHeader_">{token.split(".")[0]}</span>
                <span className="tokenDot">.</span>
                <span className="tokenPart tokenPayload">{token.split(".")[1]}</span>
                <span className="tokenDot">.</span>
                <span className="tokenPart tokenSig">{token.split(".")[2]}</span>
              </div>
            )}
          </div>

          <div className="payloadGrid">
            {Object.entries(decoded).map(([k, v]) => (
              <div key={k} className="payloadRow">
                <span className="payloadKey">{k}</span>
                <span className="payloadVal">{String(v)}</span>
              </div>
            ))}
          </div>

          <button className="logoutBtn" onClick={handleLogout}>Sign Out</button>
        </div>
      </div>
    );
  }

  return (
    <div className="authPanel">
      <div className="authTabs">
        <button
          className={`authTab ${mode === "login" ? "authTabActive" : ""}`}
          onClick={() => { setMode("login"); setError(""); }}
        >Sign In</button>
        <button
          className={`authTab ${mode === "register" ? "authTabActive" : ""}`}
          onClick={() => { setMode("register"); setError(""); }}
        >Register</button>
      </div>

      <form className="authForm" onSubmit={handleSubmit}>
        {mode === "register" && (
          <div className="authField">
            <label>Full Name</label>
            <input
              type="text"
              placeholder="John Doe"
              value={name}
              onChange={e => setName(e.target.value)}
              className="authInput"
            />
          </div>
        )}
        <div className="authField">
          <label>Email</label>
          <input
            type="email"
            placeholder="you@cozycafe.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="authInput"
          />
        </div>
        <div className="authField">
          <label>Password</label>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="authInput"
          />
        </div>

        {error && <p className="authError">{error}</p>}

        <button type="submit" className="authSubmitBtn" disabled={status === "loading"}>
          {status === "loading" ? (
            <span className="authSpinner">●</span>
          ) : (
            mode === "login" ? "Sign In & Get Token" : "Create Account"
          )}
        </button>
      </form>

      <p className="authNote">
        🔐 Demo only · Token is generated client-side via mock HS256
      </p>
    </div>
  );
}

// ─── Nav Links config ─────────────────────────────────────────────────────────

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Users", href: "/user" },
  { label: "Parva", href: "/user/parva" },
  { label: "Profile", href: "/user/[username]" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  const [showAuth, setShowAuth] = useState(false);

  return (
    <main className="hero">
      <nav className="navbar">
        <div className="logo">
          <span className="coffee">☕</span>
          <div>
            <h2>COZY</h2>
            <h2>CAFE</h2>
          </div>
        </div>

        <ul className="navLinks">
          {NAV_LINKS.map(({ label, href }) => (
            <li key={href}>
              <Link href={href} className="navLink">{label}</Link>
            </li>
          ))}
        </ul>

        <button className="purchaseBtn" onClick={() => setShowAuth(v => !v)}>
          {showAuth ? "Close Auth" : "Sign In"}
        </button>
      </nav>

      {/* JWT Auth Drawer */}
      {showAuth && (
        <div className="authDrawer">
          <div className="authDrawerInner">
            <h2 className="authTitle">☕ Cozy Cafe Auth</h2>
            <p className="authSubtitle">JWT-powered authentication demo</p>
            <JWTAuthPanel />
          </div>
        </div>
      )}

      <section className="heroContent">
        <div className="leftContent">
          <h1>
            Savor The
            <br />
            Craft Of Fine
            <br />
            Coffee
          </h1>

          <p>
            Experience The Rich And Bold Flavors Of Our
            Exquisite Coffee Blends, Crafted To Awaken
            Your Senses And Start Your Day Right
          </p>

          <button className="orderBtn">
            Order Now
          </button>

          <div className="stats">
            <div>
              <h2>50+</h2>
              <span>ITEM OF COFFEE</span>
            </div>
            <div>
              <h2>20+</h2>
              <span>Order Running</span>
            </div>
            <div>
              <h2>2k+</h2>
              <span>Happy Customer</span>
            </div>
          </div>
        </div>

        <div className="imageWrapper">
          <Image
            src="/coffee.png"
            alt="Coffee"
            fill
            priority
            className="coffeeImage"
          />
        </div>
      </section>
    </main>
  );
}