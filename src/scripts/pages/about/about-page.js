import AboutPresenter from "../../presenters/about-presenter";

export default class AboutPage {
  async render() {
    return `
      <section class="container about-page">
  <header class="about-header">
    <h1>Tentang Aplikasi</h1>
    <p class="about-tagline">
      Platform berbagi cerita berbasis lokasi untuk mendokumentasikan momen dan pengalaman.
    </p>
  </header>

  <article class="about-content">
    <h2>Apa itu Story App?</h2>
    <p>
      Story App adalah aplikasi web yang memungkinkan pengguna untuk berbagi cerita
      dalam bentuk teks dan gambar, serta menandai lokasi cerita tersebut pada peta.
      Aplikasi ini dirancang untuk mendukung pengalaman berbagi yang interaktif,
      sederhana, dan mudah digunakan.
    </p>

    <h2>Fitur Utama</h2>
    <ul>
      <li>Menambahkan cerita dengan deskripsi dan foto</li>
      <li>Memilih lokasi cerita melalui peta interaktif</li>
      <li>Mengunggah foto dari perangkat atau kamera</li>
      <li>Validasi form untuk memastikan data yang dikirim sesuai</li>
    </ul>

    <h2>Tujuan Pengembangan</h2>
    <p>
      Aplikasi ini dikembangkan sebagai bagian dari proses pembelajaran pengembangan
      aplikasi web modern, dengan fokus pada penerapan arsitektur yang terstruktur,
      pengalaman pengguna yang baik, serta aksesibilitas sesuai standar.
    </p>
  </article>
</section>

    `;
  }

  async afterRender() {
    this.presenter = new AboutPresenter({ view: this });
    this.presenter.init();
  }
}
