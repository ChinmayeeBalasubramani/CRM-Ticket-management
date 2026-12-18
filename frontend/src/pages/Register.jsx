import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import {
  FaArrowRight,
  FaCheck,
  FaCheckCircle,
  FaHeadset,
  FaEnvelope,
  FaEye,
  FaLock,
  FaPhone,
  FaUser,
} from "react-icons/fa";
import "./Register.css";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  const updateField = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    setError("");
  };

  const handleRegister = async (event) => {
  event.preventDefault();

  if (form.password.length < 8) {
    setError("Password must be at least 8 characters.");
    return;
  }

  if (!/[A-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
    setError("Password must include one uppercase letter and one number.");
    return;
  }

  if (form.password !== form.confirmPassword) {
    setError("Passwords do not match.");
    return;
  }

  setSubmitting(true);
  setError("");

  try {
    const response = await API.post("/auth/register", {
      name: form.name,
      email: form.email,
      phone: form.phone || undefined,
      password: form.password,
    });

    console.log("Registration response:", response.data);

    setRegistrationSuccess(true);

    window.setTimeout(() => {
      navigate("/login");
    }, 1600);
  } catch (registrationError) {
    console.error("Registration error:", registrationError);

    setError(
      registrationError.response?.data?.message ||
        "Unable to connect to the server. Please try again."
    );
  } finally {
    setSubmitting(false);
  }
};

  return (
    <main className="register-page">
      <section className="register-intro">
        <Link className="register-brand" to="/login">
          <span className="register-brand-icon"><FaHeadset /></span>
          <span>SUPPORT<strong>HUB</strong></span>
        </Link>

        <div className="register-intro-copy">
          <span className="register-kicker">YOUR SUPPORT WORKSPACE</span>
          <h1>Start building better customer relationships.</h1>
          <p>Bring conversations, tickets, and your team together in one calm workspace.</p>

          <ul className="register-benefits">
            <li><FaCheck /> Organize every customer conversation</li>
            <li><FaCheck /> Give your team a shared view of support</li>
            <li><FaCheck /> Turn every interaction into insight</li>
          </ul>
        </div>
      </section>

      <section className="register-panel">
        <div className={`register-card ${registrationSuccess ? "register-success-state" : ""}`}>
          {registrationSuccess && (
            <div className="register-success-message" role="status">
              <FaCheckCircle />
              <strong>Registration successful</strong>
              <span>Your SUPPORTHUB workspace is ready.</span>
            </div>
          )}

          <div className="register-card-heading">
            <span className="register-card-icon"><FaUser /></span>
            <div>
              <p className="register-eyebrow">SUPPORTHUB ACCOUNT</p>
              <h2>Create your account</h2>
            </div>
          </div>

          <p className="register-subtitle">Set up your workspace in less than a minute.</p>

          <form className="register-form" onSubmit={handleRegister}>
            <label className="register-field">
              <span>Full name</span>
              <div className="register-input">
                <FaUser />
                <input name="name" value={form.name} onChange={updateField} placeholder="Alex Morgan" required />
              </div>
            </label>

            <label className="register-field">
              <span>Email address</span>
              <div className="register-input">
                <FaEnvelope />
                <input type="email" name="email" value={form.email} onChange={updateField} placeholder="you@company.com" required />
              </div>
            </label>

            <label className="register-field">
              <span>Phone <small>optional</small></span>
              <div className="register-input">
                <FaPhone />
                <input type="tel" name="phone" value={form.phone} onChange={updateField} placeholder="+1 555 000 0000" />
              </div>
            </label>

            <label className="register-field">
              <span>Password</span>
              <div className="register-input">
                <FaLock />
                <input type={showPassword ? "text" : "password"} name="password" value={form.password} onChange={updateField} placeholder="At least 8 characters" minLength="8" required />
                <button type="button" className="register-password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label="Toggle password visibility"><FaEye /></button>
              </div>
              <small className="register-hint">Use at least 8 characters, one uppercase letter, and one number.</small>
            </label>

            <label className="register-field">
              <span>Confirm password</span>
              <div className="register-input">
                <FaLock />
                <input type={showConfirmPassword ? "text" : "password"} name="confirmPassword" value={form.confirmPassword} onChange={updateField} placeholder="Repeat your password" minLength="8" required />
                <button type="button" className="register-password-toggle" onClick={() => setShowConfirmPassword((visible) => !visible)} aria-label="Toggle password visibility"><FaEye /></button>
              </div>
            </label>

            {error && <p className="register-error" role="alert">{error}</p>}

            <button className="register-submit" type="submit" disabled={submitting}>
              <span>{submitting ? "Creating account..." : "Create account"}</span>
              {!submitting && <FaArrowRight />}
            </button>
          </form>

          <p className="register-footer">Already have an account? <Link to="/login">Sign in <FaArrowRight /></Link></p>
        </div>
      </section>
    </main>
  );
}

export default Register;
