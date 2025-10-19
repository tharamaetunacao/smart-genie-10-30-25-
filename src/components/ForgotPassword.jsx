// ForgotPassword.jsx
import React, { useState } from "react";
import { supabase } from "../supabaseClient"; // make sure your supabaseClient is correctly configured
import { useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    if (!email) {
      setMessage("Please enter your email address.");
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`, // redirect after reset
      });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Password reset email sent! Check your inbox.");
      }
    } catch (err) {
      setMessage("Something went wrong. Please try again.");
    }

    setLoading(false);
  };

  return (
    <div className="forgot-password-container" style={containerStyle}>
      <h2>Forgot Password</h2>
      <form onSubmit={handleResetPassword} style={formStyle}>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
        />
        <button type="submit" style={buttonStyle} disabled={loading}>
          {loading ? "Sending..." : "Send Reset Email"}
        </button>
      </form>
      {message && <p style={messageStyle}>{message}</p>}
      <p
        style={{ cursor: "pointer", color: "blue", marginTop: "1rem" }}
        onClick={() => navigate("/login")}
      >
        Back to Login
      </p>
    </div>
  );
}

// Inline styles (you can replace with CSS if you prefer)
const containerStyle = {
  maxWidth: "400px",
  margin: "50px auto",
  padding: "30px",
  border: "1px solid #ccc",
  borderRadius: "10px",
  textAlign: "center",
  boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
};

const formStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "15px",
};

const inputStyle = {
  padding: "10px",
  fontSize: "16px",
  borderRadius: "5px",
  border: "1px solid #ccc",
};

const buttonStyle = {
  padding: "10px",
  fontSize: "16px",
  borderRadius: "5px",
  border: "none",
  backgroundColor: "#4CAF50",
  color: "white",
  cursor: "pointer",
};

const messageStyle = {
  marginTop: "10px",
  color: "red",
};
