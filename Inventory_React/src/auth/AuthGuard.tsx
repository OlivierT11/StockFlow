import { Navigate, Outlet, useLocation } from "react-router";
import { useCurrentUser } from "../auth/AuthService";

export function AuthGuard() {
  const user = useCurrentUser();
  const location = useLocation();

  if (!user) {
    const returnUrl = `${location.pathname}${location.search}${location.hash}`;

    return (
      <Navigate
        to={`/login?returnUrl=${encodeURIComponent(returnUrl)}`}
        replace
      />
    );
  }

  return <Outlet />;
}