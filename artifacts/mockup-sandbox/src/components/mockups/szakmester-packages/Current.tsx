import {useEffect} from "react";
import {PricingOverview} from "./_Source";
import "./_group.css";
export function Current() { useEffect(()=>{const s=document.createElement("script");s.src="/__mockup/js/package-preview-panels.js";document.body.appendChild(s);return()=>{s.remove();};},[]); return <main className="package-preview-shell"><PricingOverview /></main>; }
