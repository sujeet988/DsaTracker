import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { Providers } from "@/app/providers";
import { routes } from "@/app/router";
import { useAuth } from "@/core/auth";

async function openAs(email: string, password: string, path: string) {
  await useAuth.getState().login(email, password);
  render(
    <Providers>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </Providers>,
  );
  await screen.findByRole("heading", { level: 1 });
}

const questionRows = () => document.querySelectorAll("tbody tr").length;

describe("two courses", () => {
  it("an admin sees both courses and can switch to System Design", async () => {
    const user = userEvent.setup();
    await openAs("admin@demo.dev", "demo1234", "/app/questions");
    const sidebar = await screen.findByRole("navigation", { name: "Courses" });
    expect(within(sidebar).getByRole("button", { name: /DSA Core/ })).toBeInTheDocument();
    expect(within(sidebar).getByRole("button", { name: /System Design/ })).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: /Two Sum/ })).toBeInTheDocument();
    expect(questionRows()).toBe(16);

    await user.click(within(screen.getByRole("navigation", { name: "Course" })).getByRole("link", { name: /System Design/ }));
    expect(await screen.findByRole("link", { name: /Design a URL Shortener/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Two Sum/ })).not.toBeInTheDocument();
    expect(questionRows()).toBe(6);
  });

  it("a free learner sees System Design locked", async () => {
    await openAs("user1@demo.dev", "user11234", "/app/questions?course=system-design");
    expect(await screen.findByText("System Design is a Pro course")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Design a URL Shortener/ })).not.toBeInTheDocument();
    const sidebar = screen.getByRole("navigation", { name: "Courses" });
    expect(within(sidebar).getByText("Pro")).toBeInTheDocument();
  });

  it("keeps the course when a filter changes", async () => {
    const user = userEvent.setup();
    await openAs("admin@demo.dev", "demo1234", "/app/questions?course=system-design");
    await user.type(await screen.findByLabelText("Search"), "chat");
    expect(await screen.findByRole("link", { name: /Design a Chat System/ })).toBeInTheDocument();
    expect(questionRows()).toBe(1);
  });
});
