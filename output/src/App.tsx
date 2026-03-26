import NotFound from "@pages/not-found";
import { Route, Routes } from "react-router";
import AuthRoute from "./routes/AuthRoute";
import PrivateRoute from "./routes/PrivateRoute";
import { routeAuth, routePrivate } from "./routes/routes";

function App() {
  return (
    <div className="app">
      <Routes>
        {routePrivate.map(route => (
          <Route
            key={route.id}
            path={route.path}
            element={
              <PrivateRoute>
                <route.Component />
              </PrivateRoute>
            }
          />
        ))}

        {routeAuth.map(route => (
          <Route
            key={route.id}
            path={route.path}
            element={
              <AuthRoute>
                <route.Component />
              </AuthRoute>
            }
          />
        ))}

        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;

