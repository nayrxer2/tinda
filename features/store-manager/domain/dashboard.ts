import { businessDateKey } from "./business-time.ts";
import type { ApplicationState } from "./types";

export type DashboardMetrics = {
  todaySalesCentavos: number;
  completedSalesToday: number;
  activeProducts: number;
  lowStockProducts: number;
};

export function getDashboardMetrics(
  state: ApplicationState,
  todayDateKey: string,
): DashboardMetrics {
  const completedSales = state.sales.filter(
    (sale) =>
      sale.status === "COMPLETED" &&
      businessDateKey(sale.createdAt) === todayDateKey,
  );
  const todaySalesCentavos = completedSales.reduce(
    (total, sale) => total + sale.totalCentavos,
    0,
  );

  if (!Number.isSafeInteger(todaySalesCentavos)) {
    throw new RangeError("Today's sales total exceeds the supported money range.");
  }

  const activeProducts = state.products.filter(
    (product) => product.status === "ACTIVE",
  );

  return {
    todaySalesCentavos,
    completedSalesToday: completedSales.length,
    activeProducts: activeProducts.length,
    lowStockProducts: activeProducts.filter(
      (product) =>
        product.stock > 0 && product.stock <= product.lowStockThreshold,
    ).length,
  };
}
