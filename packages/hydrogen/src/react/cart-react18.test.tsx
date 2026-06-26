// @vitest-environment happy-dom
import { act, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { CartData } from "../core/cart/state";
import { EMPTY_CART_DATA } from "../core/cart/state";

afterEach(() => {
  vi.doUnmock("react");
  vi.resetModules();
});

describe("React 18 cart compatibility", () => {
  it("adopts promised initialData without calling use()", async () => {
    vi.doMock("react", async (importOriginal) => {
      const react = await importOriginal<typeof import("react")>();
      return { ...react, default: { ...react, use: undefined }, use: undefined };
    });
    const { CartProvider, useCart } = await import("./cart");
    let resolveCart!: (cart: CartData) => void;
    const cart = new Promise<CartData>((resolve) => {
      resolveCart = resolve;
    });

    function Consumer() {
      const loading = useCart((state) => state.loading);
      const quantity = useCart((state) => state.data.totalQuantity);
      return createElement("span", { "data-testid": "cart" }, `${loading}:${quantity}`);
    }

    render(createElement(CartProvider, { initialData: cart }, createElement(Consumer)));
    expect(screen.getByTestId("cart").textContent).toBe("true:0");

    await act(async () => {
      resolveCart({ ...EMPTY_CART_DATA, totalQuantity: 2 });
      await cart;
    });

    expect(screen.getByTestId("cart").textContent).toBe("false:2");
  });
});
