# Contexto completo del proyecto — GestionEmpresarial

> Documento de referencia generado a partir del codigo existente. Describe el comportamiento actual, la estructura, las convenciones visuales y los puntos que deben preservar cambios futuros.

## 1. Resumen ejecutivo

**GestionEmpresarial** es un MVP full-stack para administrar operaciones basicas de una empresa: inventario, clientes, vendedores, ventas, gastos y reportes.

- Frontend: React 19 + Vite 7, ejecutado en el navegador.
- Backend: FastAPI con Python y SQLAlchemy 2.
- Base de datos: PostgreSQL 17 mediante Docker o una conexion externa.
- API base: `/api`.
- Desarrollo local:
  - Frontend: `http://localhost:5173`
  - Backend: `http://localhost:8000`
  - Documentacion FastAPI: `http://localhost:8000/docs`
  - PostgreSQL: `127.0.0.1:5432`
- Idioma de la interfaz y datos: espanol.
- Moneda actual: MXN.
- Existe autenticacion basica con usuario manual y contrasena protegida.
- No existen perfiles, permisos por rol ni recuperacion de contrasena.
- Es un prototipo funcional de desarrollo local; no debe exponerse a datos personales reales sin HTTPS y controles adicionales.

## 2. Mapa del repositorio

```text
GestionEmpresarial/
├── README.md
├── docker-compose.yml
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── init_db.py
│   │   └── routers/
│   │       ├── catalogs.py
│   │       ├── sales.py
│   │       ├── expenses.py
│   │       ├── analytics.py
│   │       ├── auth.py
│   │       └── users.py
│   ├── tests/
│   │   └── test_api.py
│   ├── requirements.txt
│   └── .venv/
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── main.jsx
    │   ├── api.js
    │   ├── styles.css
    │   ├── components/
    │   │   ├── Layout.jsx
    │   │   ├── UI.jsx
    │   │   └── ui/
    │   │       ├── Badge.jsx
    │   │       ├── Button.jsx
    │   │       ├── Card.jsx
    │   │       ├── Container.jsx
    │   │       └── SectionHeader.jsx
    │   ├── data/
    │   │   └── navigation.js
    │   └── pages/
    │       ├── Dashboard.jsx
    │       ├── Catalog.jsx
    │       ├── Sales.jsx
    │       ├── Expenses.jsx
    │       └── Reports.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

Directorios generados o dependencias locales, excluidos del control de cambios:

- `backend/.venv/`
- `frontend/node_modules/`
- `frontend/dist/`
- archivos `.env`

## 3. Tecnologias y versiones declaradas

### Frontend

| Elemento | Uso |
|---|---|
| React 19 | Componentes de interfaz y estado local |
| React DOM 19 | Montaje de la aplicacion |
| React Router DOM 7 | Navegacion por rutas y navegacion entre paginas |
| Vite 7 | Servidor de desarrollo y empaquetado |
| `@vitejs/plugin-react` 5 | Transformacion JSX mediante Vite |
| Recharts 3 | Graficas del Dashboard |
| lucide-react | Iconografia |
| CSS plano | Sistema visual completo en `frontend/src/styles.css` |

Scripts disponibles:

- `npm run dev`: inicia Vite con acceso en `0.0.0.0`.
- `npm run build`: genera el paquete de produccion.
- `npm run preview`: sirve una compilacion existente.

### Backend

| Elemento | Uso |
|---|---|
| Python 3.11 o superior | Lenguaje y runtime |
| FastAPI >=0.115,<1 | API HTTP y validacion OpenAPI |
| Uvicorn [standard] >=0.30,<1 | Servidor ASGI |
| SQLAlchemy >=2.0,<3 | ORM y construccion de consultas |
| psycopg[binary] >=3.2,<4 | Controlador PostgreSQL |
| Pydantic >=2.6,<3 | Schemas de entrada y salida |
| python-dotenv >=1.0,<2 | Carga de variables de entorno |
| PyJWT >=2.10,<3 | Firma y validacion de sesiones JWT |
| argon2-cffi >=25,<26 | Hash Argon2id de contrasenas |
| pytest >=9,<10 | Pruebas backend |
| httpx2 >=2.18,<3 | Cliente HTTP usado por TestClient |

La base de datos se declara mediante `DATABASE_URL`.

Valor predeterminado:

```text
postgresql+psycopg://gestion:gestion@localhost:5432/gestion_empresa
```

Configuracion CORS predeterminada:

```text
http://localhost:5173
http://127.0.0.1:5173
```

Puede reemplazarse con `CORS_ORIGINS` como lista separada por comas.

## 4. Inicio del proyecto

### Base de datos

Desde la raiz:

```powershell
docker compose up -d
```

El servicio crea:

- Usuario: `gestion`
- Contraseña: desarrollo: `gestion`
- Base: `gestion_empresa`
- Puerto local: `5432`
- Volumen persistente: `gestion_pgdata`

La contraseña y credenciales son exclusivamente de desarrollo. No deben usarse en produccion.

### Backend

Desde `backend/`:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m app.init_db
python -m uvicorn app.main:app --reload
```

