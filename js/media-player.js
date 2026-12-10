const selectors = Array.from(document.querySelectorAll(".media-selector"));
const videos = Array.from(document.querySelectorAll(".media-player-state video"));

function getSelectedPanel() {
  const selected = selectors.find((selector) => selector.checked);
  return selected
    ? document.getElementById(selected.id.replace("media-select-", "media-player-"))
    : null;
}

function showVideoError(video) {
  const panel = video.closest(".media-player-state");
  if (panel !== getSelectedPanel()) return;

  const copy = panel.querySelector(".media-player__copy");
  let message = copy.querySelector("[data-video-error]");
  if (!message) {
    message = document.createElement("p");
    message.className = "media-player__fallback";
    message.dataset.videoError = "";
    message.setAttribute("role", "status");
    copy.append(message);
  }
  message.textContent = "Video failed to load. Check that the media folder is available and open the site over HTTP or HTTPS.";
}

function syncVideoSelection() {
  const selectedPanel = getSelectedPanel();
  if (!selectedPanel) return;

  videos.forEach((video) => {
    const isSelected = video.closest(".media-player-state") === selectedPanel;
    if (!isSelected) {
      video.pause();
      if (video.readyState > 0 && video.currentTime > 0) video.currentTime = 0;
      return;
    }

    video.load();
  });
}

videos.forEach((video) => {
  video.addEventListener("error", () => showVideoError(video));
  video.addEventListener("loadedmetadata", () => {
    const message = video.closest(".media-player-state").querySelector("[data-video-error]");
    if (message) message.remove();
  });
});

selectors.forEach((selector) => selector.addEventListener("change", syncVideoSelection));
syncVideoSelection();
