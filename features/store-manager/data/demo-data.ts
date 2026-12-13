import type {
  ApplicationState,
  Checkout,
  InventoryMovement,
  Product,
  Reversal,
  Sale,
} from "../domain/types";

function minutesBefore(now: Date, minutes: number): string {
  return new Date(now.getTime() - minutes * 60_000).toISOString();
}

function daysBefore(now: Date, days: number): string {
  return new Date(now.getTime() - days * 86_400_000).toISOString();
}

function createSale(
  id: string,
  checkoutId: string,
  status: Sale["status"],
  createdAt: string,
  lines: Sale["lines"],
  cashReceivedCentavos: number,
): Sale {
  const totalCentavos = lines.reduce(
    (total, line) => total + line.unitPriceCentavos * line.quantity,
    0,
  );
  return {
    id,
    checkoutId,
    status,
    lines,
    totalCentavos,
    cashReceivedCentavos,
    changeCentavos: cashReceivedCentavos - totalCentavos,
    createdAt,
  };
}

export function createDemoData(now: Date): ApplicationState {
  const initialStockAt = daysBefore(now, 40);
  const oldSaleAt = daysBefore(now, 5);
  const reversalAt = daysBefore(now, 4);
  const middleSaleAt = daysBefore(now, 2);
  const morningSaleAt = minutesBefore(now, 7 * 60);
  const recentSaleAt = minutesBefore(now, 85);

  const products: Product[] = [
    {
      id: "P-1001",
      name: "Cola 350 ml",
      priceCentavos: 2500,
      unit: "bottle",
      stock: 28,
      lowStockThreshold: 5,
      category: "Drinks",
      status: "ACTIVE",
      createdAt: initialStockAt,
      updatedAt: recentSaleAt,
    },
    {
      id: "P-1002",
      name: "Cheese snacks",
      priceCentavos: 1000,
      unit: "pack",
      stock: 19,
      lowStockThreshold: 4,
      category: "Snacks",
      status: "ACTIVE",
      createdAt: initialStockAt,
      updatedAt: recentSaleAt,
    },
    {
      id: "P-1003",
      name: "Instant noodles",
      priceCentavos: 1600,
      unit: "pack",
      stock: 10,
      lowStockThreshold: 3,
      category: "Food",
      status: "ACTIVE",
      createdAt: initialStockAt,
      updatedAt: middleSaleAt,
    },
    {
      id: "P-1004",
      name: "3-in-1 coffee",
      priceCentavos: 800,
      unit: "sachet",
      stock: 5,
      lowStockThreshold: 5,
      category: "Drinks",
      status: "ACTIVE",
      createdAt: initialStockAt,
      updatedAt: morningSaleAt,
    },
    {
      id: "P-1005",
      name: "Bath soap",
      priceCentavos: 2200,
      unit: "bar",
      stock: 4,
      lowStockThreshold: 2,
      category: "Household",
      status: "INACTIVE",
      createdAt: initialStockAt,
      updatedAt: initialStockAt,
    },
  ];

  const oldSale = createSale(
    "S-1001",
    "C-1001",
    "REVERSED",
    oldSaleAt,
    [
      {
        productId: "P-1001",
        productName: "Cola 350 ml",
        unit: "bottle",
        quantity: 1,
        unitPriceCentavos: 2500,
      },
    ],
    5000,
  );
  const middleSale = createSale(
    "S-1002",
    "C-1002",
    "COMPLETED",
    middleSaleAt,
    [
      {
        productId: "P-1003",
        productName: "Instant noodles",
        unit: "pack",
        quantity: 2,
        unitPriceCentavos: 1600,
      },
    ],
    5000,
  );
  const morningSale = createSale(
    "S-1003",
    "C-1003",
    "COMPLETED",
    morningSaleAt,
    [
      {
        productId: "P-1004",
        productName: "3-in-1 coffee",
        unit: "sachet",
        quantity: 1,
        unitPriceCentavos: 800,
      },
    ],
    1000,
  );
  const recentSale = createSale(
    "S-1004",
    "C-1004",
    "COMPLETED",
    recentSaleAt,
    [
      {
        productId: "P-1001",
        productName: "Cola 350 ml",
        unit: "bottle",
        quantity: 2,
        unitPriceCentavos: 2500,
      },
      {
        productId: "P-1002",
        productName: "Cheese snacks",
        unit: "pack",
        quantity: 1,
        unitPriceCentavos: 1000,
      },
    ],
    10000,
  );
  const sales = [oldSale, middleSale, morningSale, recentSale];

  const checkouts: Checkout[] = sales.map((sale) => ({
    id: sale.checkoutId,
    status: "IN_PROGRESS",
    lines: sale.lines.map((line) => ({
      productId: line.productId,
      quantity: line.quantity,
      unitPriceCentavos: line.unitPriceCentavos,
    })),
    createdAt: sale.createdAt,
    saleId: sale.id,
  }));
  checkouts.push({
    id: "C-1005",
    status: "CANCELLED",
    lines: [
      { productId: "P-1001", quantity: 1, unitPriceCentavos: 2500 },
      { productId: "P-1003", quantity: 1, unitPriceCentavos: 1600 },
    ],
    createdAt: minutesBefore(now, 130),
    cancelledAt: minutesBefore(now, 125),
  });

  const inventoryMovements: InventoryMovement[] = products.map((product) => ({
    id: `${product.id}-initial`,
    productId: product.id,
    type: "INITIAL_STOCK",
    quantityChange:
      product.id === "P-1001"
        ? 30
        : product.id === "P-1002"
          ? 20
          : product.id === "P-1003"
            ? 12
            : product.id === "P-1004"
              ? 6
              : 4,
    stockAfter:
      product.id === "P-1001"
        ? 30
        : product.id === "P-1002"
          ? 20
          : product.id === "P-1003"
            ? 12
            : product.id === "P-1004"
              ? 6
              : 4,
    reason: "Initial stock",
    createdAt: initialStockAt,
  }));

  inventoryMovements.push(
    {
      id: "M-S-1001-P-1001",
      productId: "P-1001",
      type: "SALE",
      quantityChange: -1,
      stockAfter: 29,
      reason: "Sale #S-1001",
      relatedId: oldSale.id,
      createdAt: oldSaleAt,
    },
    {
      id: "M-R-1001-P-1001",
      productId: "P-1001",
      type: "REVERSAL",
      quantityChange: 1,
      stockAfter: 30,
      reason: "Reversal of #S-1001",
      relatedId: oldSale.id,
      createdAt: reversalAt,
    },
    {
      id: "M-S-1002-P-1003",
      productId: "P-1003",
      type: "SALE",
      quantityChange: -2,
      stockAfter: 10,
      reason: "Sale #S-1002",
      relatedId: middleSale.id,
      createdAt: middleSaleAt,
    },
    {
      id: "M-S-1003-P-1004",
      productId: "P-1004",
      type: "SALE",
      quantityChange: -1,
      stockAfter: 5,
      reason: "Sale #S-1003",
      relatedId: morningSale.id,
      createdAt: morningSaleAt,
    },
    {
      id: "M-S-1004-P-1001",
      productId: "P-1001",
      type: "SALE",
      quantityChange: -2,
      stockAfter: 28,
      reason: "Sale #S-1004",
      relatedId: recentSale.id,
      createdAt: recentSaleAt,
    },
    {
      id: "M-S-1004-P-1002",
      productId: "P-1002",
      type: "SALE",
      quantityChange: -1,
      stockAfter: 19,
      reason: "Sale #S-1004",
      relatedId: recentSale.id,
      createdAt: recentSaleAt,
    },
  );

  const reversals: Reversal[] = [
    {
      id: "R-1001",
      saleId: oldSale.id,
      reason: "Customer returned item",
      lines: [{ productId: "P-1001", quantity: 1 }],
      createdAt: reversalAt,
    },
  ];

  return {
    products,
    checkouts,
    sales,
    reversals,
    inventoryMovements,
    currentCheckoutId: null,
    lastSaleId: recentSale.id,
  };
}
