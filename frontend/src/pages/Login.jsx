import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaHeadset,
  FaUsers,
  FaTicketAlt,
  FaUserFriends,
  FaChartBar,
  FaEnvelope,
  FaLock,
  FaEye,
  FaArrowRight,
  FaGoogle,
  FaMicrosoft,
  FaCheck,
  FaCheckCircle,
} from "react-icons/fa";

import API from "../api/axios";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  // ===============================
  // LOGIN STATES
  // ===============================

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loginSuccess, setLoginSuccess] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // ===============================
  // INFORMATION MODAL STATES
  // ===============================

  const [infoModal, setInfoModal] = useState(null);
  const [resetEmail, setResetEmail] = useState("");

  // ===============================
  // LOGIN
  // ===============================

  const handleLogin = async (e) => {
  e.preventDefault();

  setError("");
  setLoginSuccess(false);
  setSubmitting(true);

  try {
    const response = await API.post("/auth/login", {
      email: email.trim(),
      password: password,
    });

    console.log("Login response:", response.data);

    const token = response.data?.token;
    const user = response.data?.user;

    // Make sure backend returned login information
    if (!token || !user) {
      setError("Login information was not received from the server.");
      return;
    }

    console.log("Token received:", !!token);
    console.log("User received:", user);

    // Remove old login data first
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    // Save the new login information
    if (rememberMe) {
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      sessionStorage.setItem("token", token);
      sessionStorage.setItem("user", JSON.stringify(user));
    }

    // Verify that it was actually saved
    const savedToken =
      localStorage.getItem("token") ||
      sessionStorage.getItem("token");

    const savedUser =
      localStorage.getItem("user") ||
      sessionStorage.getItem("user");

    console.log("Saved token:", !!savedToken);
    console.log("Saved user:", savedUser);

    if (!savedToken || !savedUser) {
      setError("Login succeeded, but login information could not be saved.");
      return;
    }

    setLoginSuccess(true);

    window.setTimeout(() => {
      navigate("/dashboard");
    }, 1000);

  } catch (loginError) {
    console.error("Login error:", loginError);

    if (loginError.response) {
      setError(
        loginError.response.data?.message ||
          "Invalid email or password"
      );
    } else {
      setError(
        "Unable to connect to the server. Please make sure the backend is running."
      );
    }
  } finally {
    setSubmitting(false);
  }
};

  // ===============================
  // SOCIAL LOGIN
  // ===============================

  const handleSocialLogin = (provider) => {
    setInfoModal(provider);
  };

  // ===============================
  // FORGOT PASSWORD
  // ===============================

  const handleForgotPassword = () => {
    setInfoModal("forgot");
  };

  // ===============================
  // CLOSE MODAL
  // ===============================

  const closeModal = () => {
    setInfoModal(null);
    setResetEmail("");
  };

  return (
    <div className="crm-login">

      {/* =====================================
          LEFT SECTION
      ===================================== */}

      <section className="left-section">

        {/* BRAND */}

        <div className="brand">

          <div className="brand-logo">
            <FaHeadset />
          </div>

          <div className="brand-text">
            <h2>
              SUPPORT<span>HUB</span>
            </h2>

            <p>
              Customer care, organized.
            </p>
          </div>

        </div>


        {/* MAIN CONTENT */}

        <div className="left-content">

          <h1>

            <span className="headline-line">
              Turn Conversations
            </span>

            <span className="headline-line">
              into <strong>Lasting Relationships</strong>
            </span>

          </h1>


          <p className="description">
            Manage your customers, handle support tickets
            <br />
            and grow your business — all in one powerful platform.
          </p>


          {/* FEATURES */}

          <div className="feature-grid">

            {/* CUSTOMER */}

            <div className="feature-item">

              <div className="feature-icon customer-icon">
                <FaUsers />
              </div>

              <div>

                <h3>
                  Customer Management
                </h3>

                <p>
                  Keep track of your customers effortlessly
                </p>

              </div>

            </div>


            {/* TICKETING */}

            <div className="feature-item">

              <div className="feature-icon ticket-icon">
                <FaTicketAlt />
              </div>

              <div>

                <h3>
                  Ticketing System
                </h3>

                <p>
                  Resolve issues faster
                </p>

              </div>

            </div>


            {/* TEAM */}

            <div className="feature-item">

              <div className="feature-icon team-icon">
                <FaUserFriends />
              </div>

              <div>

                <h3>
                  Team Collaboration
                </h3>

                <p>
                  Work together, get more done
                </p>

              </div>

            </div>


            {/* REPORTS */}

            <div className="feature-item">

              <div className="feature-icon report-icon">
                <FaChartBar />
              </div>

              <div>

                <h3>
                  Reports & Insights
                </h3>

                <p>
                  Make smarter decisions
                </p>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================
          RIGHT LOGIN SECTION
      ===================================== */}

      <section className="right-section">

        <div
          className={`login-card ${
            loginSuccess ? "login-success-state" : ""
          }`}
        >

          {/* SUCCESS MESSAGE */}

          {loginSuccess && (
            <div
              className="login-success-message"
              role="status"
            >

              <FaCheckCircle />

              <strong>
                Login successful
              </strong>

              <span>
                Welcome back to SUPPORTHUB.
              </span>

            </div>
          )}


          {/* LOGIN ICON */}

          <div className="login-icon">
            <FaHeadset />
          </div>


          {/* TITLE */}

          <h2>
            Welcome Back
          </h2>

          <p className="login-description">
            Sign in to access your SUPPORTHUB account
            <br />
            and continue where you left off.
          </p>


          {/* FORM */}

          <form onSubmit={handleLogin}>

            {/* EMAIL */}

            <div className="form-group">

              <label>
                Email Address
              </label>

              <div className="input-container">

                <FaEnvelope />

                <input
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  required
                />

              </div>

            </div>


            {/* PASSWORD */}

            <div className="form-group">

              <label>
                Password
              </label>

              <div className="input-container">

                <FaLock />

                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  required
                />

                <button
                  type="button"
                  className="password-button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  <FaEye />
                </button>

              </div>

            </div>


            {/* ERROR MESSAGE */}

            {error && (
              <p
                className="login-error"
                role="alert"
              >
                {error}
              </p>
            )}


            {/* REMEMBER / FORGOT */}

            <div className="login-options">

              <label className="remember">

                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) =>
                    setRememberMe(e.target.checked)
                  }
                />

                <span className="custom-checkbox">
                  {rememberMe && <FaCheck />}
                </span>

                <span>
                  Remember me
                </span>

              </label>


              {/* FORGOT PASSWORD */}

              <button
                type="button"
                className="forgot-password"
                onClick={handleForgotPassword}
              >
                Forgot password?
              </button>

            </div>


            {/* SIGN IN */}

            <button
              type="submit"
              className="signin-button"
              disabled={submitting}
            >

              <span>
                {submitting
                  ? "Signing in..."
                  : "Sign In"}
              </span>

              {!submitting && <FaArrowRight />}

            </button>

          </form>


          {/* OR */}

          <div className="divider">

            <span></span>

            <p>
              or continue with
            </p>

            <span></span>

          </div>


          {/* SOCIAL LOGIN */}

          <div className="social-buttons">

            {/* GOOGLE */}

            <button
              type="button"
              className="social-button"
              onClick={() =>
                handleSocialLogin("Google")
              }
            >

              <FaGoogle />

              Continue with Google

            </button>


            {/* MICROSOFT */}

            <button
              type="button"
              className="social-button"
              onClick={() =>
                handleSocialLogin("Microsoft")
              }
            >

              <FaMicrosoft />

              Continue with Microsoft

            </button>

          </div>


          {/* REGISTER */}

          <div className="register-link">

            <span>
              Don't have an account?
            </span>

            <Link to="/register">

              Create your free account

              <FaArrowRight />

            </Link>

          </div>

        </div>

      </section>


      {/* =====================================
          INFORMATION MODAL
      ===================================== */}

      {infoModal && (

        <div
          className="info-modal-overlay"
          onClick={closeModal}
        >

          <div
            className="info-modal"
            onClick={(e) => e.stopPropagation()}
          >


            {/* =================================
                GOOGLE INFORMATION
            ================================= */}

            {infoModal === "Google" && (
              <>

                <div className="modal-icon google-modal-icon">
                  <FaGoogle />
                </div>

                <h2>
                  Continue with Google
                </h2>

                <p>
                  Sign in securely using your Google
                  account to access your SUPPORTHUB account.
                </p>

                <div className="modal-information">

                  <div>
                    <FaCheckCircle />
                    <span>
                      Quick and convenient sign-in
                    </span>
                  </div>

                  <div>
                    <FaCheckCircle />
                    <span>
                      Secure Google authentication
                    </span>
                  </div>

                  <div>
                    <FaCheckCircle />
                    <span>
                      Your SUPPORTHUB password is protected
                    </span>
                  </div>

                </div>

                <p className="setup-note">
                  Google authentication will be connected
                  to the CRM authentication system.
                </p>

                <button
                  type="button"
                  className="modal-close"
                  onClick={closeModal}
                >
                  Close
                </button>

              </>
            )}


            {/* =================================
                MICROSOFT INFORMATION
            ================================= */}

            {infoModal === "Microsoft" && (
              <>

                <div className="modal-icon microsoft-modal-icon">
                  <FaMicrosoft />
                </div>

                <h2>
                  Continue with Microsoft
                </h2>

                <p>
                  Sign in securely using your Microsoft
                  account to access your SUPPORTHUB
                  support workspace.
                </p>

                <div className="modal-information">

                  <div>
                    <FaCheckCircle />
                    <span>
                      Secure Microsoft authentication
                    </span>
                  </div>

                  <div>
                    <FaCheckCircle />
                    <span>
                      Easy access to your support account
                    </span>
                  </div>

                  <div>
                    <FaCheckCircle />
                    <span>
                      Suitable for business users
                    </span>
                  </div>

                </div>

                <p className="setup-note">
                  Microsoft authentication will be connected
                  during the authentication setup.
                </p>

                <button
                  type="button"
                  className="modal-close"
                  onClick={closeModal}
                >
                  Close
                </button>

              </>
            )}


            {/* =================================
                FORGOT PASSWORD
            ================================= */}

            {infoModal === "forgot" && (
              <>

                <div className="modal-icon forgot-modal-icon">
                  <FaLock />
                </div>

                <h2>
                  Forgot Password?
                </h2>

                <p>
                  Enter your registered email address
                  below. We will use it for the password
                  reset process.
                </p>

                <div className="reset-form">

                  <label>
                    Email Address
                  </label>

                  <input
                    type="email"
                    placeholder="you@company.com"
                    value={resetEmail}
                    onChange={(e) =>
                      setResetEmail(e.target.value)
                    }
                  />

                </div>

                <button
                  type="button"
                  className="reset-button"
                  onClick={() => {

                    if (!resetEmail.trim()) {
                      alert(
                        "Please enter your email address."
                      );
                      return;
                    }

                    alert(
                      "Password reset instructions will be sent to your registered email."
                    );

                    closeModal();
                  }}
                >
                  Send Reset Instructions
                </button>

                <button
                  type="button"
                  className="modal-cancel"
                  onClick={closeModal}
                >
                  Cancel
                </button>

              </>
            )}

          </div>

        </div>

      )}

    </div>
  );
}

export default Login;