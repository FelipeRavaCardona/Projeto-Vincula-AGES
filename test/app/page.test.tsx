import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import LoginPage from "../../src/app/page";
import { mockRouter } from "../setupTests";

describe("LoginPage", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.useRealTimers();
    mockRouter.push.mockReset();
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const renderWithProvider = (component: React.ReactElement) => {
    return render(
      <QueryClientProvider client={queryClient}>
        {component}
      </QueryClientProvider>
    );
  };

  it("renderiza campos, botão e ícones", () => {
    renderWithProvider(<LoginPage />);

    expect(screen.getByPlaceholderText(/Insira o usuário/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Insira a senha/i)).toBeInTheDocument();

    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();

    expect(screen.getByTestId("icon-person")).toBeInTheDocument();
    expect(screen.getByTestId("icon-lock")).toBeInTheDocument();
  });

  it("mostra erros nos inputs ao submeter vazio", () => {
    renderWithProvider(<LoginPage />);

    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    expect(screen.getByText("O usuário deve ser informado.")).toBeInTheDocument();
    expect(screen.getByText("A senha deve ser informada.")).toBeInTheDocument();
  });

  it('fluxo de sucesso: redireciona para /casos', async () => {
    const mockPush = vi.fn();
    mockRouter.push = mockPush;

    render(
      <QueryClientProvider client={queryClient}>
        <LoginPage />
      </QueryClientProvider>
    );

    const usernameInput = screen.getByPlaceholderText('Insira o usuário');
    const passwordInput = screen.getByPlaceholderText('Insira a senha');
    const submitButton = screen.getByText('Login');

    fireEvent.change(usernameInput, { target: { value: 'test@test.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/casos");
    }, { timeout: 3000 });
  });

  it("credenciais inválidas: exibe erros nos dois campos", async () => {
    renderWithProvider(<LoginPage />);

    fireEvent.change(screen.getByPlaceholderText(/Insira o usuário/i), {
      target: { value: "erro" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Insira a senha/i), {
      target: { value: "qualquer" },
    });

    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => {
      const msgs = screen.getAllByText("Usuário ou senha inválido.");
      expect(msgs).toHaveLength(2);
    }, { timeout: 3000 });
  });

  it("olho da senha alterna visibilidade", () => {
    renderWithProvider(<LoginPage />);

    const input = screen.getByPlaceholderText(/Insira a senha/i) as HTMLInputElement;
    expect(input.type).toBe("password");

    const toggle = screen.getByRole("button", { name: /toggle password visibility/i });

    fireEvent.click(toggle);
    expect(input.type).toBe("text");

    fireEvent.click(toggle);
    expect(input.type).toBe("password");
  });
});
