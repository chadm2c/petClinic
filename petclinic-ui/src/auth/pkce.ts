export function base64UrlEncode(buffer: ArrayBuffer): string {
  var bytes = new Uint8Array(buffer);
  var binary = "";
  for (var i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function sha256(plain: string): Promise<ArrayBuffer> {
  var encoder = new TextEncoder();
  var data = encoder.encode(plain);
  return crypto.subtle.digest("SHA-256", data);
}

export async function generatePKCECodes(): Promise<{
  codeVerifier: string;
  codeChallenge: string;
}> {
  var random = crypto.getRandomValues(new Uint8Array(32));
  var verifier = base64UrlEncode(random.buffer);
  var hashed = await sha256(verifier);
  var challenge = base64UrlEncode(hashed);

  return {
    codeVerifier: verifier,
    codeChallenge: challenge,
  };
}
