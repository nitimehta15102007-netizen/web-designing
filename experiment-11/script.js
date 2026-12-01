const input = document.querySelector("#photo-input");
const gallery = document.querySelector("#gallery");
const status = document.querySelector("#status");
const clearButton = document.querySelector("#clear-button");
const objectUrls = [];

input.addEventListener("change", () => {
  const photos = [...input.files].filter((file) => file.type.startsWith("image/"));
  if (!photos.length) {
    status.textContent = "Choose one or more image files.";
    return;
  }
  document.querySelector("#empty-state")?.remove();
  photos.forEach((file) => {
    const url = URL.createObjectURL(file);
    objectUrls.push(url);
    const card = document.createElement("figure");
    card.className = "photo-card";
    const image = document.createElement("img");
    image.src = url;
    image.alt = file.name;
    image.loading = "lazy";
    image.decoding = "async";
    const caption = document.createElement("figcaption");
    caption.textContent = file.name;
    card.append(image, caption);
    gallery.append(card);
  });
  status.textContent = `${photos.length} photo${photos.length === 1 ? "" : "s"} added. Scroll to view them.`;
  clearButton.disabled = false;
  input.value = "";
});

clearButton.addEventListener("click", () => {
  objectUrls.forEach(URL.revokeObjectURL);
  objectUrls.length = 0;
  gallery.replaceChildren();
  const empty = document.createElement("p");
  empty.id = "empty-state";
  empty.className = "empty-state";
  empty.textContent = "Your selected photos will appear here.";
  gallery.append(empty);
  status.textContent = "Photos cleared.";
  clearButton.disabled = true;
});
