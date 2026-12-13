import type {
  ApplicationState,
  CartLine,
  Checkout,
  DomainError,
  OperationResult,
  Product,
  ProductInput,
  StoreCommand,
} from "./types";

export type Transition = {
  state: ApplicationState;
  result: OperationResult;
};

function failure(state: ApplicationState, error: DomainError): Transition {
  return { state, result: { ok: false, error } };
}

function success(
  state: ApplicationState,
  warning?: DomainError,
): Transition {
  return {
    state,
    result: warning ? { ok: true, warning } : { ok: true },
  };
}

function isWholeNumber(value: number, minimum = 0): boolean {
  return Number.isSafeInteger(value) && value >= minimum;
}

function validateProductInput(input: ProductInput): DomainError | null {
  if (!input.name.trim()) {
    return { code: "product.name.required", field: "name" };
  }
  if (!Number.isSafeInteger(input.priceCentavos)) {
    return { code: "product.price.invalid", field: "price" };
  }
  if (input.priceCentavos <= 0) {
    return { code: "product.price.positive", field: "price" };
  }
  if (!isWholeNumber(input.stock)) {
    return { code: "product.stock.invalid", field: "stock" };
  }
  if (!isWholeNumber(input.lowStockThreshold)) {
    return { code: "product.threshold.invalid", field: "lowStockThreshold" };
  }
  if (!input.unit.trim()) {
    return { code: "product.unit.required", field: "unit" };
  }
  return null;
}

function duplicateProductWarning(
  products: Product[],
  name: string,
  excludingId?: string,
): DomainError | undefined {
  const duplicate = products.some(
    (product) =>
      product.id !== excludingId &&
      product.name.trim().toLocaleLowerCase() ===
        name.trim().toLocaleLowerCase(),
  );

  return duplicate ? { code: "product.name.duplicate" } : undefined;
}

function currentCheckout(state: ApplicationState): Checkout | undefined {
  if (!state.currentCheckoutId) {
    return undefined;
  }
  return state.checkouts.find(
    (checkout) => checkout.id === state.currentCheckoutId,
  );
}

function applyProductCreate(
  state: ApplicationState,
  command: Extract<StoreCommand, { type: "product.create" }>,
): Transition {
  const error = validateProductInput(command.input);
  if (error) {
    return failure(state, error);
  }

  const product: Product = {
    id: command.id,
    name: command.input.name.trim(),
    priceCentavos: command.input.priceCentavos,
    unit: command.input.unit.trim(),
    stock: command.input.stock,
    lowStockThreshold: command.input.lowStockThreshold,
    category: command.input.category.trim(),
    status: "ACTIVE",
    createdAt: command.at,
    updatedAt: command.at,
  };
  const inventoryMovements =
    product.stock > 0
      ? [
          ...state.inventoryMovements,
          {
            id: `${command.id}-initial`,
            productId: product.id,
            type: "INITIAL_STOCK" as const,
            quantityChange: product.stock,
            stockAfter: product.stock,
            reason: "Initial stock",
            createdAt: command.at,
          },
        ]
      : state.inventoryMovements;

  return success(
    {
      ...state,
      products: [...state.products, product],
      inventoryMovements,
    },
    duplicateProductWarning(state.products, product.name),
  );
}

function applyProductUpdate(
  state: ApplicationState,
  command: Extract<StoreCommand, { type: "product.update" }>,
): Transition {
  const existing = state.products.find(
    (product) => product.id === command.productId,
  );
  if (!existing) {
    return failure(state, { code: "product.not-found" });
  }

  const error = validateProductInput({
    ...command.input,
    stock: existing.stock,
  });
  if (error) {
    return failure(state, error);
  }

  const updated: Product = {
    ...existing,
    name: command.input.name.trim(),
    priceCentavos: command.input.priceCentavos,
    unit: command.input.unit.trim(),
    lowStockThreshold: command.input.lowStockThreshold,
    category: command.input.category.trim(),
    updatedAt: command.at,
  };

  return success(
    {
      ...state,
      products: state.products.map((product) =>
        product.id === updated.id ? updated : product,
      ),
    },
    duplicateProductWarning(state.products, updated.name, updated.id),
  );
}

