import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Edit3,
  Plus,
  Search,
  Trash2,
  UserRoundCheck,
  UserRoundX,
  RotateCcw,
  UsersRound,
} from "lucide-react";
import {
  apiGet,
  apiPost,
  apiPut,
  apiPatch,
  apiDelete,
  number,
} from "../api";
import { Modal, Empty, Loading, Notice, Field, Status } from "../components/UI";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import SectionHeader from "../components/ui/SectionHeader";

const fresh = () => ({
  username: "",
  name: "",
  password: "",
});

export default function Users() {
  const { currentUser } = useOutletContext();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(fresh);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setRows(await apiGet("/users"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () =>
      rows.filter((row) =>
        `${row.username} ${row.name}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [rows, search],
  );

  const activeCount = rows.filter((row) => row.active).length;
  const inactiveCount = rows.length - activeCount;

  const openCreate = () => {
    setEditing(null);
    setForm(fresh());
    setError("");
    setModal(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({ username: row.username, name: row.name, password: "" });
    setError("");
    setModal(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editing) {
        await apiPut(`/users/${editing.id}`, {
          username: form.username,
          name: form.name,
          password: form.password || null,
        });
        setSuccess("Usuario actualizado correctamente.");
      } else {
        await apiPost("/users", form);
        setSuccess("Usuario creado correctamente.");
      }
      setModal(false);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const disable = async (row) => {
    if (!window.confirm(`¿Deshabilitar al usuario "${row.username}"?`)) return;
    try {
      await apiPatch(`/users/${row.id}/disable`);
      setSuccess("Usuario deshabilitado.");
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const enable = async (row) => {
    try {
      await apiPatch(`/users/${row.id}/enable`);
      setSuccess("Usuario habilitado.");
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (row) => {
    if (
      !window.confirm(
        `¿Eliminar definitivamente al usuario "${row.username}"? Esta acción no se puede deshacer.`,
      )
    )
      return;
    try {
      await apiDelete(`/users/${row.id}`);
      setSuccess("Usuario eliminado.");
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <SectionHeader
        eyebrow="ADMINISTRACIÓN / SEGURIDAD"
        // title="Usuarios"
        description="Crea y administra las cuentas con acceso al sistema."
        actions={
          <Button onClick={openCreate}>
            <Plus size={18} />
            Nuevo usuario
          </Button>
        }
      />
      <Notice onClose={() => setError("")}>{error}</Notice>
      <Notice type="success" onClose={() => setSuccess("")}>
        {success}
      </Notice>

      <section className="user-stats" aria-label="Resumen de usuarios">
        <Card className="user-stat">
          <UsersRound size={20} />
          <div>
            <strong>{number(rows.length)}</strong>
            <span>Total de usuarios</span>
          </div>
        </Card>
        <Card className="user-stat">
          <UserRoundCheck size={20} />
          <div>
            <strong>{number(activeCount)}</strong>
            <span>Usuarios habilitados</span>
          </div>
        </Card>
        <Card className="user-stat">
          <UserRoundX size={20} />
          <div>
            <strong>{number(inactiveCount)}</strong>
            <span>Usuarios deshabilitados</span>
          </div>
        </Card>
      </section>

      <Card className="table-panel">
        <div className="table-toolbar">
          <div>
            <h3>Listado de usuarios</h3>
            <p>{number(filtered.length)} cuentas mostradas</p>
          </div>
          <div className="search-box">
            <Search size={18} />
            <input
              aria-label="Buscar usuario"
              placeholder="Buscar usuario..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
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
                  <th>USUARIO</th>
                  <th>NOMBRE</th>
                  <th>ESTATUS</th>
                  <th className="actions-heading">ACCIONES</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => {
                  const isCurrent = row.id === currentUser?.id;
                  return (
                    <tr key={row.id}>
                      <td>
                        <div className="primary-cell">
                          <div className="avatar">
                            {row.name.charAt(0).toUpperCase()}
                          </div>
                          <strong>{row.username}</strong>
                        </div>
                      </td>
                      <td>{row.name}</td>
                      <td>
                        <Status
                          active={row.active}
                          activeLabel="Habilitado"
                          inactiveLabel="Deshabilitado"
                        />
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            className="icon-button"
                            title="Editar"
                            aria-label={`Editar usuario ${row.username}`}
                            onClick={() => openEdit(row)}
                          >
                            <Edit3 size={17} />
                          </button>
                          {row.active ? (
                            <button
                              className="icon-button"
                              title="Deshabilitar"
                              aria-label={`Deshabilitar usuario ${row.username}`}
                              onClick={() => disable(row)}
                              disabled={isCurrent}
                            >
                              <UserRoundX size={17} />
                            </button>
                          ) : (
                            <button
                              className="icon-button"
                              title="Habilitar"
                              aria-label={`Habilitar usuario ${row.username}`}
                              onClick={() => enable(row)}
                            >
                              <RotateCcw size={17} />
                            </button>
                          )}
                          <button
                            className="icon-button icon-danger"
                            title="Eliminar"
                            aria-label={`Eliminar usuario ${row.username}`}
                            onClick={() => remove(row)}
                            disabled={isCurrent}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            text={
              search
                ? "No se encontraron usuarios."
                : "Crea el primer usuario adicional."
            }
          />
        )}
      </Card>

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title={editing ? "Editar usuario" : "Crear usuario"}
        width="610px"
      >
        <form onSubmit={submit}>
          <Notice>{error}</Notice>
          <div className="form-grid">
            <Field label="Usuario" required>
              <input
                className="control"
                required
                maxLength={100}
                value={form.username}
                onChange={(event) =>
                  setForm({ ...form, username: event.target.value })
                }
              />
            </Field>
            <Field label="Nombre" required>
              <input
                className="control"
                required
                maxLength={180}
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
              />
            </Field>
            <div className="field-wide">
              <Field
                label={
                  editing
                    ? "Nueva contraseña (opcional)"
                    : "Contraseña"
                }
                required={!editing}
                hint={
                  editing
                    ? "Déjala vacía para conservar la contraseña actual."
                    : "Mínimo 12 caracteres."
                }
              >
                <input
                  className="control"
                  type="password"
                  minLength={editing ? 12 : 12}
                  maxLength={128}
                  required={!editing}
                  autoComplete={editing ? "new-password" : "off"}
                  value={form.password}
                  onChange={(event) =>
                    setForm({ ...form, password: event.target.value })
                  }
                />
              </Field>
            </div>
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
              {saving
                ? "Guardando..."
                : editing
                  ? "Guardar cambios"
                  : "Crear usuario"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