`app.init_db` crea o verifica las tablas. No usa migraciones Alembic y no contiene datos semilla.

### Frontend

Desde `frontend/`:

```powershell
npm install
npm run dev
```

`VITE_API_URL` puede configurar otra URL de API. Si no existe, usa `http://localhost:8000/api`.

## 5. Arquitectura backend

### Composicion

El backend utiliza una arquitectura monolitica por modulos:

- `main.py`: crea la aplicacion, CORS y registra routers.
- `database.py`: motor SQLAlchemy, sesion y dependencia `get_db`.
- `models.py`: entidades persistidas y restricciones.
- `schemas.py`: modelos Pydantic de entrada y salida.
- `routers/catalogs.py`: productos, clientes y vendedores.
- `routers/sales.py`: ventas y anulacion.
- `routers/expenses.py`: gastos operativos.
- `routers/analytics.py`: dashboard y reportes.
- `routers/auth.py`: login, logout y usuario actual.
- `routers/users.py`: administracion de cuentas.

Cada request depende de una sesion SQLAlchemy que se cierra al finalizar.

### CORS

FastAPI permite metodos:

- `GET`
- `POST`
- `PUT`
- `PATCH`
- `DELETE`

Los encabezados permitidos son `Content-Type` y `Authorization`. No existe configuracion real de autenticacion; `Authorization` esta habilitado a nivel CORS.

### Base de datos

`database.py` activa `pool_pre_ping=True`. La URL puede provenir de `.env` cargado desde `backend/.env`.

Los esquemas se crean con `Base.metadata.create_all()`, sin migraciones ni versionado de esquema.

## 6. Modelo de datos

### Product — `products`

Campos principales:

- `id`
- `sku`, unico, longitud maxima 64
- `name`, longitud maxima 180
- `category`, default `General`
- `cost_price`, numeric 14,2
- `sale_price`, numeric 14,2
- `stock`, entero
- `min_stock`, entero, default 5
- `active`
- `is_admin`: identifica al administrador único
- `created_at`

Restricciones:

- Costos y precios no pueden ser negativos.
- Stock y stock minimo no pueden ser negativos.
- El SKU es unico.

### Customer — `customers`

- `id`
- `name`
- `email`, opcional
- `phone`, opcional
- `notes`, opcional
- `active`
- `created_at`

### Seller — `sellers`

- `id`
- `name`
- `email`, opcional
- `phone`, opcional
- `active`
- `created_at`

### Sale — `sales`

- `id`
- `sale_date`
- `customer_id` -> `customers.id`
- `seller_id` -> `sellers.id`
- `total`
- `cost_total`
- `status`: `completed` o `cancelled`
- `notes`, opcional
- `created_at`

Relacion:

- Una venta tiene muchos `SaleItem`.
- `SaleItem.sale_id` usa `ON DELETE CASCADE`.
- Cliente y vendedor usan `ON DELETE RESTRICT`.

### SaleItem — `sale_items`

- `id`
- `sale_id` -> `sales.id`
- `product_id` -> `products.id`
- `product_name`: copia historica del nombre al momento de la venta
- `quantity`
- `unit_price`: precio historico de la linea
- `unit_cost`: costo historico de la linea
- `subtotal`

El nombre del producto, precio unitario y costo unitario se guardan en la linea para conservar el historial aun si el catalogo cambia despues.

Restricciones:

- Cantidad mayor que cero.
- Precio unitario y costo unitario no negativos.
- `product_id` usa `ON DELETE RESTRICT`.

### Expense — `expenses`

- `id`
- `expense_date`
- `description`
- `category`, default `Operacion`
- `amount`, positivo
- `created_at`

### User — `users`

- `id`
- `username`, unico
- `name`
- `password_hash`: hash Argon2id, nunca texto plano
- `active`
- `created_at`

Los usuarios se crean o actualizan manualmente mediante `python -m app.create_user`.

## 7. API actual

Todos los endpoints siguientes estan bajo `/api`, salvo `/health` que esta directamente en la raiz.

### Estado

| Metodo | Ruta | Funcion |
|---|---|---|
| GET | `/health` | Retorna `{ "status": "ok" }` |

### Autenticacion

| Metodo | Ruta | Funcion |
|---|---|---|
| POST | `/api/auth/login` | Valida usuario y contraseña; crea una cookie HttpOnly |
| GET | `/api/auth/me` | Retorna el usuario autenticado |
| POST | `/api/auth/logout` | Elimina la cookie de sesion |

La sesion dura ocho horas y se firma con `AUTH_SECRET` mediante HS256.
La contraseña se valida contra un hash Argon2id con costo de memoria y tiempo configurados.
La cookie usa `HttpOnly`, `SameSite=Lax` y puede activar `Secure` mediante `AUTH_COOKIE_SECURE=true`.

Todos los endpoints de catálogos, ventas, gastos y analítica requieren `require_user`.

### Usuarios

| Metodo | Ruta | Funcion |
|---|---|---|
| GET | `/api/users` | Lista todas las cuentas |
| POST | `/api/users` | Crea una cuenta activa |
| PUT | `/api/users/{id}` | Modifica usuario, nombre y contraseña opcional |
| PATCH | `/api/users/{id}/enable` | Habilita una cuenta |
| PATCH | `/api/users/{id}/disable` | Deshabilita una cuenta |
| DELETE | `/api/users/{id}` | Elimina definitivamente una cuenta |

No se permite deshabilitar ni eliminar el usuario de la sesión actual.
No se permite deshabilitar ni eliminar el ultimo usuario activo para evitar bloquear el acceso.

### Catalogos

| Metodo | Ruta | Funcion |
|---|---|---|
| GET | `/api/products/next-sku` | Obtiene el siguiente SKU numerico |
| GET | `/api/products` | Lista productos activos |
| GET | `/api/products?include_inactive=true` | Incluye productos inactivos |
| POST | `/api/products` | Crea producto y genera SKU en el backend |
| PUT | `/api/products/{id}` | Edita producto; conserva el SKU |
| DELETE | `/api/products/{id}` | Desactiva producto |
| PATCH | `/api/products/{id}/restore` | Reactiva producto |
| GET | `/api/customers` | Lista clientes activos |
| POST | `/api/customers` | Crea cliente |
| PUT | `/api/customers/{id}` | Edita cliente |
| DELETE | `/api/customers/{id}` | Desactiva cliente |
| PATCH | `/api/customers/{id}/restore` | Reactiva cliente |
| GET | `/api/sellers` | Lista vendedores activos |
| POST | `/api/sellers` | Crea vendedor |
| PUT | `/api/sellers/{id}` | Edita vendedor |
| DELETE | `/api/sellers/{id}` | Desactiva vendedor |
| PATCH | `/api/sellers/{id}/restore` | Reactiva vendedor |

