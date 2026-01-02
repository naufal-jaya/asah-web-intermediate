import RegisterPresenter from "../../presenters/register-presenter";

export default class RegisterPage {
  constructor() {
    this.presenter = new RegisterPresenter();
  }

  async render() {
    return `
      <section class="auth-container">
        <h1>Register</h1>

        <form id="registerForm" class="auth-form">
          <label for="name">
            Nama
            <input id="name" type="text" name="name" required />
          </label>

          <label for="em">
            Email
            <input id="em" type="email" name="email" required />
          </label>

          <label for="pw">
            Password
            <input id="pw" type="password" name="password" required />
          </label>

          <button type="submit" class="btn-primary">Register</button>
        </form>

        <p class="auth-link">
          dah ada akun? <a href="#/login">Login aja</a>
        </p>
      </section>
    `;
  }

  async afterRender() {
    document.querySelector("#registerForm").addEventListener("submit", (e) => {
      e.preventDefault();

      const form = e.target;
      const name = form.name.value;
      const email = form.email.value;
      const password = form.password.value;

      this.presenter.handleRegister(name, email, password);
    });
  }
}
