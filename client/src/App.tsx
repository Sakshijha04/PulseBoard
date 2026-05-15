// src/App.tsx

import { BrowserRouter, Routes, Route } from "react-router-dom";
import { routesConfig, type RouteConfig } from "./routes/routesConfig";

function renderRoutes(routes: RouteConfig[]) {
  return routes.map((route, index) => {
    const Component = route.component;

    return (
      <Route
        key={index}
        path={route.path}
        element={<Component {...(route.props ?? {})} />}
      >
        {route.children && renderRoutes(route.children)}
      </Route>
    );
  });
}

function App() {
  return (
    <BrowserRouter>
      <Routes>{renderRoutes(routesConfig)}</Routes>
    </BrowserRouter>
  );
}

export default App;
