import type { DomainError, DomainErrorCode } from "./types";
import { formatCentavos } from "./money.ts";

const errorMessages: Record<DomainErrorCode, string> = {
  "product.name.required": "Enter a product name.",
  "product.name.duplicate": "A product with this name already exists.",
  "product.price.invalid": "Enter a valid price with at most 2 decimal places.",
  "product.price.positive": "Enter a price greater than ₱0.00.",
  "product.stock.invalid": "Enter a whole number, 0 or more.",
  "product.threshold.invalid": "Enter a whole number, 0 or more.",
  "product.unit.required": 'Enter a selling unit, for example "pc".',
  "product.not-found": "This product could not be found.",
  "inventory.quantity.invalid": "Enter a whole number greater than 0.",
  "inventory.reason.required": "Add a reason.",
  "inventory.stock.insufficient":
    "Can't remove {requested}. Only {available} in stock.",
  "checkout.product.not-found": "This product could not be found.",
  "checkout.product.inactive":
    "This product is inactive and can't be sold. Remove it from the cart.",
  "checkout.product.out-of-stock":
    "This product is out of stock. Remove it from the cart.",
  "checkout.restore.unavailable":
    "This item can no longer be restored. Check its current stock and status.",
  "checkout.quantity.invalid": "Enter a whole number greater than 0.",
  "checkout.stock.insufficient":
    "Only {available} available. You requested {requested}.",
  "checkout.empty": "Add an item before continuing.",
  "checkout.cash.invalid": "Enter the cash received.",
  "checkout.cash.short": "Cash is {shortfall} short.",
  "checkout.price.changed":
    "A product price changed. Review the updated total before confirming again.",
  "sale.not-found": "This sale could not be found.",
  "sale.not-completed": "Only a completed sale can be reversed.",
  "sale.already-reversed": "This sale was already reversed.",
  "reversal.reason.required": "Add a reason.",
  "reversal.stock.invalid":
    "Stock could not be restored safely. Review the inventory before retrying.",
};

export function getDomainErrorMessage(error: DomainError): string {
  const shortfall =
    typeof error.params?.shortfallCentavos === "number"
      ? formatCentavos(error.params.shortfallCentavos)
      : "";

  return (errorMessages[error.code] ?? "Something went wrong. Try again.")
    .replace("{available}", String(error.params?.available ?? ""))
    .replace("{requested}", String(error.params?.requested ?? ""))
    .replace("{shortfall}", shortfall);
}
