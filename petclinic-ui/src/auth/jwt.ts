export interface DecodedJwt {
  sub: string;
  roles?: string[];
  scope?: string[] | string;
  exp: number;
}

function base64UrlDecode(input: string): string {
  input = input.replace(/-/g, "+").replace(/_/g, "/");
  while (input.length % 4) {
    input += "=";
  }
  return decodeURIComponent(
    atob(input)
      .split("")
      .map(function (c) {
        return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
      })
      .join("")
  );
}

export function decodeJwt(token: string): DecodedJwt {
  const payload = token.split(".")[1];
  const decoded = base64UrlDecode(payload);
  return JSON.parse(decoded);
}
