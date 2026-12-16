import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownRight,
  ArrowUpRight,
  ArrowRight,
  Package,
  ShoppingCart,
  Users,
  AlertTriangle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { apiGet, money, number, monthDates, params, localDate } from "../api";
import { Empty, Loading, Notice, DatePicker } from "../components/UI";
import Card from "../components/ui/Card";
import SectionHeader from "../components/ui/SectionHeader";

const stats = [
  {
    key: "revenue",
    label: "Ingresos por ventas",
    sub: "Ventas completadas",
  },
  {
    key: "cost_of_goods",
    label: "Costo de productos vendidos",
    sub: "Costo histórico de venta",
  },
  {
    key: "expenses",
    label: "Gastos operativos",
    sub: "Gastos registrados",
  },
  {
    key: "net_profit",
    label: "Utilidad neta estimada",
    sub: "Ingresos − costos − gastos",
  },
];

export default function Dashboard() {
  const [dates, setDates] = useState(monthDates);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!dates.start || !dates.end) return;
    let active = true;
    setLoading(true);
    setError("");
    apiGet(`/dashboard/summary?${params(dates)}`)
      .then((v) => {
        if (active) setData(v);
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [dates.start, dates.end]);
  return (
    <>
      <SectionHeader
        eyebrow="RESUMEN DEL NEGOCIO"
        // title="Pantalla Principal"
        description="Monitorea las operaciones y el desempeño de tu empresa."
        actions={
          <div
            className="date-filter"
            role="group"
            aria-label="Filtrar por periodo"
          >
            <label htmlFor="date-start">Periodo</label>
            <DatePicker
              name="date-start"
              aria-label="Fecha inicial"
              value={dates.start}
              max={dates.end < localDate() ? dates.end : localDate()}
              onChange={(value) => setDates({ ...dates, start: value })}
            />
            <span className="date-separator" aria-hidden="true">
              a
            </span>
            <DatePicker
              aria-label="Fecha final"
              value={dates.end}
              min={dates.start}
              max={localDate()}
              onChange={(value) => setDates({ ...dates, end: value })}
            />
          </div>
        }
      />
      <Notice>{error}</Notice>
      {loading ? (
        <Loading />
      ) : (
        data && (
          <>
            {/* <section className="welcome-banner" aria-labelledby="overview-title">
              <div>
                <span className="banner-kicker">VISTA GENERAL</span>
                <h2 id="overview-title">Tu negocio, en un solo lugar.</h2>
                <p>
                  Gestiona tu negocio con información clave y control total de cada operación.
                </p>
                <Link to="/reportes" className="banner-link">
                  Explorar reportes <ArrowRight size={17} />
                </Link>
              </div>
            </section> */}
            <section className="stats-grid" aria-label="Indicadores financieros">
              {stats.map(({ key, label, sub }) => (
                <article className="stat-card" key={key}>
                  <div className="stat-card-header">
                    <span>{label}</span>
                  </div>
                  <strong className="stat-value">{money(data[key])}</strong>
                  <div className="stat-footer">
                    <span>{sub}</span>
                    {key === "net_profit" &&
                      (Number(data.net_profit) >= 0 ? (
                        <ArrowUpRight size={16} className="text-green" />
                      ) : (
                        <ArrowDownRight size={16} className="text-red" />
                      ))}
                  </div>
                </article>
              ))}
            </section>
            <section className="dashboard-grid" aria-label="Desempeño comercial">
              <Card as="section" className="chart-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Resumen de ventas</h3>
                    <p>Ingresos diarios durante el periodo seleccionado</p>
                  </div>
                  <div className="legend">
                    <span className="legend-dot" />
                    Ventas
                  </div>
                </div>
                <div className="chart-container">
                  {data.chart.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={data.chart}
                        margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                      >
                        <CartesianGrid
                          vertical={false}
                          stroke="var(--border-subtle)"
                          strokeDasharray="4 4"
                        />
                        <XAxis
                          dataKey="date"
                          tickFormatter={(v) => v.slice(5)}
                          tickLine={false}
                          axisLine={false}
                          tick={{
                            fill: "var(--text-muted)",
                            fontSize: "var(--font-xs)",
                          }}
                          minTickGap={28}
                        />
                        <YAxis
                          tickFormatter={(v) => `$${number(v)}`}
                          tickLine={false}
                          axisLine={false}
                          tick={{
                            fill: "var(--text-muted)",
                            fontSize: "var(--font-xs)",
                          }}
                          width={78}
                        />
                        <Tooltip
                          formatter={(v) => [money(v), "Ventas"]}
                          labelFormatter={(v) => v}
                        />
                        <Area
                          type="monotone"
                          dataKey="sales"
                          stroke="var(--data-series)"
                          strokeWidth={3}
                          fill="var(--data-series)"
                          fillOpacity={0.12}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <Empty small text="Sin ventas en este periodo" />
                  )}
                </div>
              </Card>
              <Card as="section" className="ranking-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Mejores vendedores</h3>
                    <p>Por monto de ventas completadas</p>
                  </div>
                  <Link className="subtle-link" to="/vendedores">
                    Ver todos <ArrowRight size={15} />
                  </Link>
                </div>
                <div className="seller-ranking">
                  {!data.top_sellers.length ? (
                    <Empty small text="Aún no se han registrado ventas" />
                  ) : (
                    data.top_sellers.slice(0, 5).map((seller, index) => (
                      <div className="ranking-row" key={seller.id}>
                        <span className="rank-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div className="avatar avatar-small">
                          {seller.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="ranking-info">
                          <strong>{seller.name}</strong>
                          <small>{number(seller.sales_count)} ventas</small>
                        </div>
                        <strong className="ranking-total">
                          {money(seller.revenue)}
                        </strong>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </section>
            <section
              className="dashboard-grid dashboard-grid-bottom"
              aria-label="Indicadores operativos y alertas"
            >
              <Card as="section">
                <div className="panel-heading">
                  <div>
                    <h3>Indicadores operativos</h3>
                    <p>Registros activos y ventas</p>
                  </div>
                </div>
                <div className="mini-stats">
                  <div>
                    <ShoppingCart size={19} />
                    <strong>{number(data.sale_count)}</strong>
                    <span>Ventas realizadas</span>
                  </div>
                  <div>
                    <Package size={19} />
                    <strong>{number(data.active_products)}</strong>
                    <span>Productos activos</span>
                  </div>
                  <div>
                    <Users size={19} />
                    <strong>{number(data.active_customers)}</strong>
                    <span>Clientes activos</span>
                  </div>
                </div>
              </Card>
              <Card as="section">
                <div className="panel-heading">
                  <div>
                    <h3>Alertas de inventario</h3>
                    <p>Productos con stock bajo o agotado</p>
                  </div>
                  <Link className="subtle-link" to="/inventario">
                    Inventario <ArrowRight size={15} />
                  </Link>
                </div>
                {!data.low_stock.length ? (
                  <div className="all-good">
                    <span>✓</span> Tu inventario no tiene alertas.
                  </div>
                ) : (
                  <div className="alerts-list">
                    {data.low_stock.slice(0, 4).map((p) => (
                      <div className="alert-row" key={p.id}>
                        <div className="alert-icon">
                          <AlertTriangle size={17} />
                        </div>
                        <div>
                          <strong>{p.name}</strong>
                          <small>{p.sku}</small>
                        </div>
                        <span className="stock-low">{p.stock} disponibles</span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </section>
          </>
        )
      )}
    </>
  );
}
