// @vitest-environment happy-dom
import { act } from "@testing-library/react";
import { createElement, Suspense } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { CartData } from "../core/cart/state";
import { EMPTY_CART_DATA } from "../core/cart/state";
import { CartProvider, useCart } from "./cart";

let root: Root | undefined;

afterEach(async () => {
  if (root) await act(async () => root?.unmount());
  root = undefined;
  document.body.innerHTML = "";
});

function CartQuantity() {
  const quantity = useCart((state) => state.data.totalQuantity);
  return createElement("span", { "data-testid": "quantity" }, quantity);
}

function App({ initialData }: { initialData: CartData | PromiseLike<CartData> }) {
  return createElement(
    CartProvider,
    { initialData },
    createElement(
      Suspense,
      { fallback: createElement("span", null, "Loading cart") },
      createElement(CartQuantity),
    ),
  );
}

describe("CartProvider hydration", () => {
  it("hydrates promised cart data without mismatch warnings", async () => {
    const cart = { ...EMPTY_CART_DATA, totalQuantity: 5 };
    const container = document.createElement("div");
    container.innerHTML = renderToString(createElement(App, { initialData: cart }));
    document.body.appendChild(container);
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    try {
      await act(async () => {
        root = hydrateRoot(container, createElement(App, { initialData: Promise.resolve(cart) }));
      });

      expect(container.querySelector('[data-testid="quantity"]')?.textContent).toBe("5");
      expect(
        errorSpy.mock.calls.some((args) =>
          args.some(
            (arg) => typeof arg === "string" && arg.toLowerCase().includes("hydration failed"),
          ),
        ),
      ).toBe(false);
    } finally {
      errorSpy.mockRestore();
    }
  });
});
