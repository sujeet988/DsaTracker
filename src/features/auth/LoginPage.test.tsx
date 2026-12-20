import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { Providers } from "@/app/providers";
import { routes } from "@/app/router";

function openLogin() {
  const router = createMemoryRouter(routes, { initialEntries: ["/login"] });
  render(
    <Providers>
      <RouterProvider router={router} />
    </Providers>,
  );
}

describe("Login page", () => {
  it("shows the form without sample credentials", async () => {
    openLogin();
    expect(await screen.findByRole("heading", { name: "Log in" })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Continue with Google/ })).toBeInTheDocument();
    expect(screen.queryByText(/Demo accounts/)).not.toBeInTheDocument();
  });

  it("logs in with a filled demo account and opens the app", async () => {
    const user = userEvent.setup();
    openLogin();
    await user.type(await screen.findByLabelText("Email"), "user1@demo.dev");
    await user.type(screen.getByLabelText("Password"), "user11234");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByRole("heading", { name: /Welcome back, User/ }, { timeout: 5000 })).toBeInTheDocument();
  });
});