function applyProductStatus(
  state: ApplicationState,
  command: Extract<StoreCommand, { type: "product.set-status" }>,
): Transition {
  const existing = state.products.find(
    (product) => product.id === command.productId,
  );
  if (!existing) {
    return failure(state, { code: "product.not-found" });
  }

  return success({
    ...state,
    products: state.products.map((product) =>
      product.id === command.productId
        ? { ...product, status: command.status, updatedAt: command.at }
        : product,
    ),
  });
}

function applyInventoryAdjustment(
  state: ApplicationState,
  command: Extract<StoreCommand, { type: "inventory.adjust" }>,
): Transition {
  const product = state.products.find(
    (item) => item.id === command.productId,
  );
  if (!product) {
    return failure(state, { code: "product.not-found" });
  }
  if (!isWholeNumber(command.quantity, 1)) {
    return failure(state, {
      code: "inventory.quantity.invalid",
      field: "quantity",
    });
  }
  if (!command.reason.trim()) {
    return failure(state, {
      code: "inventory.reason.required",
      field: "reason",
    });
  }

  const sign = command.direction === "ADD" ? 1 : -1;
  const nextStock = product.stock + sign * command.quantity;
  if (!Number.isSafeInteger(nextStock)) {
    return failure(state, {
      code: "inventory.quantity.invalid",
      field: "quantity",
    });
  }
  if (nextStock < 0) {
    return failure(state, {
      code: "inventory.stock.insufficient",
      field: "quantity",
      params: { requested: command.quantity, available: product.stock },
    });
  }

  const movement = {
    id: command.id,
    productId: product.id,
    type: command.direction === "ADD" ? ("MANUAL_ADD" as const) : ("MANUAL_REMOVE" as const),
    quantityChange: sign * command.quantity,
    stockAfter: nextStock,
    reason: command.reason.trim(),
    createdAt: command.at,
  };

  return success({
    ...state,
    products: state.products.map((item) =>
      item.id === product.id ? { ...item, stock: nextStock, updatedAt: command.at } : item,
    ),
    inventoryMovements: [...state.inventoryMovements, movement],
  });
}

function applyCartAdd(
  state: ApplicationState,
  command: Extract<StoreCommand, { type: "cart.add" }>,
): Transition {
  const product = state.products.find(
    (item) => item.id === command.productId,
  );
  if (!product) {
    return failure(state, { code: "checkout.product.not-found" });
  }
  if (product.status !== "ACTIVE") {
    return failure(state, { code: "checkout.product.inactive" });
  }
  if (product.stock < 1) {
    return failure(state, { code: "checkout.product.out-of-stock" });
  }

  const checkout = currentCheckout(state);
  if (checkout && checkout.status !== "IN_PROGRESS") {
    return failure(state, { code: "checkout.empty" });
  }
  const existingLine = checkout?.lines.find(
    (line) => line.productId === product.id,
  );
  const nextQuantity = (existingLine?.quantity ?? 0) + 1;
  if (nextQuantity > product.stock) {
    return failure(state, {
      code: "checkout.stock.insufficient",
      params: { available: product.stock, requested: nextQuantity },
    });
  }

  if (!checkout) {
    const newCheckout: Checkout = {
      id: command.checkoutId,
      status: "IN_PROGRESS",
      lines: [
        {
          productId: product.id,
          quantity: 1,
          unitPriceCentavos: product.priceCentavos,
        },
      ],
      createdAt: command.at,
    };
    return success({
      ...state,
      checkouts: [...state.checkouts, newCheckout],
      currentCheckoutId: newCheckout.id,
    });
  }

  const lines = existingLine
    ? checkout.lines.map((line) =>
        line.productId === product.id
          ? { ...line, quantity: nextQuantity }
          : line,
      )
    : [
        ...checkout.lines,
        {
          productId: product.id,
          quantity: 1,
          unitPriceCentavos: product.priceCentavos,
        },
      ];

  return success({
    ...state,
    checkouts: state.checkouts.map((item) =>
      item.id === checkout.id ? { ...item, lines } : item,
    ),
  });
}

