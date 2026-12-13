export type ProductStatus = "ACTIVE" | "INACTIVE";
export type CheckoutStatus = "IN_PROGRESS" | "CANCELLED";
export type SaleStatus = "COMPLETED" | "REVERSED";

export type Product = {
  id: string;
  name: string;
  priceCentavos: number;
  unit: string;
  stock: number;
  lowStockThreshold: number;
  category: string;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
};

export type CartLine = {
  productId: string;
  quantity: number;
  unitPriceCentavos: number;
};

export type Checkout = {
  id: string;
  status: CheckoutStatus;
  lines: CartLine[];
  createdAt: string;
  cancelledAt?: string;
  saleId?: string;
};

export type SaleLine = {
  productId: string;
  productName: string;
  unit: string;
  quantity: number;
  unitPriceCentavos: number;
};

export type Sale = {
  id: string;
  checkoutId: string;
  status: SaleStatus;
  lines: SaleLine[];
  totalCentavos: number;
  cashReceivedCentavos: number;
  changeCentavos: number;
  createdAt: string;
};

export type ReversalLine = {
  productId: string;
  quantity: number;
};

export type Reversal = {
  id: string;
  saleId: string;
  reason: string;
  lines: ReversalLine[];
  createdAt: string;
};

export type InventoryMovementType =
  | "INITIAL_STOCK"
  | "MANUAL_ADD"
  | "MANUAL_REMOVE"
  | "SALE"
  | "REVERSAL";

export type InventoryMovement = {
  id: string;
  productId: string;
  type: InventoryMovementType;
  quantityChange: number;
  stockAfter: number;
  reason: string;
  relatedId?: string;
  createdAt: string;
};

export type ApplicationState = {
  products: Product[];
  checkouts: Checkout[];
  sales: Sale[];
  reversals: Reversal[];
  inventoryMovements: InventoryMovement[];
  currentCheckoutId: string | null;
  lastSaleId: string | null;
};

export type ProductInput = {
  name: string;
  priceCentavos: number;
  unit: string;
  stock: number;
  lowStockThreshold: number;
  category: string;
};

export type DomainErrorCode =
  | "product.name.required"
  | "product.name.duplicate"
  | "product.price.invalid"
  | "product.price.positive"
  | "product.stock.invalid"
  | "product.threshold.invalid"
  | "product.unit.required"
  | "product.not-found"
  | "inventory.quantity.invalid"
  | "inventory.reason.required"
  | "inventory.stock.insufficient"
  | "checkout.product.not-found"
  | "checkout.product.inactive"
  | "checkout.product.out-of-stock"
  | "checkout.restore.unavailable"
  | "checkout.quantity.invalid"
  | "checkout.stock.insufficient"
  | "checkout.empty"
  | "checkout.cash.invalid"
  | "checkout.cash.short"
  | "checkout.price.changed"
  | "sale.not-found"
  | "sale.not-completed"
  | "sale.already-reversed"
  | "reversal.reason.required"
  | "reversal.stock.invalid";

export type DomainError = {
  code: DomainErrorCode;
  field?: string;
  params?: Record<string, string | number>;
};

export type OperationResult =
  | { ok: true; warning?: DomainError }
  | { ok: false; error: DomainError };

export type StoreCommand =
  | {
      type: "product.create";
      id: string;
      at: string;
      input: ProductInput;
    }
  | {
      type: "product.update";
      productId: string;
      at: string;
      input: ProductInput;
    }
  | {
      type: "product.set-status";
      productId: string;
      at: string;
      status: ProductStatus;
    }
  | {
      type: "inventory.adjust";
      id: string;
      at: string;
      productId: string;
      direction: "ADD" | "REMOVE";
      quantity: number;
      reason: string;
    }
  | {
      type: "cart.add";
      checkoutId: string;
      at: string;
      productId: string;
    }
  | {
      type: "cart.set-quantity";
      productId: string;
      quantity: number;
    }
  | { type: "cart.remove"; productId: string }
  | {
      type: "cart.restore-line";
      checkoutId: string;
      at: string;
      line: CartLine;
    }
  | { type: "cart.refresh-prices" }
  | { type: "checkout.cancel"; at: string }
  | {
      type: "sale.complete";
      id: string;
      movementIds: string[];
      at: string;
      cashReceivedCentavos: number;
    }
  | {
      type: "sale.reverse";
      id: string;
      movementIds: string[];
      saleId: string;
      reason: string;
      at: string;
    };
