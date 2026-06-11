import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { clearAuthError, login } from "../redux/features/auth/authSlice";

function LoginModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const authStatus = useSelector((state) => state.auth.status);
  const authError = useSelector((state) => state.auth.error);
  const [credentials, setCredentials] = useState({
    username: "emilys",
    password: "emilyspass",
  });

  if (!isOpen) {
    return null;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setCredentials((currentCredentials) => ({
      ...currentCredentials,
      [name]: value,
    }));

    if (authError) {
      dispatch(clearAuthError());
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const result = await dispatch(login(credentials));

    if (login.fulfilled.match(result)) {
      onClose();
    }
  };

  return (
    <>
      <div className="auth-overlay" onClick={onClose}></div>
      <section className="auth-modal" aria-label="Login">
        <div className="auth-header">
          <h2>Login</h2>
          <button onClick={onClose}>X</button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Username
            <input
              name="username"
              value={credentials.username}
              onChange={handleChange}
              placeholder="emilys"
            />
          </label>

          <label>
            Password
            <input
              name="password"
              type="password"
              value={credentials.password}
              onChange={handleChange}
              placeholder="emilyspass"
            />
          </label>

          <button type="submit" disabled={authStatus === "loading"}>
            {authStatus === "loading" ? "Logging in..." : "Login"}
          </button>

          {authError && <p className="auth-error">{authError}</p>}
        </form>
      </section>
    </>
  );
}

export default LoginModal;
