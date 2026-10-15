import { useEffect, useRef } from "react";
import "./_group.css";
import { mountDetail } from "./_shared/preview";

export function Detail() {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (dialog.current) return mountDetail(dialog.current);
  }, []);
  return (
    <main className="master-display-preview master-display-preview--inline">
      <p className="preview-notice"><strong>MINTAELŐNÉZET · TELJES ADATLAP</strong><br />A jelenlegi adatlap eredeti megjelenése, itt kiterítve. Minden adat kitalált; a kép illusztráció. Az üzenetküldés és az elérhetőségek nem aktívak.</p>
      <dialog ref={dialog} className="hu-master-dialog" />
    </main>
  );
}
