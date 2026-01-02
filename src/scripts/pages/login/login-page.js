import LoginPresenter from "../../presenters/login-presenter";

export default class LoginPage {
  constructor() {
    this.presenter = new LoginPresenter();
  }

  async render() {
    return `
      <section class="auth-container">
        <h1>Login</h1>

        <form id="loginForm" class="auth-form">
          <label for="em">
            Email
            <input id="em" type="email" required />
          </label>

          <label for="pw">
            Password
            <input id="pw" type="password" required />
          </label>

          <button type="submit" class="btn-primary">Login</button>
        </form>
        <p class="auth-link"> Belum punya akun? <a href="#/register">Register</a> </p>
      </section>
    `;
  }

  async afterRender() {
    document.querySelector("#loginForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.querySelector("#em").value;
      const password = document.querySelector("#pw").value;
      this.presenter.login(email, password);
    });
  }
}
