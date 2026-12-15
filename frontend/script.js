
const API_URL = "https://9n483d2nj3.execute-api.ap-south-1.amazonaws.com";

const form = document.getElementById("auth-form");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const title = document.getElementById("form-title");
const message = document.getElementById("message");
const button = document.getElementById("submit-btn");
const toggleText = document.getElementById("toggle-text");
const status = document.getElementById("status");

let isLogin = false;

// Toggle between Login and Register
toggleText.addEventListener("click", (e) => {
    if (e.target.id !== "toggle-link") return;

    e.preventDefault();
    isLogin = !isLogin;

    title.textContent = isLogin ? "Login" : "Register";
    message.textContent = isLogin ? "Welcome back!" : "Create your account";
    button.textContent = isLogin ? "Login" : "Register";
    nameInput.style.display = isLogin ? "none" : "block";

    toggleText.innerHTML = isLogin
        ? 'Don\'t have an account? <a href="#" id="toggle-link">Register</a>'
        : 'Already have an account? <a href="#" id="toggle-link">Login</a>';

    status.textContent = "";
});

// Submit form
form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = {
        name: nameInput.value,
        email: emailInput.value,
        password: passwordInput.value
    };

    const endpoint = isLogin
        ? `${API_URL}/login`
        : `${API_URL}/register`;

    try {
        const response = await fetch(endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        status.textContent = result.message;
        status.style.color = response.ok ? "green" : "red";

    } catch (error) {
        status.textContent = "Unable to connect to server";
        status.style.color = "red";
    }
});