El siguiente SKU se calcula a partir del mayor SKU puramente numerico y se rellena a seis digitos. La escritura utiliza `pg_advisory_xact_lock(728391)` para reducir colisiones concurrentes. Esto es especifico de PostgreSQL.

Las desactivaciones son bajas logicas: no eliminan la entidad ni alteran ventas historicas.

### Ventas

| Metodo | Ruta | Funcion |
|---|---|---|
| GET | `/api/sales` | Historial, limite interno de 500 |
| POST | `/api/sales` | Crea venta y mueve existencias |
| POST | `/api/sales/{id}/cancel` | Anula venta y restaura existencias |

Reglas de venta:

1. Cliente y vendedor deben existir y estar activos.
2. Los items se agrupan por `product_id`.
3. Las filas de producto se bloquean con `FOR UPDATE`.
4. Se valida el stock para la cantidad acumulada.
5. El precio de cada linea siempre se toma de `Product.sale_price` en PostgreSQL; el precio recibido se usa solo para detectar si cambio durante la captura.
6. Si el precio recibido difiere del actual, se devuelve 409 con el precio vigente y se revierte toda la transaccion; el cliente debe revisar el nuevo total y volver a confirmar.
7. Si falta stock, se devuelve 409 y se revierte toda la transaccion.
8. Se crea `Sale` con estado `completed`.
9. Se crean `SaleItem` con nombre, precio y costo historicos.
10. Se resta el stock de cada producto.
11. Se hace `commit` de toda la operacion.

Al anular:

- Una venta ya anulada no puede volver a anularse.
- Se bloquean los items y productos.
- Se suma nuevamente la cantidad vendida al stock.
- Se cambia el estado a `cancelled`.
- La venta historica no se elimina.

### Gastos

| Metodo | Ruta | Funcion |
|---|---|---|
| GET | `/api/expenses` | Historial, limite interno de 500 |
| POST | `/api/expenses` | Crea gasto |
| PUT | `/api/expenses/{id}` | Edita gasto |
| DELETE | `/api/expenses/{id}` | Elimina gasto |

Categorias actuales en la interfaz:

- Operacion
- Servicios
- Renta
- Nomina
- Transporte
- Publicidad
- Otros

No existe una tabla de categorias ni validacion backend cerrada para categorias.

### Dashboard y reportes

| Metodo | Ruta | Funcion |
|---|---|---|
| GET | `/api/dashboard/summary?start=...&end=...` | Resumen financiero y operativo |
| GET | `/api/reports/sales?start=...&end=...&seller_id=...` | Reporte tabular filtrado |

El dashboard calcula:

- Ingresos: suma de `Sale.total` con estado `completed`.
- Costo de mercancia vendida: suma de `Sale.cost_total`.
- Utilidad bruta: ingresos menos costo.
- Gastos: suma de `Expense.amount`.
- Utilidad neta estimada: utilidad bruta menos gastos.
- Conteos de productos, clientes y vendedores activos.
- Ventas por dia.
- Mejores vendedores por ingreso.
- Productos cuyo stock es menor o igual al minimo.

El rango debe tener una fecha inicial no posterior a la final.

La grafica diaria cubre cada dia si el rango es menor o igual a 366 dias. Rangos mayores reciben solo los dias que tienen ventas.

El reporte incluye hasta 2,000 filas y puede filtrarse por vendedor. Los totales de reportes solo incluyen ventas completadas.

## 8. Arquitectura frontend

### Entrada y rutas

`main.jsx` monta `App` dentro de `React.StrictMode`.

`App.jsx` usa `BrowserRouter` y las rutas:

