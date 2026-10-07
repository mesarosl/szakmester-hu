import AppStatic from "./mirror/primary/AppStatic";
import LegacyApp from "./AppLegacy";
import "./mirror/primary/index.css";

function App() {
  // Keep the previous Romanian presentation available without allowing it to
  // replace the primary-source mirror at the site's canonical routes.
  return new URLSearchParams(window.location.search).get("legacy") === "1"
    ? <LegacyApp />
    : <AppStatic />;
}

export default App;
