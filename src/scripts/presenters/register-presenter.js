import Api from "../data/api";

export default class RegisterPresenter {
  async handleRegister(name, email, password) {
    if (password.length < 8) {
      alert("Password minimal 8 karakter");
      return;
    }

    const result = await Api.register(name, email, password);

    if (result.error) {
      alert(result.message);
      return;
    }

    alert("Register berhasil, silakan login");
    window.location.hash = "/login";
  }
}
