export function renderStoryList({
  container,
  stories,
  onFavoriteClick,
  showFavorite = true,
}) {
  const MAX_LENGTH = 200;

  container.innerHTML = stories
    .map((story, index) => {
      const isLong = story.description.length > MAX_LENGTH;
      const shortText = story.description.slice(0, MAX_LENGTH);

      const date = new Date(story.createdAt).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

      return `
        <article class="story-item" data-id="${story.id}">
          <img src="${story.photoUrl}" alt="Foto cerita oleh ${story.name}" />

          <h2>
            ${story.name}
            <span class="story-date">• ${date}</span>
          </h2>

          <p class="story-desc">
            ${isLong ? shortText + "..." : story.description}
          </p>

          ${
            showFavorite
              ? `<button class="btn-fav" data-id="${story.id}">
                  ${story.isFavorite ? "🐣" : "🥚"}
                </button>`
              : ""
          }
        </article>
      `;
    })
    .join("");

  if (showFavorite) {
    container.querySelectorAll(".btn-fav").forEach((btn) => {
      btn.addEventListener("click", () => {
        const story = stories.find((s) => s.id === btn.dataset.id);
        onFavoriteClick(story);
      });
    });
  }
}
