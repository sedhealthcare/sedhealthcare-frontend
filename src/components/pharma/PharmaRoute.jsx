import { Navigate } from "react-router-dom";
import { usePharmaAuth } from "../../context/PharmaAuthContext";

export default function PharmaRoute({ children }) {
  const { user } = usePharmaAuth();
  if (!user) return <Navigate to="/pharma/login" replace />;
  return children;
}
