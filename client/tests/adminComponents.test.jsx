import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import AdminCmsModulePanel from "../src/components/admin/AdminCmsModulePanel";
import AdminLoginPanel from "../src/components/admin/AdminLoginPanel";
import AdminUsersPanel from "../src/components/admin/AdminUsersPanel";

const NEWS_MODULE_RESPONSE = {
  kind: "many",
  permPrefix: "news.articles",
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      minLength: 2,
      maxLength: 140,
    },
    { name: "publishedOn", type: "date", required: true },
    {
      name: "summary",
      type: "text",
      required: true,
      minLength: 5,
      maxLength: 300,
    },
    {
      name: "body",
      type: "text",
      required: true,
      minLength: 5,
      maxLength: 5000,
    },
  ],
  items: [
    {
      id: "news-1",
      publishedOn: "2026-12-20",
      title: "District Selection Trial",
      summary: "Summary text for trials.",
      body: "Full article details for trials.",
      visible: true,
    },
  ],
};

function mockJsonResponse(status, payload) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async text() {
      return JSON.stringify(payload);
    },
    async json() {
      return payload;
    },
  };
}

describe("Admin UI components", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("submits login credentials and displays server authentication errors", async () => {
    const fetchMock = vi.fn(async (url) => {
      if (String(url).includes("/api/cms/public")) {
        return mockJsonResponse(200, {
          data: { appearance: { shortName: "KHURDA WUSHU" } },
        });
      }
      if (String(url).includes("/api/auth/login")) {
        return mockJsonResponse(401, { error: "Invalid email or password" });
      }
      return mockJsonResponse(404, { error: "Not found" });
    });
    vi.stubGlobal("fetch", fetchMock);

    const onSuccess = vi.fn();
    render(<AdminLoginPanel onSuccess={onSuccess} onBackToSite={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "admin@khurda.test" },
    });
    fireEvent.change(document.getElementById("adminPassword"), {
      target: { value: "WrongPass1" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign In/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password",
    );
    expect(onSuccess).not.toHaveBeenCalled();

    fetchMock.mockImplementation(async (url) => {
      if (String(url).includes("/api/cms/public")) {
        return mockJsonResponse(200, { data: {} });
      }
      return mockJsonResponse(200, {
        user: { id: "u1", email: "admin@khurda.test" },
      });
    });

    fireEvent.change(document.getElementById("adminPassword"), {
      target: { value: "RightPass1" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign In/i }));

    await waitFor(() =>
      expect(onSuccess).toHaveBeenCalledWith({
        user: { id: "u1", email: "admin@khurda.test" },
      }),
    );
  });

  it("hides Add New, Edit, Hide, and Delete buttons when user lacks permissions", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => mockJsonResponse(200, NEWS_MODULE_RESPONSE)),
    );

    const viewerOnly = {
      isPlatformAdmin: false,
      permissions: ["news.articles.view"],
    };
    const { rerender } = render(
      <AdminCmsModulePanel moduleKey="news" currentUser={viewerOnly} />,
    );

    expect(
      await screen.findByText("District Selection Trial"),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Add New/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Edit/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Hide|Show/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Delete/i }),
    ).not.toBeInTheDocument();

    const editorUser = {
      isPlatformAdmin: false,
      permissions: [
        "news.articles.view",
        "news.articles.create",
        "news.articles.edit",
      ],
    };
    rerender(<AdminCmsModulePanel moduleKey="news" currentUser={editorUser} />);

    expect(
      screen.getByRole("button", { name: /Add New/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Edit/i })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Hide|Show/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Delete/i }),
    ).not.toBeInTheDocument();
  });

  it("builds CMS form limits from GET /api/cms/:module and shows server errors on submit", async () => {
    const fetchMock = vi.fn(async (_url, opts) => {
      if (opts?.method === "POST") {
        return mockJsonResponse(400, { error: "Headline exceeds server rule" });
      }
      return mockJsonResponse(200, NEWS_MODULE_RESPONSE);
    });
    vi.stubGlobal("fetch", fetchMock);

    const creator = {
      isPlatformAdmin: false,
      permissions: ["news.articles.view", "news.articles.create"],
    };
    render(<AdminCmsModulePanel moduleKey="news" currentUser={creator} />);

    const addBtn = await screen.findByRole("button", { name: /Add New/i });
    fireEvent.click(addBtn);

    const titleInput = screen.getByLabelText(/Headline/i);
    expect(titleInput).toHaveAttribute("maxlength", "140");
    expect(titleInput).toBeRequired();

    fireEvent.change(titleInput, { target: { value: "New Championship" } });
    fireEvent.change(screen.getByLabelText(/Published Date/i), {
      target: { value: "2026-12-31" },
    });
    fireEvent.change(screen.getByLabelText(/Short Summary/i), {
      target: { value: "Short summary content." },
    });
    fireEvent.change(screen.getByLabelText(/Full Story Body/i), {
      target: { value: "Full story details here." },
    });

    fireEvent.click(screen.getByRole("button", { name: /Save & Publish/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Headline exceeds server rule",
    );
  });

  it("renders NotFoundPage for unknown routes and AdminLoginPanel under /admin/login via React Router", async () => {
    window.scrollTo = vi.fn();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url) => {
        if (String(url).includes("/api/auth/me")) {
          return mockJsonResponse(401, { error: "Authentication required" });
        }
        return mockJsonResponse(200, { data: {} });
      }),
    );

    const { unmount } = render(
      <MemoryRouter initialEntries={["/does-not-exist"]}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByText(/Page Not Found/i)).toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter initialEntries={["/admin/login"]}>
        <App />
      </MemoryRouter>,
    );
    expect(
      await screen.findByText(/Staff & Admin Sign In/i),
    ).toBeInTheDocument();
  });

  it("manages AdminUsersPanel creation and error state via useReducer", async () => {
    const fetchMock = vi.fn(async (url, opts) => {
      if (String(url).includes("/api/users") && opts?.method === "POST") {
        return mockJsonResponse(409, { error: "Email already in use" });
      }
      if (String(url).includes("/api/users")) {
        return mockJsonResponse(200, { users: [] });
      }
      if (String(url).includes("/api/roles")) {
        return mockJsonResponse(200, {
          roles: [{ id: "role-1", name: "District Editor", permissions: [] }],
        });
      }
      return mockJsonResponse(404, { error: "Not found" });
    });
    vi.stubGlobal("fetch", fetchMock);

    const admin = {
      id: "admin-1",
      isPlatformAdmin: true,
      permissions: [],
    };
    render(<AdminUsersPanel currentUser={admin} />);

    fireEvent.change(await screen.findByLabelText(/Full Name/i), {
      target: { value: "Coach Anita" },
    });
    fireEvent.change(screen.getByLabelText(/Unique Email Address/i), {
      target: { value: "anita@khurda.test" },
    });
    fireEvent.change(document.getElementById("uPassword"), {
      target: { value: "CoachPass1" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /^Create User Account$/i }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Email already in use",
    );
  });
});