function applyCartQuantity(
  state: ApplicationState,
  command: Extract<StoreCommand, { type: "cart.set-quantity" }>,
): Transition {
  const checkout = currentCheckout(state);
  if (!checkout) {
    return failure(state, { code: "checkout.empty" });
  }
  if (!isWholeNumber(command.quantity, 1)) {
    return failure(state, { code: "checkout.quantity.invalid" });
  }
  if (!checkout.lines.some((line) => line.productId === command.productId)) {
    return failure(state, { code: "checkout.product.not-found" });
  }

  return success({
    ...state,
    checkouts: state.checkouts.map((item) =>
      item.id === checkout.id
        ? {
            ...item,
            lines: item.lines.map((line) =>
              line.productId === command.productId
                ? { ...line, quantity: command.quantity }
                : line,
            ),
          }
        : item,
    ),
  });
}

function applyCartRemove(
  state: ApplicationState,
  command: Extract<StoreCommand, { type: "cart.remove" }>,
): Transition {
  const checkout = currentCheckout(state);
  if (!checkout) {
    return success(state);
  }

  const lines = checkout.lines.filter(
    (line) => line.productId !== command.productId,
  );
  if (lines.length === checkout.lines.length) {
    return success(state);
  }

  if (lines.length === 0) {
    return success({
      ...state,
      checkouts: state.checkouts.filter((item) => item.id !== checkout.id),
      currentCheckoutId: null,
    });
  }

  return success({
    ...state,
    checkouts: state.checkouts.map((item) =>
      item.id === checkout.id ? { ...item, lines } : item,
    ),
  });
}

function applyCartRestoreLine(
  state: ApplicationState,
  command: Extract<StoreCommand, { type: "cart.restore-line" }>,
): Transition {
  const product = state.products.find(
    (item) => item.id === command.line.productId,
  );
  const checkout = currentCheckout(state);
  const existingQuantity =
    checkout?.lines.find((line) => line.productId === command.line.productId)
      ?.quantity ?? 0;

  if (
    !product ||
    product.status !== "ACTIVE" ||
    command.line.quantity < 1 ||
    existingQuantity + command.line.quantity > product.stock
  ) {
    return failure(state, { code: "checkout.restore.unavailable" });
  }

  if (!checkout) {
    const newCheckout: Checkout = {
      id: command.checkoutId,
      status: "IN_PROGRESS",
      lines: [command.line],
      createdAt: command.at,
    };
    return success({
      ...state,
      checkouts: [...state.checkouts, newCheckout],
      currentCheckoutId: newCheckout.id,
    });
  }

  const existing = checkout.lines.find(
    (line) => line.productId === command.line.productId,
  );
  const lines = existing
    ? checkout.lines.map((line) =>
        line.productId === command.line.productId
          ? {
              ...line,
              quantity: line.quantity + command.line.quantity,
            }
          : line,
      )
    : [...checkout.lines, command.line];

  return success({
    ...state,
    checkouts: state.checkouts.map((item) =>
      item.id === checkout.id ? { ...item, lines } : item,
    ),
  });
}

function applyCartRefreshPrices(state: ApplicationState): Transition {
  const checkout = currentCheckout(state);
  if (!checkout) {
    return failure(state, { code: "checkout.empty" });
  }

  const lines: CartLine[] = checkout.lines.map((line) => {
    const product = state.products.find(
      (item) => item.id === line.productId,
    );
    return product
      ? { ...line, unitPriceCentavos: product.priceCentavos }
      : line;
  });

  return success({
    ...state,
    checkouts: state.checkouts.map((item) =>
      item.id === checkout.id ? { ...item, lines } : item,
    ),
  });
}

function applyCheckoutCancel(
  state: ApplicationState,
  command: Extract<StoreCommand, { type: "checkout.cancel" }>,
): Transition {
  const checkout = currentCheckout(state);
  if (!checkout) {
    return success(state);
  }

  return success({
    ...state,
    checkouts: state.checkouts.map((item) =>
      item.id === checkout.id
        ? { ...item, status: "CANCELLED", cancelledAt: command.at }
        : item,
    ),
    currentCheckoutId: null,
  });
}

