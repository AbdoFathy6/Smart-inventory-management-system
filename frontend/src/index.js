import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import 'bootstrap/dist/css/bootstrap.min.css';
const AUTH_RESET_KEY = "auth_data_reset_once";
if (!localStorage.getItem(AUTH_RESET_KEY)) {
  localStorage.removeItem("users");
  localStorage.removeItem("loggedInUser");
  localStorage.removeItem("currentUser");
  localStorage.setItem(AUTH_RESET_KEY, "true");
}
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);