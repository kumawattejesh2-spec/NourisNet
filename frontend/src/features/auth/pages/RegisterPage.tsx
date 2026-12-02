import { useState } from "react";
import {
  Leaf,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";

interface RegisterPageProps {
  onBack: () => void;
  onLogin: () => void;
}

export default function RegisterPage({
  onBack,
  onLogin,
}: RegisterPageProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("Student");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    alert("Registration form is ready. Backend connection is coming next!");
  };

  return (
    <div className="login-page">

      <button className="login-back" onClick={onBack}>
        <ArrowLeft size={18} /> Back
      </button>

      <div className="login-container register-container">

        <div className="login-brand">
          <div className="brand-icon">
            <Leaf size={25} />
          </div>
          <span>
            Nourish<span className="brand-highlight">Net</span>
          </span>
        </div>

        <div className="login-heading">
          <span className="section-label">JOIN NOURISHNET</span>
          <h1>Create your<br />account.</h1>
          <p>Get started with a smarter campus dining experience.</p>
        </div>

        <div className="role-selector">
          {["Student", "Mess Admin", "Super Admin"].map((item) => (
            <button
              key={item}
              type="button"
              className={role === item ? "role-option selected" : "role-option"}
              onClick={() => setRole(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>

          <label>Full Name</label>
          <div className="input-wrapper">
            <User size={18} />
            <input
              type="text"
              placeholder="Enter your full name"
              required
            />
          </div>

          <label>Email Address</label>
          <div className="input-wrapper">
            <Mail size={18} />
            <input
              type="email"
              placeholder="Enter your email"
              required
            />
          </div>

          {role === "Student" && (
            <>
              <label>Student ID</label>
              <div className="input-wrapper">
                <User size={18} />
                <input
                  type="text"
                  placeholder="Enter your student ID"
                  required
                />
              </div>
            </>
          )}

          <label>Password</label>
          <div className="input-wrapper">
            <Lock size={18} />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              minLength={8}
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

          <button type="submit" className="primary-button login-submit">
            Create Account <ArrowRight size={18} />
          </button>

        </form>

        <div className="login-security">
          <ShieldCheck size={17} />
          <span>Your information stays protected.</span>
        </div>

        <p className="login-footer">
          Already have an account?{" "}
          <button type="button" className="register-login-link" onClick={onLogin}>
            Sign In
          </button>
        </p>

      </div>
    </div>
  );
}