function validateSaleConfirmation(
  state: ApplicationState,
  cashReceivedCentavos: number,
): { checkout: Checkout; totalCentavos: number } | DomainError {
  const checkout = currentCheckout(state);
  if (!checkout || checkout.lines.length === 0) {
    return { code: "checkout.empty" };
  }

  let totalCentavos = 0;
  for (const line of checkout.lines) {
    if (!isWholeNumber(line.quantity, 1)) {
      return { code: "checkout.quantity.invalid" };
    }

    const product = state.products.find(
      (item) => item.id === line.productId,
    );
    if (!product) {
      return { code: "checkout.product.not-found" };
    }
    if (product.status !== "ACTIVE") {
      return { code: "checkout.product.inactive" };
    }
    if (product.stock < line.quantity) {
      return {
        code: "checkout.stock.insufficient",
        params: { available: product.stock, requested: line.quantity },
      };
    }
    if (product.priceCentavos !== line.unitPriceCentavos) {
      return { code: "checkout.price.changed" };
    }

    const lineTotal = line.quantity * line.unitPriceCentavos;
    if (!Number.isSafeInteger(lineTotal)) {
      return { code: "checkout.cash.invalid" };
    }
    totalCentavos += lineTotal;
    if (!Number.isSafeInteger(totalCentavos)) {
      return { code: "checkout.cash.invalid" };
    }
  }

  if (!Number.isSafeInteger(cashReceivedCentavos) || cashReceivedCentavos < 0) {
    return { code: "checkout.cash.invalid", field: "cash" };
  }
  if (cashReceivedCentavos < totalCentavos) {
    return {
      code: "checkout.cash.short",
      field: "cash",
      params: {
        shortfallCentavos: totalCentavos - cashReceivedCentavos,
      },
    };
  }

  return { checkout, totalCentavos };
}

function applySaleComplete(
  state: ApplicationState,
  command: Extract<StoreCommand, { type: "sale.complete" }>,
): Transition {
  const validation = validateSaleConfirmation(
    state,
    command.cashReceivedCentavos,
  );
  if ("code" in validation) {
    return failure(state, validation);
  }

  const { checkout, totalCentavos } = validation;
  const saleLines = checkout.lines.map((line) => {
    const product = state.products.find(
      (item) => item.id === line.productId,
    );
    if (!product) {
      throw new Error("Validated checkout product is missing.");
    }
    return {
      productId: product.id,
      productName: product.name,
      unit: product.unit,
      quantity: line.quantity,
      unitPriceCentavos: line.unitPriceCentavos,
    };
  });
  const sale = {
    id: command.id,
    checkoutId: checkout.id,
    status: "COMPLETED" as const,
    lines: saleLines,
    totalCentavos,
    cashReceivedCentavos: command.cashReceivedCentavos,
    changeCentavos: command.cashReceivedCentavos - totalCentavos,
    createdAt: command.at,
  };
  const products = state.products.map((product) => {
    const line = checkout.lines.find(
      (item) => item.productId === product.id,
    );
    return line
      ? { ...product, stock: product.stock - line.quantity, updatedAt: command.at }
      : product;
  });
  const movements = checkout.lines.map((line, index) => {
    const product = products.find((item) => item.id === line.productId);
    if (!product) {
      throw new Error("Validated checkout product is missing.");
    }
    return {
      id: command.movementIds[index],
      productId: product.id,
      type: "SALE" as const,
      quantityChange: -line.quantity,
      stockAfter: product.stock,
      reason: `Sale #${sale.id}`,
      relatedId: sale.id,
      createdAt: command.at,
    };
  });

  return success({
    ...state,
    products,
    checkouts: state.checkouts.map((item) =>
      item.id === checkout.id ? { ...item, saleId: sale.id } : item,
    ),
    sales: [...state.sales, sale],
    inventoryMovements: [...state.inventoryMovements, ...movements],
    currentCheckoutId: null,
    lastSaleId: sale.id,
  });
}

