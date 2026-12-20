import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { Providers } from "@/app/providers";
import { routes } from "@/app/router";
import { useAuth } from "@/core/auth";

async function openAs(email: string, password: string, path = "/app/questions") {
  await useAuth.getState().login(email, password);
  render(
    <Providers>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </Providers>,
  );
  await screen.findByRole("heading", { level: 1 });
}

describe("Add pattern (admin)", () => {
  it("is hidden from learners", async () => {
    await openAs("user1@demo.dev", "user11234");
    await screen.findByRole("link", { name: /Two Sum/ });
    expect(screen.queryByRole("button", { name: /Add pattern/ })).not.toBeInTheDocument();
  });

  it("adds a pattern from the sidebar and shows it, empty, in the list", async () => {
    const user = userEvent.setup();
    await openAs("admin@demo.dev", "demo1234");
    const sidebar = await screen.findByRole("navigation", { name: "Courses" });
    await user.click(within(sidebar).getByRole("button", { name: /Add pattern/ }));
    const dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByLabelText("Pattern name"), "Heap");
    await user.click(within(dialog).getByRole("button", { name: "Add pattern" }));
    expect(await screen.findByText("No questions in this pattern yet.")).toBeInTheDocument();
    expect(within(sidebar).getByText("Heap")).toBeInTheDocument();
  });

  it("shows a duplicate-name error inside the form", async () => {
    const user = userEvent.setup();
    await openAs("admin@demo.dev", "demo1234");
    // The sidebar and the page header both have this button; use the first.
    await user.click((await screen.findAllByRole("button", { name: /^Add pattern$/ }))[0]);
    const dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByLabelText("Pattern name"), "Stack");
    await user.click(within(dialog).getByRole("button", { name: "Add pattern" }));
    expect(await within(dialog).findByText(/already exists/)).toBeInTheDocument();
  });

  it("moves selected questions to another pattern", async () => {
    const user = userEvent.setup();
    await openAs("admin@demo.dev", "demo1234");
    await user.click(await screen.findByRole("checkbox", { name: "Select Two Sum" }));
    await user.click(screen.getByRole("button", { name: "Move to pattern" }));
    await user.click(await screen.findByRole("button", { name: "Graphs" }));
    const graphs = (await screen.findByRole("region", { name: /^Graphs: / })).closest(".card") as HTMLElement;
    expect(await within(graphs).findByRole("link", { name: /Two Sum/ })).toBeInTheDocument();
  });
});
