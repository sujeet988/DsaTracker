import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { Providers } from "@/app/providers";
import { routes } from "@/app/router";
import { useAuth } from "@/core/auth";

async function openQuestionsAs(email: string) {
  await useAuth.getState().login(email, "demo1234");
  const router = createMemoryRouter(routes, { initialEntries: ["/app/questions"] });
  render(
    <Providers>
      <RouterProvider router={router} />
    </Providers>,
  );
  await screen.findByRole("heading", { name: "Questions" });
}

/** Question rows only (each pattern section has its own header row). */
const questionRows = () => document.querySelectorAll("tbody tr").length;

describe("Questions page (end to end)", () => {
  it("shows all 16 seeded questions", async () => {
    await openQuestionsAs("learner@demo.dev");
    expect(await screen.findByRole("link", { name: /Two Sum/ })).toBeInTheDocument();
    expect(questionRows()).toBe(16);
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toContain("Arrays & Hashing");
  });

  it("hides admin controls from learners", async () => {
    await openQuestionsAs("learner@demo.dev");
    await screen.findByRole("link", { name: /Two Sum/ });
    expect(screen.queryByRole("button", { name: /Add question/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Delete Two Sum/ })).not.toBeInTheDocument();
  });

  it("lets an admin add a question", async () => {
    const user = userEvent.setup();
    await openQuestionsAs("admin@demo.dev");
    await user.click(await screen.findByRole("button", { name: "Add question" }));
    const dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByLabelText("Title"), "Product of Array Except Self");
    await user.type(within(dialog).getByLabelText("LeetCode link"), "https://leetcode.com/problems/product-of-array-except-self/");
    await user.click(within(dialog).getByRole("button", { name: "Add question" }));
    expect(await screen.findByRole("link", { name: /Product of Array Except Self/ })).toBeInTheDocument();
    await waitFor(() => expect(questionRows()).toBe(17));
  });

  it("filters by search text", async () => {
    const user = userEvent.setup();
    await openQuestionsAs("learner@demo.dev");
    await user.type(await screen.findByLabelText("Search"), "islands");
    await waitFor(() => expect(questionRows()).toBe(1));
  });
});
