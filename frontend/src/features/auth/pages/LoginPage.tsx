import StudentDashboard from "../../student/pages/StudentDashboard";
import { useState } from
 "react";
import RegisterPage from "./RegisterPage";

import {
  Leaf,
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";

interface LoginPageProps {
  onBack: () => void;
}

export default function LoginPage({ onBack }: LoginPageProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [role, setRole] = useState("Student");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (role === "Student") {
      setLoggedIn(true);
    } else {
      alert(`${role} dashboard will be available soon!`);
    }
  };

  if (loggedIn) {
    return <StudentDashboard onLogout={() => setLoggedIn(false)} />;
  }

  if (showRegister) {
    return (
      <RegisterPage
        onBack={onBack}
        onLogin={() => setShowRegister(false)}
      />
    );
  }

  return (
    <div className="login-page">
      <button className="login-back" onClick={onBack}>
        <ArrowLeft size={18} /> Back to Home
      </button>

      <div className="login-container">
        <div className="login-brand">
          <div className="brand-icon">
            <Leaf size={25} />
          </div>
          <span>
            Nourish<span className="brand-highlight">Net</span>
          </span>
        </div>

        <div className="login-heading">
          <span className="section-label">WELCOME BACK</span>
          <h1>Login to your<br />account.</h1>
          <p>Access your personalized NourishNet workspace.</p>
        </div>

        <div className="role-selector">
          {["Student", "Mess Admin", "Super Admin"].map((item) => (
            <button
              key={item}
              className={role === item ? "role-option selected" : "role-option"}
              onClick={() => setRole(item)}
              type="button"
            >
              {item}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>

          <div className="input-wrapper">
            <Mail size={18} />
            <input
              type="email"
              placeholder="Enter your email address"
              required
            />
          </div>

          <label>Password</label>

          <div className="input-wrapper">
            <Lock size={18} />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="login-options">
            <label className="remember-option">
              <input type="checkbox" />
              Remember me
            </label>

            <a href="#forgot">Forgot password?</a>
          </div>

          <button type="submit" className="primary-button login-submit">
            Sign In <ArrowRight size={18} />
          </button>
        </form>

        <div className="login-security">
          <ShieldCheck size={17} />
          <span>Your account information stays protected.</span>
        </div>

        <p className="login-footer">
          New to NourishNet?{" "}
          <button
            type="button"
            className="register-login-link"
            onClick={() => setShowRegister(true)}
          >
            Create Account
          </button>
        </p>
      </div>
    </div>
  );
}