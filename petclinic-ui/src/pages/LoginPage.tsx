import { loginWithOAuth } from "../auth/Login";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="glass w-full max-w-md p-8 text-center">
        <h1 className="text-3xl font-bold text-white mb-2">
          ✨⚕️🐾<br/>Yooo wassup <br/>
          PetClinic
        </h1>
        <p className="text-white/80 mb-8">
          Secure access to your workspace
        </p>

        <button
          onClick={loginWithOAuth}
          className="btn-primary w-full"
        >
          Login with OAuth
        </button>
      </div>
    </div>
  );
}