| Ruta | Componente | Modulo |
|---|---|---|
| `/` | `Dashboard` | Pantalla Principal |
| `/inventario` | `Catalog kind="products"` | Inventario |
| `/clientes` | `Catalog kind="customers"` | Clientes |
| `/vendedores` | `Catalog kind="sellers"` | Vendedores |
| `/ventas` | `Sales` | Ventas |
| `/gastos` | `Expenses` | Gastos |
| `/reportes` | `Reports` | Reportes |
| `/usuarios` | `Users` | Usuarios |
| Cualquier otra | Redirect a `/` | Navegacion desconocida |

Todas las rutas hijas se renderizan dentro de `Layout` y su `<Outlet />`.

Antes de resolver las rutas protegidas, `App.jsx` consulta `/api/auth/me`.
Si no existe sesion valida, muestra `Login.jsx`; si existe, renderiza la aplicacion.
`Login.jsx` ofrece usuario, contraseña con opcion de visibilidad y cierre de sesion desde el sidebar.

La ruta `/ventas` muestra directamente el formulario fijo de registro.
El botón del topbar de Registrar venta navega a `/ventas`.

### Navegacion

`Layout.jsx` contiene:

- Sidebar fija en escritorio.
- Sidebar deslizable y con backdrop en dispositivos moviles.
- Manejo de foco y Escape para el menu movil.
- Topbar pegajosa.
- Migas basicas con el nombre de la seccion.
- Fecha local en espanol.
- Boton rapido para registrar una venta.
- `<main id="main-content">`.

El sidebar se oculta por CSS y se transforma desde `-100%` debajo de 56.25rem.

### Comunicacion con API

`api.js` centraliza:

- `VITE_API_URL` o `http://localhost:8000/api`.
- `credentials: "include"` para enviar y recibir la cookie de sesion.
- Serializacion de bodies JSON.
- `Content-Type: application/json`.
- Captura de errores de conexion.
- Lectura de `response.detail`.
- Helpers `apiGet`, `apiPost`, `apiPut`, `apiPatch`, `apiDelete`.
- Formateo MXN.
- Formateo de fechas.
- Fechas locales para evitar desfases de zona horaria.
- Construccion de query strings.

No existe React Query, Redux ni un store global. Cada pagina administra su propio estado con `useState`, `useEffect`, `useCallback`, `useMemo` y props.

### Componentes compartidos

- `Button`: variantes `primary`, `outline`, `quiet`.
- `Card`: elemento configurable mediante `as`; agrega la clase `.panel`.
- `Container`: contenedor configurable.
- `SectionHeader`: titulo, eyebrow, descripcion y acciones.
- `Badge`: badge visual por tono.
- `Modal`: dialogo accesible con foco inicial, atrapamiento de Tab, Escape y restauracion de foco.
- `Empty`: estado vacio.
- `Loading`: estado de carga.
- `Notice`: aviso de error o exito.
- `Field`: envoltorio de etiqueta y campo.
- `Status`: estado activo/inactivo o completada/anulada.

## 9. Funcionamiento de cada apartado

### Pantalla Principal

Pagina de resumen comercial.

- Usa el mes actual por defecto.
- Permite elegir fechas inicial y final.
- Solicita `/dashboard/summary`.
- Muestra ingresos, costo, gastos y utilidad neta.
- Presenta grafica de ventas diarias con Recharts.
- Lista los mejores vendedores.
- Muestra indicadores operativos.
- Muestra hasta cuatro alertas de inventario.
- Los datos de una request cancelada se ignoran si cambian las fechas.

Calculo visual:

- Utilidad neta negativa: icono rojo.
- Utilidad neta positiva o cero: icono verde.

### Inventario

Usa el componente `Catalog` con `kind="products"`.

- Solicita el siguiente SKU al crear un producto.
- Permite buscar en todos los campos visibles.
- Puede mostrar registros inactivos.
- Permite crear, editar, desactivar y reactivar.
- El SKU es de solo lectura en el formulario.
- Muestra stock normal o stock de alerta segun `stock <= min_stock`.

