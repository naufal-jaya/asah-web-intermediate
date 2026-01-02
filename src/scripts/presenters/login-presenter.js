import Api from "../data/api";
import AuthModel from "../data/auth-model";

export default class LoginPresenter {
  async login(email, password) {
    const result = await Api.login(email, password);

    if (result.error) {
      alert(result.message);
      console.log("eror");
      return;
    }

    AuthModel.login(result.loginResult.token);
    window.location.hash = "/";
  }
}
