import { useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowLeft, FaArrowRight, FaEnvelope, FaHeadset, FaLock } from "react-icons/fa";
import "./AuthFlow.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSent(true);
  };

  return (
    <main className="auth-flow-page">
      <section className="auth-flow-aside">
        <Link className="auth-flow-brand" to="/login"><span className="auth-flow-brand-icon"><FaHeadset /></span>SUPPORT<strong>HUB</strong></Link>
        <div className="auth-flow-copy">
          <span>ACCOUNT RECOVERY</span>
          <h1>Get back to the conversations that matter.</h1>
          <p>We will help you securely regain access to your SUPPORTHUB workspace.</p>
        </div>
      </section>

      <section className="auth-flow-panel">
        <div className="auth-flow-card">
          <Link className="auth-back-link" to="/login"><FaArrowLeft /> Back to sign in</Link>
          <div className="auth-flow-icon"><FaLock /></div>
          <h2>Forgot your password?</h2>
          <p className="auth-flow-subtitle">Enter the email connected to your account and we will send recovery instructions.</p>

          {!sent ? (
            <form className="auth-flow-form" onSubmit={handleSubmit}>
              <label>
                Account email
                <div className="auth-flow-input"><FaEnvelope /><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" required /></div>
              </label>
              <button className="auth-flow-submit" type="submit">Send recovery instructions <FaArrowRight /></button>
            </form>
          ) : (
            <div className="auth-success" role="status">
              <strong>Check your inbox.</strong>
              <span>Recovery instructions have been prepared for {email}.</span>
              <Link to="/login">Return to sign in <FaArrowRight /></Link>
            </div>
          )}

          <div className="auth-requirements">
            <h3>What you need</h3>
            <ul>
              <li>Use the email address registered with SUPPORTHUB.</li>
              <li>Check your inbox and spam folder for the recovery message.</li>
              <li>Choose a new password with at least 8 characters.</li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}

export default ForgotPassword;