La baja es una confirmacion mediante `window.confirm`, no una baja fisica.

### Clientes

Usa `Catalog` con `kind="customers"`.

- Campos: nombre, correo, telefono y notas.
- Permite alta, edicion, busqueda, desactivacion y reactivacion.
- Las bajas son logicas.

### Vendedores

Usa `Catalog` con `kind="sellers"`.

- Campos: nombre, correo y telefono.
- Permite alta, edicion, busqueda, desactivacion y reactivacion.
- Los vendedores inactivos pueden aparecer en reportes.

### Ventas

- Carga en paralelo productos, clientes y vendedores.
- Es una pagina fija de registro, sin historial ni modal.
- Permite agregar multiples productos.
- Al elegir producto, carga su precio de venta en el campo unitario de solo lectura.
- Calcula el subtotal por linea y el total de la venta en la vista previa.
- Si el backend detecta que el precio cambio desde la carga del catalogo, actualiza cada linea afectada y el usuario debe volver a registrar para confirmar.
- Impide registrar si no existen catalogos activos.
- Limpia el formulario despues de registrar una venta.

El historial, la anulacion y los filtros quedan concentrados en Reportes.

### Gastos

- Permite buscar por descripcion, categoria y fecha.
- Permite crear, editar y eliminar gastos.
- Calcula el total visible sumando los registros cargados.
- Usa modal para crear y editar.
- El importe debe ser mayor que cero.

### Reportes

- Filtros: fecha inicial, fecha final y vendedor.
- Incluye vendedores activos e inactivos.
- Exporta todas las filas recibidas a CSV con BOM UTF-8.
- Protege celdas CSV contra contenido que pudiera interpretarse como formula.
- Calcula ventas completadas, total vendido y utilidad bruta.
- Permite anular ventas completadas y actualiza el estado de la tabla.
- Las ventas anuladas permanecen en el detalle pero no cuentan en los totales completados.
- El backend limita la consulta a 2,000 operaciones.

## 10. Sistema visual actual

### Base

El estilo esta centralizado en `frontend/src/styles.css`.

Caracteristicas:

- `color-scheme: light`
- Tipografia principal: Inter, Segoe UI, Helvetica Neue y Arial.
- Fondo general: gris azulado claro.
- Superficies: blancas o casi blancas.
- Sidebar: azul oscuro.
- Acento principal: azul.
- Series de datos: verde azulado.
- Estados positivos: verde.
- Alertas: amarillo marron.
- Errores: rojo.
- Bordes discretos y radios medianos.
- Transiciones cortas de 180 ms.

Variables principales:

- Canvas: `--canvas`
- Superficie: `--surface`
- Superficie muted: `--surface-muted`
- Texto primario/secundario/muted
- Bordes
- Acento
- Sidebar
- Positivo, alerta y peligro
- Serie de datos
- Backdrop
- Espaciado
- Radios
- Anchuras

El documento completo usa variables CSS en lugar de colores repetidos.

### Tipografia

Variables de fuente:

- `--font-xs`: 0.75rem
- `--font-sm`: 0.875rem
- `--font-base`: 1rem
- `--font-lg`: 1.125rem
- `--font-xl`: 1.25rem
- Titulos adaptativos con `clamp()`

### Espaciado y radios

- Espaciado basado en variables desde `0.25rem` hasta `4rem`.
- Radios principales: 6 px, 10 px y 14 px.
- Sidebar: 16rem.
- Contenido maximo: 100rem.

### Estructura visual

- Sidebar fija de 16rem.
- Topbar sticky de 4.5rem.
- Contenido con ancho maximo y padding lateral.
- Tarjetas con bordes, fondo claro y radio.
- Tablas con scroll horizontal.
- Modales con overlay.
- Estados vacios con icono e mensaje.
- Avisos de error y exito.
- Botones primarios, contorno y quiet.

### Responsive

Breakpoints principales:

