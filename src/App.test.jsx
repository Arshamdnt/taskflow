import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

describe("App", () => {
  beforeEach(() => localStorage.clear());

  it("adds a task and moves it to the next column", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText("Task title"), "Deploy to Pages");
    await user.click(screen.getByRole("button", { name: "Add task" }));

    const todo = screen.getByRole("region", { name: /to do/i });
    expect(within(todo).getByText("Deploy to Pages")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: 'Move "Deploy to Pages" forward' }));
    const doing = screen.getByRole("region", { name: /in progress/i });
    expect(within(doing).getByText("Deploy to Pages")).toBeInTheDocument();
  });

  it("filters tasks with search", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText("Search tasks"), "README");
    expect(screen.getByText("Read the README")).toBeInTheDocument();
    expect(screen.queryByText("Drag me to In progress")).not.toBeInTheDocument();
  });

  it("keeps tasks separate per board", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText("New board name"), "Work");
    await user.click(screen.getByRole("button", { name: "Add board" }));
    expect(screen.queryByText("Read the README")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "My board" }));
    expect(screen.getByText("Read the README")).toBeInTheDocument();
  });
});
