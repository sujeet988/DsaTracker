import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useAuth } from "@/core/auth";
import { GuestOnly, RequireAdmin, RequireAuth } from "./guards";
import type { User } from "@/types";

const user = (role: User["role"]): User => ({
  id: "u", email: "u@x.dev", name: "U", role, provider: "password", monthlyGoal: 20, createdAt: "",
});

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<p>Login page</p>} />
        <Route element={<GuestOnly />}>
          <Route path="/home" element={<p>Public home</p>} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route path="/app" element={<p>Private page</p>} />
          <Route element={<RequireAdmin />}>
            <Route path="/admin" element={<p>Admin page</p>} />
          </Route>
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("route guards", () => {
  it("sends guests to the login page", () => {
    useAuth.setState({ user: null, status: "ready" });
    renderAt("/app");
    expect(screen.getByText("Login page")).toBeInTheDocument();
  });
  it("shows the public home page to guests", () => {
    useAuth.setState({ user: null, status: "ready" });
    renderAt("/home");
    expect(screen.getByText("Public home")).toBeInTheDocument();
  });
  it("keeps logged-in users off the public home page", () => {
    useAuth.setState({ user: user("learner"), status: "ready" });
    renderAt("/home");
    expect(screen.queryByText("Public home")).not.toBeInTheDocument();
  });
  it("lets a learner into private pages", () => {
    useAuth.setState({ user: user("learner"), status: "ready" });
    renderAt("/app");
    expect(screen.getByText("Private page")).toBeInTheDocument();
  });
  it("blocks learners from admin pages", () => {
    useAuth.setState({ user: user("learner"), status: "ready" });
    renderAt("/admin");
    expect(screen.getByText("Admins only")).toBeInTheDocument();
  });
  it("lets admins into admin pages", () => {
    useAuth.setState({ user: user("admin"), status: "ready" });
    renderAt("/admin");
    expect(screen.getByText("Admin page")).toBeInTheDocument();
  });
});
