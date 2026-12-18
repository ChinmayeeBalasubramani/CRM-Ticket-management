import { Link, useParams } from "react-router-dom";
import { FaArrowLeft, FaArrowRight, FaCheck, FaGoogle, FaHeadset, FaMicrosoft } from "react-icons/fa";
import "./AuthFlow.css";

function SocialLogin() {
  const { provider = "google" } = useParams();
  const isMicrosoft = provider.toLowerCase() === "microsoft";
  const providerName = isMicrosoft ? "Microsoft" : "Google";
  const ProviderIcon = isMicrosoft ? FaMicrosoft : FaGoogle;

  return (
    <main className="auth-flow-page">
      <section className="auth-flow-aside social-aside">
        <Link className="auth-flow-brand" to="/login"><span className="auth-flow-brand-icon"><FaHeadset /></span>SUPPORT<strong>HUB</strong></Link>
        <div className="auth-flow-copy">
          <span>CONNECTED SIGN IN</span>
          <h1>Use the account you already trust.</h1>
          <p>Choose a secure provider to continue to your SUPPORTHUB workspace.</p>
        </div>
      </section>

      <section className="auth-flow-panel">
        <div className="auth-flow-card">
          <Link className="auth-back-link" to="/login"><FaArrowLeft /> Back to sign in</Link>
          <div className={`auth-flow-icon provider-icon ${isMicrosoft ? "microsoft" : "google"}`}><ProviderIcon /></div>
          <h2>Continue with {providerName}</h2>
          <p className="auth-flow-subtitle">Before continuing, make sure the account meets these requirements.</p>

          <div className="auth-requirements provider-requirements">
            <h3>Requirements</h3>
            <ul>
              <li><FaCheck /> An active {providerName} account</li>
              <li><FaCheck /> Permission to share your name and email</li>
              <li><FaCheck /> Access to the account verification prompt</li>
            </ul>
          </div>

          <p className="auth-notice">Provider authentication is not configured in this local build yet. Connect the OAuth credentials to enable this sign-in method.</p>
          <Link className="auth-flow-submit auth-flow-link-button" to="/login">Choose another sign-in method <FaArrowRight /></Link>
        </div>
      </section>
    </main>
  );
}

export default SocialLogin;