function applySaleReverse(
  state: ApplicationState,
  command: Extract<StoreCommand, { type: "sale.reverse" }>,
): Transition {
  const sale = state.sales.find((item) => item.id === command.saleId);
  if (!sale) {
    return failure(state, { code: "sale.not-found" });
  }
  if (sale.status === "REVERSED" || state.reversals.some((item) => item.saleId === sale.id)) {
    return failure(state, { code: "sale.already-reversed" });
  }
  if (sale.status !== "COMPLETED") {
    return failure(state, { code: "sale.not-completed" });
  }
  if (!command.reason.trim()) {
    return failure(state, {
      code: "reversal.reason.required",
      field: "reason",
    });
  }

  const updatedProducts = new Map(
    state.products.map((product) => [product.id, product]),
  );
  for (const line of sale.lines) {
    const product = updatedProducts.get(line.productId);
    const nextStock = product ? product.stock + line.quantity : Number.NaN;
    if (!product || !isWholeNumber(nextStock)) {
      return failure(state, { code: "reversal.stock.invalid" });
    }
    updatedProducts.set(product.id, {
      ...product,
      stock: nextStock,
      updatedAt: command.at,
    });
  }

  const reversal = {
    id: command.id,
    saleId: sale.id,
    reason: command.reason.trim(),
    lines: sale.lines.map((line) => ({
      productId: line.productId,
      quantity: line.quantity,
    })),
    createdAt: command.at,
  };
  const movements = sale.lines.map((line, index) => {
    const product = updatedProducts.get(line.productId);
    if (!product) {
      throw new Error("Validated reversal product is missing.");
    }
    return {
      id: command.movementIds[index],
      productId: line.productId,
      type: "REVERSAL" as const,
      quantityChange: line.quantity,
      stockAfter: product.stock,
      reason: `Reversal of #${sale.id}`,
      relatedId: sale.id,
      createdAt: command.at,
    };
  });

  return success({
    ...state,
    products: Array.from(updatedProducts.values()),
    sales: state.sales.map((item) =>
      item.id === sale.id ? { ...item, status: "REVERSED" } : item,
    ),
    reversals: [...state.reversals, reversal],
    inventoryMovements: [...state.inventoryMovements, ...movements],
  });
}

export function transition(
  state: ApplicationState,
  command: StoreCommand,
): Transition {
  switch (command.type) {
    case "product.create":
      return applyProductCreate(state, command);
    case "product.update":
      return applyProductUpdate(state, command);
    case "product.set-status":
      return applyProductStatus(state, command);
    case "inventory.adjust":
      return applyInventoryAdjustment(state, command);
    case "cart.add":
      return applyCartAdd(state, command);
    case "cart.set-quantity":
      return applyCartQuantity(state, command);
    case "cart.remove":
      return applyCartRemove(state, command);
    case "cart.restore-line":
      return applyCartRestoreLine(state, command);
    case "cart.refresh-prices":
      return applyCartRefreshPrices(state);
    case "checkout.cancel":
      return applyCheckoutCancel(state, command);
    case "sale.complete":
      return applySaleComplete(state, command);
    case "sale.reverse":
      return applySaleReverse(state, command);
  }
}

export function getCurrentCheckout(
  state: ApplicationState,
): Checkout | undefined {
  return currentCheckout(state);
}

export function getProductStockStatus(
  product: Product,
): "ACTIVE" | "INACTIVE" | "OUT_OF_STOCK" | "LOW_STOCK" | "IN_STOCK" {
  if (product.status === "INACTIVE") {
    return "INACTIVE";
  }
  if (product.stock === 0) {
    return "OUT_OF_STOCK";
  }
  if (product.stock <= product.lowStockThreshold) {
    return "LOW_STOCK";
  }
  return "IN_STOCK";
}

export function getCartLineTotal(
  line: CartLine,
  state: ApplicationState,
): number | null {
  const product = state.products.find(
    (item) => item.id === line.productId,
  );
  if (
    !product ||
    product.status !== "ACTIVE" ||
    !isWholeNumber(line.quantity, 1) ||
    line.quantity > product.stock
  ) {
    return null;
  }

  const total = line.quantity * line.unitPriceCentavos;
  return Number.isSafeInteger(total) ? total : null;
}

export function getCheckoutTotal(
  checkout: Checkout | undefined,
  state: ApplicationState,
): number | null {
  if (!checkout || checkout.lines.length === 0) {
    return 0;
  }

  let total = 0;
  for (const line of checkout.lines) {
    const lineTotal = getCartLineTotal(line, state);
    if (lineTotal === null) {
      return null;
    }
    total += lineTotal;
    if (!Number.isSafeInteger(total)) {
      return null;
    }
  }
  return total;
}
