import { generatePKCECodes } from "./pkce";
import { oauthConfig } from "./oauthConfig";

export async function loginWithOAuth(): Promise<void> {
  const { codeVerifier, codeChallenge } = await generatePKCECodes();

  sessionStorage.setItem("pkce_verifier", codeVerifier);

  const params =
    "?response_type=code" +
    "&client_id=" + encodeURIComponent(oauthConfig.clientId) +
    "&redirect_uri=" + encodeURIComponent(oauthConfig.redirectUri) +
    "&scope=" + encodeURIComponent(oauthConfig.scopes.join(" ")) +
    "&code_challenge=" + encodeURIComponent(codeChallenge) +
    "&code_challenge_method=S256";

  window.location.href = oauthConfig.authorizeUrl + params;
}
