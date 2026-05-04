import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  // Auth routes
  route("login", "routes/login.tsx"),
  
  // Protected routes
  layout("routes/_protected.tsx", [
    index("routes/dashboard.tsx"),
    route("income", "routes/income.tsx"),
    route("expenses", "routes/expenses.tsx"),
    route("categories", "routes/categories.tsx"),
    route("lending", "routes/lending.tsx"),
    route("notes", "routes/notes.tsx"),
    route("settings", "routes/settings.tsx"),
    route("documentation", "routes/documentation.tsx"),
    route("security-audit", "routes/security-audit.tsx"),
  ]),
] satisfies RouteConfig;
