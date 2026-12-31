// Knappen for full skjerm i snarveislinjen. Vises bare der nettleseren klarer det.
{
  const knapp = document.querySelector(".full");
  if (knapp && document.fullscreenEnabled) {
    knapp.hidden = false;
    knapp.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { knapp.hidden = true; });
    document.addEventListener("fullscreenchange", () => {
      knapp.title = document.fullscreenElement ? "Exit full screen" : "Full screen";
      knapp.setAttribute("aria-label", knapp.title);
    });
  }
}