- 72rem: Dashboard cambia a una columna y el padding del encabezado disminuye.
- 68rem: encabezados pasan a columna y estadisticas a dos columnas.
- 56.25rem: sidebar se oculta, aparece menu movil y se elimina el margen lateral.
- 40rem: vistas principales pasan a layouts compactos y modales inferiores.
- 30rem: se ocultan elementos secundarios del breadcrumb.
- 26rem: estadisticas y reportes adoptan una columna.

Comportamiento movil:

- Sidebar como panel lateral ocultable.
- Backdrop con cierre.
- Manejo de Escape y Tab.
- Boton superior compacto.
- Formularios a una columna.
- Filas de venta a una disposicion compacta.
- Tablas conservan desplazamiento horizontal.
- Los modales se mantienen centrados en móvil sin ocupar toda la pantalla.
- La cabecera permanece visible mientras el contenido del modal se desplaza.
- Las acciones finales permanecen dentro del modal.
- El fondo queda bloqueado mientras el modal esta abierto.
- Los textos informativos y controles móviles usan como mínimo 12 px.

### Accesibilidad actual

- `aria-label` en botones de accion y controles principales.
- `aria-modal` en modales.
- Foco inicial al abrir modal.
- Ciclo de foco dentro de modales y sidebar movil.
- Escape cierra modales y menu.
- Restauracion de foco al cerrar.
- `:focus-visible` con contorno azul.
- `aria-live` y roles `alert` o `status` en avisos y cargas.
- `prefers-reduced-motion` reduce animaciones y transiciones.

No existe audit completo de accesibilidad ni atributos de navegacion por teclado para todas las tablas.

## 11. Reglas comerciales actuales

Estas reglas deben preservarse salvo que se solicite un cambio funcional.

- Una venta completada descuenta stock dentro de la misma transaccion.
- Una venta rechazada por stock insuficiente no crea movimientos parciales.
- Las filas de producto se bloquean antes de validar stock.
- Una venta anulada restaura el stock.
- Una venta anulada deja de contar como ingreso y utilidad.
- Las bajas de producto, cliente y vendedor son desactivaciones logicas.
- Los nombres, clientes, vendedores y precios se conservan historicamente en ventas.
- Los gastos operativos no deben incluir el costo de mercancia vendida.
- Los ingresos representan ventas registradas, no cobros.
- No se incluyen impuestos, devoluciones parciales, comisiones ni cuentas por cobrar.
- La utilidad neta es estimada.
- El historial principal limita ventas y gastos a 500 registros.
- Los reportes limitan ventas a 2,000 registros.
- No existe paginacion formal.
- No existe auditoria de movimientos de stock.

## 12. Pruebas

Las pruebas se encuentran en `backend/tests/test_api.py`.

Usan SQLite temporal mediante `sqlite+pysqlite`. No modifican PostgreSQL.

Cobertura actual:

- Creacion de venta, gasto y dashboard.
- Rechazo de precios manipulados y confirmacion obligatoria cuando cambia el precio del catalogo.
- Conservacion de precios historicos al cambiar el precio de un producto.
- Calculo de ingresos, costos y utilidad neta.
- Cancelacion de venta.
- Restauracion de stock.
- Stock insuficiente y rollback.
- SKU duplicado.
- Rango de fechas invalido.
- Baja logica que conserva el historial.
- Reactivacion de catalogos.
- Edicion y eliminacion de gastos.

