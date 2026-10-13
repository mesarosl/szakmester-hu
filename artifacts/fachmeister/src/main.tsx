import { installMemberParityPreview } from "../../../scripts/public-member-parity/install-preview";
installMemberParityPreview("fachmeister.eu");
const masterVideoBootstrap = document.createElement("script");
masterVideoBootstrap.src = `${import.meta.env.BASE_URL}js/master-video-bootstrap.js`;
masterVideoBootstrap.dataset.market = "de";
document.head.appendChild(masterVideoBootstrap);

import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
