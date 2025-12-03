# El Manicero - Dashboard Web

> Panel de administración web para la gestión integral del sistema de ventas de frutos secos y snacks "El Manicero".

## Descripción

Dashboard administrativo construido con Next.js 16 que permite gestionar productos, inventario, pedidos, usuarios y proveedores del sistema El Manicero. Interfaz moderna y responsive con autenticación JWT, integrada con el backend FastAPI.

## Tecnologías Principales

- **[Next.js 16](https://nextjs.org/)** - Framework React con App Router
- **[TypeScript](https://www.typescriptlang.org/)** - Tipado estático
- **[Tailwind CSS](https://tailwindcss.com/)** - Framework de utilidades CSS
- **[DaisyUI](https://daisyui.com/)** - Biblioteca de componentes UI
- **[Axios](https://axios-http.com/)** - Cliente HTTP con interceptores
- **[React Hot Toast](https://react-hot-toast.com/)** - Notificaciones al usuario

## Características Principales

- **Dashboard Administrativo**: Panel principal con métricas y resumen de operaciones
- **Gestión de Productos**: CRUD completo con precios escalonados
- **Control de Inventario**: Seguimiento de movimientos (entradas/salidas) de stock
- **Gestión de Pedidos**: Visualización y administración de órdenes
- **Administración de Usuarios**: Gestión de clientes y administradores
- **Gestión de Proveedores**: Registro y control de proveedores
- **Gestión de Compras**: Registro de compras a proveedores
- **Autenticación Segura**: Sistema de login con JWT tokens
- **Interfaz Responsive**: Diseño adaptable a dispositivos móviles y desktop
- **Feedback Visual**: Notificaciones toast para acciones del usuario

## Estructura del Proyecto

```
web-manicero/
├── app/                        # Next.js App Router
│   ├── dashboard/              # Área protegida del dashboard
│   │   ├── inventory/          # Gestión de inventario
│   │   ├── users/              # Gestión de usuarios
│   │   ├── purchases/          # Gestión de compras
│   │   ├── providers/          # Gestión de proveedores
│   │   ├── layout.tsx          # Layout del dashboard
│   │   └── page.tsx            # Página principal del dashboard
│   ├── login/                  # Página de autenticación
│   ├── layout.tsx              # Layout raíz
│   └── page.tsx                # Página de inicio
├── components/                 # Componentes React reutilizables
│   ├── auth/                   # Componentes de autenticación
│   │   └── LoginForm.tsx       # Formulario de login
│   ├── layout/                 # Componentes de layout
│   │   ├── DashboardLayout.tsx # Layout principal del dashboard
│   │   ├── Sidebar.tsx         # Barra lateral de navegación
│   │   ├── Header.tsx          # Encabezado
│   │   └── Footer.tsx          # Pie de página
│   └── ProtectedRoute.tsx      # HOC para protección de rutas
├── services/                   # Servicios de API
│   ├── auth.service.ts         # Autenticación
│   ├── product.service.ts      # Productos
│   ├── user.service.ts         # Usuarios
│   ├── purchase.service.ts     # Compras
│   ├── provider.service.ts     # Proveedores
│   └── movement.service.ts     # Movimientos de inventario
├── lib/                        # Utilidades y configuraciones
│   ├── axios.ts                # Cliente Axios configurado
│   └── api-client.ts           # Utilidades genéricas de API
├── types/                      # Definiciones de tipos TypeScript
└── public/                     # Archivos estáticos
```

## Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto con las siguientes variables:

```env
# URL del backend API
NEXT_PUBLIC_API_URL=http://localhost:8000

# Otras configuraciones opcionales
# NEXT_PUBLIC_APP_NAME=El Manicero Dashboard
```

**Nota**: Asegúrate de que el backend FastAPI esté ejecutándose en el puerto especificado.

## Instalación

### Prerrequisitos

- Node.js 18.x o superior
- npm, yarn, pnpm o bun

### Pasos de instalación

1. Clona el repositorio y navega al directorio del proyecto:

```bash
cd web-manicero
```

2. Instala las dependencias:

```bash
npm install
```

3. Configura las variables de entorno (ver sección anterior)

## Cómo Ejecutar

### Modo Desarrollo

Ejecuta el servidor de desarrollo:

```bash
npm run dev
```

La aplicación estará disponible en [http://localhost:3000](http://localhost:3000)

### Build para Producción

Genera una build optimizada para producción:

```bash
npm run build
```

Ejecuta la build de producción:

```bash
npm start
```

### Linting

Ejecuta el linter para verificar el código:

```bash
npm run lint
```

## Rutas Principales

| Ruta | Descripción | Protegida |
|------|-------------|-----------|
| `/` | Página de inicio | No |
| `/login` | Inicio de sesión | No |
| `/dashboard` | Panel principal del dashboard | Sí |
| `/dashboard/inventory` | Gestión de inventario y movimientos | Sí |
| `/dashboard/users` | Administración de usuarios | Sí |
| `/dashboard/purchases` | Registro de compras a proveedores | Sí |
| `/dashboard/providers` | Gestión de proveedores | Sí |

**Nota**: Las rutas protegidas requieren autenticación JWT válida. Los usuarios no autenticados serán redirigidos a `/login`.

## Integración con Backend API

Este dashboard se integra con el backend FastAPI (`api-manicero-lucas`) a través de servicios HTTP:

- **Base URL**: Configurada en `NEXT_PUBLIC_API_URL` (por defecto: `http://localhost:8000`)
- **Autenticación**: JWT tokens almacenados en localStorage
- **Interceptores**: Axios interceptors para agregar tokens automáticamente
- **Manejo de errores**: Respuestas de error centralizadas con feedback visual

### Endpoints principales consumidos:

- `POST /auth/login` - Autenticación de usuarios
- `GET /productos` - Listado de productos
- `GET /usuarios` - Listado de usuarios
- `GET /movimiento_inventario` - Movimientos de inventario
- `GET /compras` - Listado de compras
- `GET /proveedores` - Listado de proveedores

Para más detalles sobre los endpoints disponibles, consulta la documentación del backend en `api-manicero-lucas/README.md`.

## Arquitectura del Sistema

Este proyecto es parte de un sistema multi-componente:

```
┌─────────────────┐
│  WhatsApp Bot   │──┐
└─────────────────┘  │
                     ├──> ┌──────────────┐     ┌────────────────┐
┌─────────────────┐  │    │ FastAPI      │────>│ PostgreSQL     │
│ Web Dashboard   │──┘    │ Backend      │     │ (Supabase)     │
└─────────────────┘       └──────────────┘     └────────────────┘
```

- **bot-wsp-manicero**: Bot de WhatsApp para ventas
- **api-manicero-lucas**: Backend FastAPI con PostgreSQL
- **web-manicero**: Dashboard web (este proyecto)

## Convenciones de Código

Este proyecto sigue las mejores prácticas de desarrollo frontend:

- **SOLID Principles**: Componentes con responsabilidad única
- **TypeScript Strict Mode**: Tipado estricto habilitado
- **Component Patterns**: Container/Presentational, Custom Hooks
- **Clean Code**: Nombres descriptivos, funciones pequeñas, comentarios de "por qué"
- **Responsive Design**: Mobile-first con Tailwind CSS

Para más detalles sobre las convenciones de código, consulta `CLAUDE.md` en la raíz del proyecto.

## Contribuir

1. Revisa las convenciones de código en `CLAUDE.md`
2. Crea una rama para tu feature: `git checkout -b feature/mi-feature`
3. Asegúrate de que el linter pase: `npm run lint`
4. Haz commit de tus cambios con mensajes descriptivos
5. Haz push de tu rama y crea un Pull Request

## Licencia

Proyecto desarrollado para El Manicero.

---

**Desarrollado con** Next.js 16 + TypeScript + TailwindCSS + DaisyUI
