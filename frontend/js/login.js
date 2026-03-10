const API_BASE_URL = "http://localhost:5000";

const loginForm = document.getElementById("loginForm");
const loginName = document.getElementById("loginName");
const loginEmail = document.getElementById("loginEmail");
const loginMessage = document.getElementById("loginMessage");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = loginName.value.trim();
  const email = loginEmail.value.trim();
  if (!name || !email) return;

  loginMessage.textContent = "Logging in...";
  loginMessage.style.color = "#cbd5f5";

  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || "Login failed");
    }

    localStorage.setItem("acs_user", JSON.stringify(data.user));
    localStorage.setItem("acs_login_id", String(data.loginId));

    loginMessage.textContent = "Login successful. Redirecting...";
    loginMessage.style.color = "#22c55e";
    setTimeout(() => {
      window.location.href = "tool.html";
    }, 400);
  } catch (error) {
    loginMessage.textContent = error.message;
    loginMessage.style.color = "#f87171";
  }
});
