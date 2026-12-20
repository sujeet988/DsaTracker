import { useState, type ReactNode } from "react";
import { Alert, Button, Container, Spinner } from "react-bootstrap";
import { useLocation, useNavigate } from "react-router-dom";
import { appConfig } from "@/config/app";
import { useAuth } from "@/core/auth";

interface Props {
  title: string;
  children: ReactNode;
  footer: ReactNode;
}

/** Page frame shared by login and sign up, including the "Continue with Google" button. */
export function AuthShell({ title, children, footer }: Props) {
  const loginWithGoogle = useAuth((s) => s.loginWithGoogle);
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const from = (useLocation().state as { from?: string } | null)?.from ?? "/app";

  async function google() {
    setBusy(true);
    setError(null);
    try {
      const user = await loginWithGoogle();
      // No user means the browser is being sent to Google; the app resumes when it comes back.
      if (user) navigate(from, { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Google sign-in failed.");
      setBusy(false);
    }
  }

  return (
    <Container className="py-5" style={{ maxWidth: 440 }}>
      <div className="card card-body p-4">
        <h1 className="h3 mb-4">{title}</h1>
        {error && <Alert variant="danger">{error}</Alert>}
        {children}
        {appConfig.features.googleSignIn && (
          <>
            <div className="d-flex align-items-center gap-2 my-3 text-body-secondary small">
              <hr className="flex-grow-1 m-0" /> or <hr className="flex-grow-1 m-0" />
            </div>
            <Button variant="outline-secondary" className="w-100" onClick={google} disabled={busy}>
              {busy ? <Spinner size="sm" className="me-2" aria-hidden="true" /> : <i className="bi bi-google me-2" aria-hidden="true" />}
              Continue with Google
            </Button>
          </>
        )}
        <p className="text-center mt-4 mb-0 small">{footer}</p>
      </div>
    </Container>
  );
}
