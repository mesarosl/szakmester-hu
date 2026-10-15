import { useEffect, useRef, useState } from "react";
import "./_group.css";
import { mountCard, mountDetail } from "./_shared/preview";

export function Card() {
  const card = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    if (card.current) mountCard(card.current, () => setOpened(true));
  }, []);
  useEffect(() => {
    if (!opened || !dialog.current) return;
    const cleanup = mountDetail(dialog.current);
    dialog.current.showModal();
    return cleanup;
  }, [opened]);
  return (
    <main className="master-display-preview">
      <p className="preview-notice"><strong>MINTAELŐNÉZET</strong><br />Jelenlegi keresési hirdetéskártya, kitalált cégadatokkal. A kártyára kattintva a teljes adatlap nyílik meg.</p>
      <div ref={card} className="preview-card-container" />
      {opened && <dialog ref={dialog} className="hu-master-dialog" onClick={event => {
        if ((event.target as Element).closest(".hu-master-dialog__close")) setOpened(false);
      }} onCancel={() => setOpened(false)} />}
    </main>
  );
}
