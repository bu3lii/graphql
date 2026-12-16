import { getToken } from "./auth.js";
import { runIntro } from "./intro.js";
import { startMusic } from "./audio.js";
import { showScreen } from "./screens.js";

if (!getToken) {
  location.href = "index.html"
}
else {
  await runIntro()
  startMusic()
  showScreen("stats")
}