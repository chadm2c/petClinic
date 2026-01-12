import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { oauthConfig } from "./oauthConfig";

export const OAuthCallback: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    console.log("OAuthCallback: Starting token exchange");
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    if (!code) {
      console.error("OAuthCallback: No authorization code found");
      return;
    }

    console.log(
      "OAuthCallback: Authorization code received",
      code.substring(0, 10) + "...",
    );

    const verifier = sessionStorage.getItem("pkce_verifier");
    if (!verifier) {
      console.error("OAuthCallback: Missing PKCE verifier");
      return;
    }

    console.log("OAuthCallback: PKCE verifier found");

    const body =
      "grant_type=authorization_code" +
      "&code=" +
      encodeURIComponent(code) +
      "&redirect_uri=" +
      encodeURIComponent(oauthConfig.redirectUri) +
      "&client_id=" +
      encodeURIComponent(oauthConfig.clientId) +
      "&code_verifier=" +
      encodeURIComponent(verifier);

    console.log("OAuthCallback: Making token request to", oauthConfig.tokenUrl);

    fetch(oauthConfig.tokenUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body,
    })
      .then((res) => {
        console.log("OAuthCallback: Token response status", res.status);
        return res.json();
      })
      .then((data) => {
        console.log(
          "OAuthCallback: Token response received",
          !!data.access_token,
        );
        if (!data.access_token) {
          console.error("OAuthCallback: Token response invalid", data);
          return;
        }
        console.log("OAuthCallback: Calling login with token");
        login(data.access_token);
        console.log("OAuthCallback: Navigating to dashboard");
        navigate("/", { replace: true });
      })
      .catch((error) => {
        console.error("OAuthCallback: Token exchange failed", error);
      });
  }, [login, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="glass p-8 text-center">
        <div className="text-4xl mb-4">🔐</div>
        <h2 className="text-xl font-bold text-white mb-2">Authenticating...</h2>
        <p className="text-white/70">Processing your login credentials</p>
      </div>
    </div>
  );
};
