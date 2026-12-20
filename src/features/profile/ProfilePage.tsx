import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Col, Form, Row } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { PageHeader } from "@/components/PageHeader";
import { toast } from "@/components/toast";
import { useAuth } from "@/core/auth";
import { useUpdateProfile } from "@/core/queries";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your name."),
  monthlyGoal: z.coerce.number().int("Use a whole number.").min(1, "Goal must be at least 1.").max(500, "Goal must be 500 or less."),
});
type ProfileValues = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const user = useAuth((s) => s.user)!;
  const logout = useAuth((s) => s.logout);
  const navigate = useNavigate();
  const update = useUpdateProfile();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema) as never,
    defaultValues: { name: user.name, monthlyGoal: user.monthlyGoal },
  });

  async function onSubmit(values: ProfileValues) {
    try {
      await update.mutateAsync(values);
      toast.success("Profile saved.");
    } catch (e) {
      toast.error(e);
    }
  }

  async function onLogout() {
    await logout();
    navigate("/", { replace: true });
  }

  return (
    <>
      <PageHeader title="Profile" />
      <Row>
        <Col md={8} lg={6}>
          <Form onSubmit={handleSubmit(onSubmit)} className="card card-body d-grid gap-3" noValidate>
            <Form.Group controlId="profile-name">
              <Form.Label>Name</Form.Label>
              <Form.Control isInvalid={!!errors.name} {...register("name")} />
              <Form.Control.Feedback type="invalid">{errors.name?.message}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group controlId="profile-email">
              <Form.Label>Email</Form.Label>
              <Form.Control value={user.email} readOnly />
            </Form.Group>
            <Form.Group controlId="profile-provider">
              <Form.Label>Sign-in method</Form.Label>
              <Form.Control value={user.provider === "google" ? "Google" : "Email and password"} readOnly />
            </Form.Group>
            <Form.Group controlId="profile-goal">
              <Form.Label>Monthly goal (questions)</Form.Label>
              <Form.Control type="number" min={1} isInvalid={!!errors.monthlyGoal} {...register("monthlyGoal")} />
              <Form.Control.Feedback type="invalid">{errors.monthlyGoal?.message}</Form.Control.Feedback>
            </Form.Group>
            <div className="d-flex flex-wrap gap-2">
              <Button type="submit" disabled={update.isPending}>Save</Button>
              <Button type="button" variant="outline-secondary" onClick={onLogout}>
                <i className="bi bi-box-arrow-right me-1" aria-hidden="true" /> Log out
              </Button>
            </div>
          </Form>
        </Col>
      </Row>
    </>
  );
}
