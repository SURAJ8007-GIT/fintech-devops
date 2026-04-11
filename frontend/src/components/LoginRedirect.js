import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { auth } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import Login from "../pages/Login";

function LoginRedirect() {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  const adminEmail = "surajkarthik@karunya.edu.in";

  if (user === undefined) {
    return <p>Loading...</p>;
  }

  if (user) {
    if (user.email === adminEmail) {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return <Login />;
}

export default LoginRedirect;