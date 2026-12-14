import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import {
  apiGet,
  apiPost,
  money,
  number,
  localDate,
} from "../api";
import { Loading, Notice, Field } from "../components/UI";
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
          unit_price:
            item.unit_price === "" ? null : Number(item.unit_price),
        })),
      });

      setForm(initialForm());
      setSuccess("Venta registrada. Se actualizaron las existencias.");
      await loadCatalogs();
    } catch (err) {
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
                <input
                  className="control"
                  type="date"
                  required
                  value={form.sale_date}
                  onChange={(event) =>
                    setForm({ ...form, sale_date: event.target.value })
                  }
                />
              </Field>
              <Field label="Cliente" required>
                <select
                  className="control"
                  required
                  value={form.customer_id}
                  onChange={(event) =>
                    setForm({ ...form, customer_id: event.target.value })
                  }
                >
                  <option value="">Seleccionar cliente</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Vendedor" required>
                <select
                  className="control"
                  required
                  value={form.seller_id}
                  onChange={(event) =>
                    setForm({ ...form, seller_id: event.target.value })
                  }
                >
                  <option value="">Seleccionar vendedor</option>
                  {sellers.map((seller) => (
                    <option key={seller.id} value={seller.id}>
                      {seller.name}
                    </option>
                  ))}
                </select>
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
                return (
                  <div className="sale-item" key={index}>
                    <div className="sale-item-product">
                      <Field label="Producto" required>
                        <select
                          className="control"
                          value={item.product_id}
                          required
                          onChange={(event) =>
                            updateItem(
                              index,
                              "product_id",
                              event.target.value,
                            )
                          }
                        >
                          <option value="">Seleccionar...</option>
                          {products.map((candidate) => (
                            <option
                              key={candidate.id}
                              value={candidate.id}
                            >
                              {candidate.name} · stock {candidate.stock}
                            </option>
                          ))}
                        </select>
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
                        className="control"
                        value={item.unit_price}
                        onChange={(event) =>
                          updateItem(
                            index,
                            "unit_price",
                            event.target.value,
                          )
                        }
                      />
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

            <div className="form-grid sale-notes-grid">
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
            </div>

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
