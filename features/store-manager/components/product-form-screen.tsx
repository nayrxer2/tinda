"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { ConfirmDialog } from "@/app/components/confirm-dialog";
import { getDomainErrorMessage } from "../domain/messages";
import { formatPesoInput, parsePesoInputToCentavos } from "../domain/money";
import { useStore, createEntityId } from "../state/provider";
import type { ProductInput } from "../domain/types";

type FormValues = {
  name: string;
  price: string;
  unit: string;
  stock: string;
  lowStockThreshold: string;
  category: string;
};

function wholeNumber(value: string): number | null {
  if (!/^\d+$/.test(value.trim())) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : null;
}

export function ProductFormScreen({
  productId,
}: {
  productId?: string;
}) {
  const router = useRouter();
  const { state, execute } = useStore();
  const product = productId
    ? state.products.find((item) => item.id === productId)
    : undefined;
  const editing = Boolean(productId);
  const defaults: FormValues = {
    name: product?.name ?? "",
    price: product ? formatPesoInput(product.priceCentavos) : "",
    unit: product?.unit ?? "",
    stock: String(product?.stock ?? 0),
    lowStockThreshold: String(product?.lowStockThreshold ?? 0),
    category: product?.category ?? "",
  };
  const [values, setValues] = useState(defaults);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>(
    {},
  );
  const [formError, setFormError] = useState("");
  const [discardOpen, setDiscardOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const saveLock = useRef(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const priceRef = useRef<HTMLInputElement>(null);
  const unitRef = useRef<HTMLInputElement>(null);
  const stockRef = useRef<HTMLInputElement>(null);
  const thresholdRef = useRef<HTMLInputElement>(null);
  const isDirty = Object.keys(defaults).some(
    (key) =>
      values[key as keyof FormValues] !== defaults[key as keyof FormValues],
  );
  const duplicateName =
    values.name.trim().length > 0 &&
    state.products.some(
      (item) =>
        item.id !== product?.id &&
        item.name.trim().toLocaleLowerCase() ===
          values.name.trim().toLocaleLowerCase(),
    );
  const parentHref = product ? `/products/${product.id}` : "/products";

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError("");
  }

  function focusFirstError(nextErrors: Partial<Record<keyof FormValues, string>>) {
    const first = (
      ["name", "price", "unit", "stock", "lowStockThreshold"] as const
    ).find((field) => nextErrors[field]);
    const refs = {
      name: nameRef,
      price: priceRef,
      unit: unitRef,
      stock: stockRef,
      lowStockThreshold: thresholdRef,
    };
    if (first) refs[first].current?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saveLock.current) return;
    const nextErrors: Partial<Record<keyof FormValues, string>> = {};
    const priceCentavos = parsePesoInputToCentavos(values.price);
    const stock = editing ? product?.stock ?? 0 : wholeNumber(values.stock);
    const threshold = wholeNumber(values.lowStockThreshold);

    if (!values.name.trim()) nextErrors.name = "Enter a product name.";
    if (priceCentavos === null) {
      nextErrors.price = "Enter a valid price with at most 2 decimal places.";
    } else if (priceCentavos <= 0) {
      nextErrors.price = "Enter a price greater than ₱0.00.";
    }
    if (!values.unit.trim()) {
      nextErrors.unit = 'Enter a selling unit, for example "pc".';
    }
    if (stock === null) {
      nextErrors.stock = "Enter a whole number, 0 or more.";
    }
    if (threshold === null) {
      nextErrors.lowStockThreshold = "Enter a whole number, 0 or more.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      focusFirstError(nextErrors);
      return;
    }

    if (priceCentavos === null || stock === null || threshold === null) {
      return;
    }

    const input: ProductInput = {
      name: values.name,
      priceCentavos,
      unit: values.unit,
      stock,
      lowStockThreshold: threshold,
      category: values.category,
    };
    saveLock.current = true;
    setSaving(true);
    const at = new Date().toISOString();
    const id = product?.id ?? createEntityId("P");
    const result = execute(
      product
        ? { type: "product.update", productId: product.id, at, input }
        : { type: "product.create", id, at, input },
    );

    if (!result.ok) {
      saveLock.current = false;
      setSaving(false);
      if (result.error.field && result.error.field in values) {
        const field = result.error.field as keyof FormValues;
        const next = {
          [field]: getDomainErrorMessage(result.error),
        };
        setErrors((current) => ({ ...current, ...next }));
        focusFirstError(next);
      } else {
        setFormError(getDomainErrorMessage(result.error));
      }
      return;
    }

    setValues((current) => ({
      ...current,
      price: formatPesoInput(priceCentavos),
    }));
    router.push(product ? parentHref : "/products");
  }

  function requestLeave() {
    if (isDirty) {
      setDiscardOpen(true);
    } else {
      router.push(parentHref);
    }
  }

  if (editing && !product) {
    return (
      <section className="space-y-4">
        <h1 className="m-0 text-2xl font-semibold">Product not found</h1>
        <p className="m-0 text-sm text-[#737c70]">
          This product is not available in the current demo data.
        </p>
        <Link className="font-semibold text-[#58744d] underline" href="/products">
          Back to products
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-2xl space-y-5">
      <header>
        <button
          className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 font-semibold text-[#58744d] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#688e5a]"
          type="button"
          onClick={requestLeave}
        >
          <span aria-hidden="true">←</span>
          Back
        </button>
        <p className="mb-1 text-xs font-bold uppercase tracking-[1.4px] text-[#688e5a]">
          Products
        </p>
        <h1 className="m-0 text-[clamp(26px,4vw,34px)] font-semibold tracking-[-1px]">
          {editing ? "Edit product" : "Add product"}
        </h1>
        <p className="mb-0 mt-2 text-sm text-[#737c70]">
          {editing
            ? "Update product details. Past sales keep their original price."
            : "Add an item and its starting stock to your store."}
        </p>
      </header>

      <form
        className="space-y-5 rounded-2xl border border-[#e4e8df] bg-white p-4 shadow-[0_2px_8px_rgb(38_48_39_/_3%)] sm:p-6"
        onSubmit={handleSubmit}
        noValidate
      >
        {formError && (
          <p className="m-0 rounded-lg bg-[#fbeaea] p-3 text-sm text-[#873b3b]" role="alert">
            {formError}
          </p>
        )}
        {duplicateName && (
          <p className="m-0 rounded-lg bg-[#fff2dc] p-3 text-sm text-[#79500f]" role="status">
            A product with this name already exists. You can still save it.
          </p>
        )}

        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Product name *</span>
          <input
            ref={nameRef}
            className="min-h-12 w-full rounded-lg border border-[#cfd8c8] bg-white px-3 text-base outline-none focus:border-[#688e5a] focus:ring-2 focus:ring-[#688e5a]/20"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "product-name-error" : undefined}
            autoComplete="off"
            required
          />
          {errors.name && (
            <span id="product-name-error" className="block text-sm text-[#873b3b]" role="alert">
              {errors.name}
            </span>
          )}
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="block text-sm font-semibold">Price *</span>
            <span className="flex min-h-12 items-center rounded-lg border border-[#cfd8c8] bg-white focus-within:border-[#688e5a] focus-within:ring-2 focus-within:ring-[#688e5a]/20">
              <span className="pl-3 text-sm text-[#737c70]" aria-hidden="true">₱</span>
              <input
                ref={priceRef}
                className="min-w-0 flex-1 border-0 bg-transparent px-2 text-base outline-none"
                inputMode="decimal"
                value={values.price}
                onChange={(event) => updateField("price", event.target.value)}
                onBlur={() => {
                  const parsed = parsePesoInputToCentavos(values.price);
                  if (parsed !== null) {
                    setValues((current) => ({
                      ...current,
                      price: formatPesoInput(parsed),
                    }));
                  }
                }}
                aria-invalid={Boolean(errors.price)}
                aria-describedby={errors.price ? "product-price-error" : "product-price-hint"}
                required
              />
            </span>
            <span id="product-price-hint" className="block text-xs text-[#737c70]">
              Use at most 2 decimal places.
            </span>
            {errors.price && (
              <span id="product-price-error" className="block text-sm text-[#873b3b]" role="alert">
                {errors.price}
              </span>
            )}
          </label>

          <label className="block space-y-1.5">
            <span className="block text-sm font-semibold">Selling unit *</span>
            <input
              ref={unitRef}
              className="min-h-12 w-full rounded-lg border border-[#cfd8c8] bg-white px-3 text-base outline-none focus:border-[#688e5a] focus:ring-2 focus:ring-[#688e5a]/20"
              value={values.unit}
              onChange={(event) => updateField("unit", event.target.value)}
              aria-invalid={Boolean(errors.unit)}
              aria-describedby={errors.unit ? "product-unit-error" : undefined}
              placeholder="e.g. pc"
              required
            />
            <span className="flex flex-wrap gap-2">
              {["pc", "pack", "sachet", "bottle", "can"].map((unit) => (
                <button
                  className="min-h-10 rounded-full border border-[#dfe5dc] px-3 text-xs font-medium text-[#465642] hover:bg-[#edf2e8]"
                  key={unit}
                  type="button"
                  onClick={() => updateField("unit", unit)}
                >
                  {unit}
                </button>
              ))}
            </span>
            {errors.unit && (
              <span id="product-unit-error" className="block text-sm text-[#873b3b]" role="alert">
                {errors.unit}
              </span>
            )}
          </label>
        </div>

        {editing ? (
          <div className="rounded-xl bg-[#f7f8f5] p-4">
            <p className="m-0 text-sm font-semibold">Current stock</p>
            <p className="mb-2 mt-1 text-sm text-[#59615a]">
              {product?.stock} {product?.unit}
            </p>
            <Link
              className="min-h-11 inline-flex items-center font-semibold text-[#58744d] underline underline-offset-2"
              href={`/inventory?product=${product?.id}`}
            >
              Manage in Inventory
            </Link>
          </div>
        ) : (
          <label className="block space-y-1.5">
            <span className="block text-sm font-semibold">Initial stock *</span>
            <input
              ref={stockRef}
              className="min-h-12 w-full rounded-lg border border-[#cfd8c8] bg-white px-3 text-base outline-none focus:border-[#688e5a] focus:ring-2 focus:ring-[#688e5a]/20"
              inputMode="numeric"
              value={values.stock}
              onChange={(event) => updateField("stock", event.target.value)}
              aria-invalid={Boolean(errors.stock)}
              aria-describedby={errors.stock ? "product-stock-error" : undefined}
              required
            />
            {errors.stock && (
              <span id="product-stock-error" className="block text-sm text-[#873b3b]" role="alert">
                {errors.stock}
              </span>
            )}
          </label>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="block text-sm font-semibold">Low-stock threshold</span>
            <input
              ref={thresholdRef}
              className="min-h-12 w-full rounded-lg border border-[#cfd8c8] bg-white px-3 text-base outline-none focus:border-[#688e5a] focus:ring-2 focus:ring-[#688e5a]/20"
              inputMode="numeric"
              value={values.lowStockThreshold}
              onChange={(event) =>
                updateField("lowStockThreshold", event.target.value)
              }
              aria-invalid={Boolean(errors.lowStockThreshold)}
              aria-describedby={
                errors.lowStockThreshold ? "product-threshold-error" : undefined
              }
              required
            />
            {errors.lowStockThreshold && (
              <span id="product-threshold-error" className="block text-sm text-[#873b3b]" role="alert">
                {errors.lowStockThreshold}
              </span>
            )}
          </label>
          <label className="block space-y-1.5">
            <span className="block text-sm font-semibold">Category</span>
            <input
              className="min-h-12 w-full rounded-lg border border-[#cfd8c8] bg-white px-3 text-base outline-none focus:border-[#688e5a] focus:ring-2 focus:ring-[#688e5a]/20"
              value={values.category}
              onChange={(event) => updateField("category", event.target.value)}
            />
          </label>
        </div>

        <div className="rounded-xl border border-dashed border-[#cfd8c8] bg-[#f7f8f5] p-4">
          <p className="m-0 text-sm font-semibold">Product image</p>
          <p className="mb-0 mt-1 text-xs text-[#737c70]">
            Optional. Images are not stored in this demo.
          </p>
          <div className="mt-3 grid size-20 place-items-center rounded-lg bg-[#edf2e8] text-2xl text-[#688e5a]" aria-hidden="true">
            □
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-[#e4e8df] pt-4 sm:flex-row sm:justify-end">
          <button
            className="min-h-11 rounded-lg border border-[#dfe5dc] px-4 font-semibold text-[#465642] hover:bg-[#f4f6f0]"
            type="button"
            onClick={requestLeave}
          >
            Cancel
          </button>
          <button
            className="min-h-11 rounded-lg bg-[#58744d] px-5 font-semibold text-white hover:bg-[#45633c] disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
            disabled={saving}
          >
            {saving ? "Saving…" : "Save product"}
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={discardOpen}
        title="Discard unsaved changes?"
        description="Your product changes will be lost."
        confirmLabel="Discard changes"
        destructive
        onCancel={() => setDiscardOpen(false)}
        onConfirm={() => router.push(parentHref)}
      />
    </section>
  );
}
