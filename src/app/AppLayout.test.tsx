import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { Providers } from "./providers";
import { routes } from "./router";
import { useAuth } from "@/core/auth";
import { useUi } from "@/core/ui";

async function openApp() {
  await useAuth.getState().login("learner@demo.dev", "demo1234");
  const router = createMemoryRouter(routes, { initialEntries: ["/app"] });
  const { container } = render(
    <Providers>
      <RouterProvider router={router} />
    </Providers>,
  );
  await screen.findByRole("heading", { name: /Welcome back/ }, { timeout: 5000 });
  return container.querySelector(".app-shell")!;
}

describe("Sidebar collapse", () => {
  beforeEach(() => useUi.setState({ sidebarCollapsed: false }));

  it("starts expanded", async () => {
    const shell = await openApp();
    expect(shell).toHaveAttribute("data-sidebar", "expanded");
    expect(screen.getByRole("button", { name: "Collapse sidebar" })).toHaveAttribute("aria-expanded", "true");
  });

  it("collapses and expands with the arrow button", async () => {
    const user = userEvent.setup();
    const shell = await openApp();
    await user.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(shell).toHaveAttribute("data-sidebar", "collapsed");
    await user.click(screen.getByRole("button", { name: "Expand sidebar" }));
    expect(shell).toHaveAttribute("data-sidebar", "expanded");
  });

  it("collapses with the top bar menu button too", async () => {
    const user = userEvent.setup();
    const shell = await openApp();
    await user.click(screen.getByRole("button", { name: "Toggle sidebar" }));
    expect(shell).toHaveAttribute("data-sidebar", "collapsed");
  });
});
