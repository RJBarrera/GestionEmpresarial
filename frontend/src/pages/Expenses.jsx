import { useEffect, useState } from "react";
import { Edit3, Plus, Search, Trash2 } from "lucide-react";
import {
  apiGet,
  apiPost,
  apiPut,
  apiDelete,
  money,
  localDate,
  shortDate,
} from "../api";
import { Empty, Field, Loading, Modal, Notice, Select, DatePicker } from "../components/UI";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import SectionHeader from "../components/ui/SectionHeader";

const expenseCategories = [
  "Operación",
  "Servicios",
  "Renta",
  "Nómina",
  "Transporte",
  "Publicidad",
  "Otros",
];

const fresh = () => ({
  expense_date: localDate(),
  description: "",
  category: "Operación",
  amount: "",
});

export default function Expenses() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(fresh);
  const [modal, setModal] = useState(false);
  const load = async () => {
    setLoading(true);
    try {
      setRows(await apiGet("/expenses"));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const open = (row = null) => {
    setEditing(row);
    setForm(
      row
        ? {
            expense_date: row.expense_date,
            description: row.description,
            category: row.category,
            amount: row.amount,
          }
        : fresh(),
    );
    setModal(true);
    setError("");
  };
  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editing) await apiPut(`/expenses/${editing.id}`, form);
      else await apiPost("/expenses", form);
      setModal(false);
      setSuccess("Gasto guardado correctamente.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };
  const remove = async (row) => {
    if (!window.confirm(`¿Eliminar el gasto "${row.description}"?`)) return;
    try {
      await apiDelete(`/expenses/${row.id}`);
      setSuccess("Gasto eliminado.");
      await load();
    } catch (e) {
      setError(e.message);
    }
  };
  const filtered = rows.filter((r) =>
    `${r.description} ${r.category} ${r.expense_date}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  return (
    <>
      <SectionHeader
        eyebrow="CONTROL FINANCIERO"
        // title="Gastos"
        description="Registra los egresos operativos utilizados para calcular la utilidad."
        actions={
          <Button onClick={() => open()}>
            <Plus size={18} />
            Registrar gasto
          </Button>
        }
      />
      <Notice>{error}</Notice>
      <Notice type="success">{success}</Notice>
      <Card className="table-panel">
        <div className="table-toolbar">
          <div>
            <h3>Historial de gastos</h3>
            <p>
              Total registrado:{" "}
              {money(rows.reduce((s, r) => s + Number(r.amount), 0))}
            </p>
          </div>
          <div className="search-box">
            <Search size={18} />
            <input
              aria-label="Buscar gasto"
              placeholder="Buscar gasto..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        {loading ? (
          <Loading />
        ) : filtered.length ? (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>FECHA</th>
                  <th>CONCEPTO</th>
                  <th>CATEGORÍA</th>
                  <th>IMPORTE</th>
                  <th className="actions-heading">ACCIONES</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td>{shortDate(r.expense_date)}</td>
                    <td>
                      <strong>{r.description}</strong>
                    </td>
                    <td>{r.category}</td>
                    <td>
                      <strong>{money(r.amount)}</strong>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="icon-button"
                          title="Editar"
                          aria-label={`Editar gasto ${r.description}`}
                          onClick={() => open(r)}
                        >
                          <Edit3 size={17} />
                        </button>
                        <button
                          className="icon-button icon-danger"
                          title="Eliminar"
                          aria-label={`Eliminar gasto ${r.description}`}
                          onClick={() => remove(r)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty text="Todavía no hay gastos registrados." />
        )}
      </Card>
      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title={editing ? "Editar gasto" : "Registrar gasto"}
      >
        <form onSubmit={submit}>
          <Notice>{error}</Notice>
          <div className="form-grid">
            <Field label="Fecha" required>
              <DatePicker
                required
                max={localDate()}
                value={form.expense_date}
                aria-label="Fecha del gasto"
                onChange={(value) =>
                  setForm({ ...form, expense_date: value })
                }
              />
            </Field>
            <Field label="Categoría" required>
              <Select
                required
                value={form.category}
                onChange={(value) =>
                  setForm({ ...form, category: value })
                }
                placeholder="Seleccionar categoría"
                aria-label="Categoría"
                options={expenseCategories}
              />
            </Field>
            <Field label="Concepto" required>
              <input
                className="control"
                required
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </Field>
            <Field label="Importe ($ MXN)" required>
              <input
                className="control"
                type="number"
                required
                step="0.01"
                min="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </Field>
          </div>
          <div className="form-footer">
            <Button
              variant="quiet"
              type="button"
              onClick={() => setModal(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Guardar gasto"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
