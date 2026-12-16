import assert from "node:assert/strict";
import test from "node:test";
import { getDashboardMetrics } from "./dashboard.ts";
import { businessDateKey } from "./business-time.ts";
import { getDomainErrorMessage } from "./messages.ts";
import { formatCentavos, parsePesoInputToCentavos } from "./money.ts";
import { parsePositiveWholeNumber, parseWholeNumber } from "./input.ts";
import { transition } from "./operations.ts";
import type { ApplicationState, Product } from "./types.ts";

const product: Product = {
  id: "P-1",
  name: "Soda",
  priceCentavos: 1250,
  unit: "bottle",
  stock: 2,
  lowStockThreshold: 1,
  category: "Drinks",
  status: "ACTIVE",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

function emptyState(): ApplicationState {
  return {
    products: [product],
    checkouts: [],
    sales: [],
    reversals: [],
    inventoryMovements: [],
    currentCheckoutId: null,
    lastSaleId: null,
  };
}

test("parses peso text into exact centavos and formats pesos", () => {
  assert.equal(parsePesoInputToCentavos("12.5"), 1250);
  assert.equal(parsePesoInputToCentavos("12.50"), 1250);
  assert.equal(parsePesoInputToCentavos("12.345"), null);
  assert.equal(formatCentavos(1250), "₱12.50");
  assert.equal(parsePesoInputToCentavos("-1"), null);
  assert.equal(parsePesoInputToCentavos("1.234"), null);
  assert.equal(
    getDomainErrorMessage({
      code: "checkout.cash.short",
      params: { shortfallCentavos: 125 },
    }),
    "Cash is ₱1.25 short.",
  );
});

test("parses only safe whole-number input", () => {
  assert.equal(parseWholeNumber("0"), 0);
  assert.equal(parseWholeNumber(" 42 "), 42);
  assert.equal(parseWholeNumber("-1"), null);
  assert.equal(parseWholeNumber("1.5"), null);
  assert.equal(parsePositiveWholeNumber("0"), null);
  assert.equal(parsePositiveWholeNumber("3"), 3);
});

test("dashboard metrics use the Manila business date and exclude reversed sales", () => {
  const state = emptyState();
  state.products[0] = { ...state.products[0], stock: 1 };
  state.products.push({
    ...product,
    id: "P-2",
    status: "INACTIVE",
    stock: 0,
    lowStockThreshold: 10,
  });
  state.sales = [
    {
      id: "S-1",
      checkoutId: "C-1",
      status: "COMPLETED",
      lines: [],
      totalCentavos: 450,
      cashReceivedCentavos: 500,
      changeCentavos: 50,
      createdAt: "2026-01-01T16:30:00.000Z",
    },
    {
      id: "S-2",
      checkoutId: "C-2",
      status: "REVERSED",
      lines: [],
      totalCentavos: 900,
      cashReceivedCentavos: 1000,
      changeCentavos: 100,
      createdAt: "2026-01-01T17:00:00.000Z",
    },
    {
      id: "S-3",
      checkoutId: "C-3",
      status: "COMPLETED",
      lines: [],
      totalCentavos: 1200,
      cashReceivedCentavos: 1500,
      changeCentavos: 300,
      createdAt: "2026-01-01T15:59:00.000Z",
    },
  ];

  const dateKey = businessDateKey("2026-01-01T16:30:00.000Z");
  assert.equal(dateKey, "2026-01-02");
  assert.deepEqual(getDashboardMetrics(state, dateKey), {
    todaySalesCentavos: 450,
    completedSalesToday: 1,
    activeProducts: 1,
    lowStockProducts: 1,
  });
});

test("merges cart lines and rejects a combined quantity above stock", () => {
  const first = transition(emptyState(), {
    type: "cart.add",
    checkoutId: "C-1",
    at: "2026-01-02T00:00:00.000Z",
    productId: product.id,
  });
  assert.equal(first.result.ok, true);

  const second = transition(first.state, {
    type: "cart.add",
    checkoutId: "C-2",
    at: "2026-01-02T00:01:00.000Z",
    productId: product.id,
  });
  assert.equal(second.result.ok, true);
  assert.equal(second.state.checkouts[0].lines.length, 1);
  assert.equal(second.state.checkouts[0].lines[0].quantity, 2);

  const overStock = transition(second.state, {
    type: "cart.add",
    checkoutId: "C-3",
    at: "2026-01-02T00:02:00.000Z",
    productId: product.id,
  });
  assert.equal(overStock.result.ok, false);
  assert.equal(overStock.state, second.state);
});

test("sale confirmation is atomic and cannot be submitted twice", () => {
  const cart = transition(emptyState(), {
    type: "cart.add",
    checkoutId: "C-1",
    at: "2026-01-02T00:00:00.000Z",
    productId: product.id,
  });
  const tooLittleCash = transition(cart.state, {
    type: "sale.complete",
    id: "S-1",
    movementIds: ["M-1"],
    at: "2026-01-02T00:01:00.000Z",
    cashReceivedCentavos: 1249,
  });

  assert.equal(tooLittleCash.result.ok, false);
  assert.equal(tooLittleCash.state, cart.state);
  assert.equal(tooLittleCash.state.products[0].stock, 2);
  assert.equal(tooLittleCash.state.sales.length, 0);
  assert.equal(tooLittleCash.state.inventoryMovements.length, 0);

  const completed = transition(cart.state, {
    type: "sale.complete",
    id: "S-1",
    movementIds: ["M-1"],
    at: "2026-01-02T00:02:00.000Z",
    cashReceivedCentavos: 1300,
  });
  assert.equal(completed.result.ok, true);
  assert.equal(completed.state.products[0].stock, 1);
  assert.equal(completed.state.sales[0].changeCentavos, 50);
  assert.equal(completed.state.currentCheckoutId, null);

  const duplicate = transition(completed.state, {
    type: "sale.complete",
    id: "S-2",
    movementIds: ["M-2"],
    at: "2026-01-02T00:03:00.000Z",
    cashReceivedCentavos: 1300,
  });
  assert.equal(duplicate.result.ok, false);
  assert.equal(duplicate.state.sales.length, 1);
});

test("reversal restores stock once and changes only the sale status", () => {
  const cart = transition(emptyState(), {
    type: "cart.add",
    checkoutId: "C-1",
    at: "2026-01-02T00:00:00.000Z",
    productId: product.id,
  });
  const completed = transition(cart.state, {
    type: "sale.complete",
    id: "S-1",
    movementIds: ["M-S-1"],
    at: "2026-01-02T00:01:00.000Z",
    cashReceivedCentavos: 1250,
  });
  const originalSale = completed.state.sales[0];
  const reversed = transition(completed.state, {
    type: "sale.reverse",
    id: "R-1",
    movementIds: ["M-R-1"],
    saleId: originalSale.id,
    reason: "Customer returned item",
    at: "2026-01-02T00:02:00.000Z",
  });

  assert.equal(reversed.result.ok, true);
  assert.equal(reversed.state.products[0].stock, 2);
  assert.deepEqual(reversed.state.sales[0], {
    ...originalSale,
    status: "REVERSED",
  });

  const secondReversal = transition(reversed.state, {
    type: "sale.reverse",
    id: "R-2",
    movementIds: ["M-R-2"],
    saleId: originalSale.id,
    reason: "Try again",
    at: "2026-01-02T00:03:00.000Z",
  });
  assert.equal(secondReversal.result.ok, false);
  assert.equal(secondReversal.state.reversals.length, 1);
});

test("inventory removal with an empty reason or excessive quantity writes nothing", () => {
  const initialState = emptyState();
  const noReason = transition(initialState, {
    type: "inventory.adjust",
    id: "M-1",
    at: "2026-01-02T00:00:00.000Z",
    productId: product.id,
    direction: "REMOVE",
    quantity: 1,
    reason: "   ",
  });
  const tooMuch = transition(initialState, {
    type: "inventory.adjust",
    id: "M-2",
    at: "2026-01-02T00:01:00.000Z",
    productId: product.id,
    direction: "REMOVE",
    quantity: 3,
    reason: "Damaged",
  });

  assert.equal(noReason.result.ok, false);
  assert.equal(tooMuch.result.ok, false);
  assert.equal(noReason.state, initialState);
  assert.equal(tooMuch.state, initialState);
  assert.equal(initialState.products[0].stock, 2);
  assert.equal(initialState.inventoryMovements.length, 0);
});
