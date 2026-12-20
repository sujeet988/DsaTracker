import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Alert, Button, Form, Spinner } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { demoAccounts } from "@/config/demo";
import { useAuth } from "@/core/auth";
import { AuthShell } from "./AuthShell";
import { loginSchema, type LoginValues } from "./schemas";

export default function LoginPage() {
  const login = useAuth((s) => s.login);
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? "/app";
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginValues) {
    setError(null);
    try {
      await login(values.email, values.password);
      navigate(from, { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not log in.");
    }
  }

  return (
    <AuthShell
      title="Log in"
      footer={
        <>
          New here? <Link to="/signup">Create an account</Link>
        </>
      }
    >
      <Form onSubmit={handleSubmit(onSubmit)} noValidate>
        {error && (
          <Alert variant="danger" role="alert">
            {error}
          </Alert>
        )}
        <Form.Group className="mb-3" controlId="login-email">
          <Form.Label>Email</Form.Label>
          <Form.Control type="email" autoComplete="email" isInvalid={!!errors.email} {...register("email")} />
          <Form.Control.Feedback type="invalid">{errors.email?.message}</Form.Control.Feedback>
        </Form.Group>
        <Form.Group className="mb-3" controlId="login-password">
          <Form.Label>Password</Form.Label>
          <Form.Control type="password" autoComplete="current-password" isInvalid={!!errors.password} {...register("password")} />
          <Form.Control.Feedback type="invalid">{errors.password?.message}</Form.Control.Feedback>
        </Form.Group>
        <Button type="submit" className="w-100" disabled={isSubmitting}>
          {isSubmitting && <Spinner size="sm" className="me-2" aria-hidden="true" />}
          Log in
        </Button>
      </Form>

      {demoAccounts.length > 0 && (
        <div className="mt-3 small text-body-secondary">
          <div className="fw-semibold mb-1">Demo accounts</div>
          {demoAccounts.map((a) => (
            <button
              type="button"
              key={a.email}
              className="btn btn-link btn-sm p-0 me-3"
              onClick={() => {
                setValue("email", a.email);
                setValue("password", a.password);
              }}
            >
              Fill {a.label.toLowerCase()} ({a.email})
            </button>
          ))}
        </div>
      )}
    </AuthShell>
  );
}
