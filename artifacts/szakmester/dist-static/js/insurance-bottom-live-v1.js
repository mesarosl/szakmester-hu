/* Repositions the existing paused homepage insurance section; does not clone or replace its form. */
(function () {
  let scheduled = false;
  function moveInsurance() {
    scheduled = false;
    const home = document.querySelector('.home-editorial');
    const insurance = home && home.querySelector('.editorial-insurance');
    const strip = home && home.querySelector('.editorial-footer-strip');
    if (!home || !insurance || !strip || insurance.previousElementSibling === strip) return;
    strip.insertAdjacentElement('afterend', insurance);
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(moveInsurance);
  }
  const observer = new MutationObserver(schedule);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  schedule();
})();