Ejecucion habitual:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
pytest
```

No hay suite frontend, Playwright, Vitest, Storybook ni pruebas de componentes en el estado actual.

## 13. Puntos sensibles para cambios futuros

### Vender

Cambiar esta area exige preservar:

- Agregacion por producto.
- `FOR UPDATE`.
- Validacion previa de stock.
- Transaccion completa.
- Costo historico.
- Precio historico.
- Nombre historico.
- Reversion completa ante errores.

### Anular

Cambiar esta area exige preservar:

- Bloqueo de registros.
- Restauracion por cantidad vendida.
- Estado `cancelled`.
- Idempotencia respecto a segunda anulacion.

### Catalogos

Cambios deben considerar:

- `active`.
- Endpoint `include_inactive`.
- Reactivacion.
- Restricciones historicas.
- SKU generado solo para productos.
- SKU no editable.

### Dashboard

Cambios deben considerar:

- Estado `completed` antes de sumar.
- Venta anulada excluida.
- Gastos separados del costo de mercancia.
- Fecha de operacion y no fecha de registro.
- Rangos invalidos.
- Limitacion de puntos del grafico.

### Reportes

Cambios deben considerar:

- Limite de 2,000 registros.
- Filtros por fecha y vendedor.
- Ventas anuladas visibles.
- Totales visibles solo de completadas.
- Escape CSV contra formulas.

### Estilos

Antes de crear estilos nuevos:

- Revisar variables CSS existentes.
- Reutilizar componentes `Card`, `Button`, `SectionHeader`, `Badge`, `Field`, `Modal` y `Notice`.
- Mantener clases ya existentes.
- Probar sidebar y modales en los breakpoints.
- Mantener contraste y foco visible.
- Agregar reduced-motion solo si modifica animaciones existentes.

## 14. Riesgos y deuda tecnica conocida

- Sin perfiles ni permisos por rol.
- Sin bloqueo por intentos ni recuperacion de contraseña.
- Sin migraciones Alembic.
- Sin datos semilla.
- Sin paginacion robusta en ventas y gastos.
- Limites de 500 y 2,000 fijos.
- Sin auditoria de ventas, stock y cambios financieros.
- Sin pruebas frontend.
- Sin manejo formal de impuestos, devoluciones parciales o cobros.
- Sin recuperacion o versionado de errores backend para todos los casos.
- Catalogos sin eliminacion fisica, lo que es funcional pero requiere considerar crecimiento historico.
- `pg_advisory_xact_lock` limita el SKU a PostgreSQL.
- El test usa SQLite y no cubre todas las diferencias de bloqueo PostgreSQL.
- CORS permite dominios configurados, pero no un modelo de seguridad completo.
- No hay secretos gestionados ni HTTPS configurado.
- La interfaz no muestra confirmaciones visuales uniformes para todas las eliminaciones; algunas usan `window.confirm`.

## 15. Convenciones recomendadas para cambios

- Mantener nombres y mensajes en espanol.
- Mantener fechas de operacion como `YYYY-MM-DD`.
- Mantener precios y costos como valores monetarios en decimal.
- Mantener el modelo no monetario de ventas registrado, sin asumir cobro.
- Mantener desactivacion logica en los catalogos.
- Usar los schemas Pydantic para toda entrada publica.
- Usar una dependencia `get_db` por request.
- Hacer validaciones transaccionales en el backend, no solo en React.
- Usar `window.confirm` solo donde ya existe el patron actual.
- Mantener el error visible mediante `Notice`.
- Mantener estado de carga mediante `Loading`.
- Mantener estado vacio mediante `Empty`.
- Mantener Modal para formularios.
- Mantener clases CSS globales y variables existentes.
- Antes de eliminar o renombrar campos de API, revisar todas las paginas consumidoras.
- Antes de alterar el modelo, revisar relaciones de ventas historicas y restricciones `RESTRICT`/`CASCADE`.

## 16. Checklist rapido para futuras modificaciones

1. Leer este documento y la ruta afectada.
2. Identificar si el cambio cruza frontend, API, schemas o modelos.
3. Revisar reglas de stock y ventas si involucra productos.
4. Revisar desactivacion logica si involucra catalogos.
5. Revisar calculo de utilidades si involucra ventas o gastos.
6. Actualizar schemas Pydantic y respuestas del frontend de forma sincronizada.
7. Reutilizar componentes y variables CSS.
8. Probar escritorio y responsive.
9. Ejecutar `pytest` en backend.
10. Ejecutar `npm run build` en frontend.
