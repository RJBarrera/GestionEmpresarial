import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import {
  apiGet,
  apiPost,
  money,
  number,
  localDate,
} from "../api";
import { Loading, Notice, Field, Select, DatePicker } from "../components/UI";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import SectionHeader from "../components/ui/SectionHeader";

const emptyItem = () => ({ product_id: "", quantity: 1, unit_price: "" });

const initialForm = () => ({
  sale_date: localDate(),
  customer_id: "",
  seller_id: "",
  notes: "",
  items: [emptyItem()],
});

export default function Sales() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(initialForm);

  const loadCatalogs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [p, c, v] = await Promise.all([
        apiGet("/products"),
        apiGet("/customers"),
        apiGet("/sellers"),
      ]);
      setProducts(p);
      setCustomers(c);
      setSellers(v);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalogs();
  }, [loadCatalogs]);

  const updateItem = (index, key, value) => {
    setForm((previous) => ({
      ...previous,
      items: previous.items.map((item, itemIndex) => {
        if (itemIndex !== index) return item;
        if (key === "product_id") {
          const product = products.find(
            (candidate) => candidate.id === Number(value),
          );
          return {
            ...item,
            product_id: value,
            unit_price: product ? String(product.sale_price) : "",
          };
        }
        return { ...item, [key]: value };
      }),
    }));
  };

  const saleTotal = useMemo(
    () =>
      form.items.reduce(
        (sum, item) =>
          sum + Number(item.quantity || 0) * Number(item.unit_price || 0),
        0,
      ),
    [form.items],
  );

  const articleCount = useMemo(
    () =>
      form.items.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0,
      ),
    [form.items],
  );

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      if (!form.customer_id) {
        throw new Error("Selecciona un cliente.");
      }
      if (!form.seller_id) {
        throw new Error("Selecciona un vendedor.");
      }
      if (!form.items.every(
        (item) => item.product_id && Number(item.quantity) > 0,
      )) {
        throw new Error("Selecciona productos y cantidades válidas.");
      }

      await apiPost("/sales", {
        ...form,
        customer_id: Number(form.customer_id),
        seller_id: Number(form.seller_id),
        items: form.items.map((item) => ({
          product_id: Number(item.product_id),
          quantity: Number(item.quantity),
          unit_price: Number(item.unit_price),
        })),
      });

      setForm(initialForm());
      setSuccess("Venta registrada. Se actualizaron las existencias.");
      await loadCatalogs();
    } catch (err) {
      if (err.code === "sale_price_changed") {
        const priceUpdates = Array.isArray(err.data?.prices)
          ? err.data.prices
          : [];
        const updatedPrices = new Map(
          priceUpdates.map(({ product_id, unit_price }) => [
            Number(product_id),
            String(unit_price),
          ]),
        );
        setProducts((current) =>
          current.map((product) =>
            updatedPrices.has(product.id)
              ? { ...product, sale_price: updatedPrices.get(product.id) }
              : product,
          ),
        );
        setForm((current) => ({
          ...current,
          items: current.items.map((item) => {
            const price = updatedPrices.get(Number(item.product_id));
            return price === undefined ? item : { ...item, unit_price: price };
          }),
        }));
      }
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setForm(initialForm());
    setError("");
  };

  return (
    <>
      {/* <SectionHeader
        eyebrow="OPERACIONES COMERCIALES"
        title="Registrar venta"
        description="Completa los datos de la operación y actualiza automáticamente el inventario."
      /> */}

      <Notice onClose={() => setError("")}>{error}</Notice>
      <Notice type="success" onClose={() => setSuccess("")}>
        {success}
      </Notice>

      {loading ? (
        <Loading />
      ) : (
        <Card className="sale-form-panel">
          <form onSubmit={submit}>
            <div className="sale-form-heading">
              <div>
                <span className="eyebrow">NUEVA OPERACIÓN</span>
                <h2>Datos de la venta</h2>
              </div>
            </div>

            <div className="form-grid three-columns sale-operation-grid">
              <Field label="Fecha de venta" required>
                <DatePicker
                  required
                  max={localDate()}
                  value={form.sale_date}
                  aria-label="Fecha de venta"
                  onChange={(value) =>
                    setForm({ ...form, sale_date: value })
                  }
                />
              </Field>
              <Field label="Cliente" required>
                <Select
                  required
                  value={form.customer_id}
                  onChange={(value) =>
                    setForm({ ...form, customer_id: value })
                  }
                  placeholder="Seleccionar cliente"
                  aria-label="Cliente"
                  options={customers.map((customer) => ({
                    value: String(customer.id),
                    label: customer.name,
                  }))}
                />
              </Field>
              <Field label="Vendedor" required>
                <Select
                  required
                  value={form.seller_id}
                  onChange={(value) =>
                    setForm({ ...form, seller_id: value })
                  }
                  placeholder="Seleccionar vendedor"
                  aria-label="Vendedor"
                  options={sellers.map((seller) => ({
                    value: String(seller.id),
                    label: seller.name,
                  }))}
                />
              </Field>
            </div>

            {(!products.length ||
              !customers.length ||
              !sellers.length) && (
              <Notice>
                Para registrar ventas necesitas al menos un producto, cliente
                y vendedor activos.
              </Notice>
            )}

            <div className="sale-items-header">
              <h3>Productos de la venta</h3>
              <Button
                variant="outline"
                type="button"
                className="btn-small"
                onClick={() =>
                  setForm({
                    ...form,
                    items: [...form.items, emptyItem()],
                  })
                }
              >
                <Plus size={15} />
                Agregar producto
              </Button>
            </div>

            <div className="sale-items">
              {form.items.map((item, index) => {
                const product = products.find(
                  (candidate) =>
                    candidate.id === Number(item.product_id),
                );
                const subtotal =
                  Number(item.quantity || 0) * Number(item.unit_price || 0);
                return (
                  <div className="sale-item" key={index}>
                    <div className="sale-item-product">
                      <Field label="Producto" required>
                        <Select
                          value={item.product_id}
                          required
                          onChange={(value) =>
                            updateItem(
                              index,
                              "product_id",
                              value,
                            )
                          }
                          placeholder="Seleccionar producto"
                          aria-label={`Producto ${index + 1}`}
                          options={products.map((candidate) => ({
                            value: String(candidate.id),
                            label: `${candidate.name} · stock ${candidate.stock}`,
                          }))}
                        />
                      </Field>
                      {product && (
                        <small className="stock-hint">
                          Disponibles: {product.stock}
                        </small>
                      )}
                    </div>

                    <Field label="Cantidad" required>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        required
                        className="control"
                        value={item.quantity}
                        onChange={(event) =>
                          updateItem(index, "quantity", event.target.value)
                        }
                      />
                    </Field>

                    <Field label="Precio unitario" required>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        readOnly
                        className="control"
                        value={item.unit_price}
                      />
                      <small className="sale-item-subtotal">
                        Subtotal: {money(subtotal)}
                      </small>
                    </Field>

                    <div className="sale-item-remove">
                      <button
                        type="button"
                        className="icon-button icon-danger"
                        title="Quitar producto"
                        aria-label={`Quitar producto ${index + 1}`}
                        disabled={form.items.length === 1}
                        onClick={() =>
                          setForm({
                            ...form,
                            items: form.items.filter(
                              (_, itemIndex) => itemIndex !== index,
                            ),
                          })
                        }
                      >
                        <X size={18} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* APARTADO PARA NOTAS DE VENTA */}
            {/* <div className="form-grid sale-notes-grid">
              <Field label="Notas de la venta (opcional)">
                <textarea
                  className="control"
                  rows="3"
                  value={form.notes}
                  onChange={(event) =>
                    setForm({ ...form, notes: event.target.value })
                  }
                />
              </Field>
            </div> */}

            <div className="sale-summary">
              <div>
                <span>Artículos</span>
                <strong>{number(articleCount)}</strong>
              </div>
              <div className="sale-grand-total">
                <span>Total a registrar</span>
                <strong>{money(saleTotal)}</strong>
              </div>
            </div>

            <div className="form-footer sale-form-footer">
              <Button
                variant="quiet"
                type="button"
                onClick={resetForm}
              >
                Limpiar
              </Button>
              <Button
                type="submit"
                disabled={
                  saving ||
                  !products.length ||
                  !customers.length ||
                  !sellers.length
                }
              >
                {saving ? "Registrando..." : "Registrar venta"}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </>
  );
}
