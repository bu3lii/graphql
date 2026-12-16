import { getToken } from "./auth.js";
import { runIntro } from "./intro.js";
import { playTrack } from "./audio.js";
import { showScreen } from "./screens.js";
import { playStartup } from "./startup.js";

if (!getToken()) {
  location.href = "index.html"
}
else {
  await runIntro()
  playTrack("menu")
  await playStartup()
  
  showScreen("stats")
  playTrack("stats")
}