<?php

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!function_exists('isAdmin')||!isAdmin()) return;
$sheetRow=$detailApplication;
$sheetId=(string)$detailId;
$sheetVersion=(string)($detail['editVersion']??'');
$sheetHidden=static function(string $action)use($sheetId,$sheetVersion,$mrCsrf):void {
    foreach (['mr-action'=>$action,'id'=>$sheetId,'edit_version'=>$sheetVersion,'csrf_token'=>$mrCsrf] as $key=>$value)
        echo '<input type="hidden" name="'.masterRegistrationEscape($key).'" value="'.masterRegistrationEscape($value).'">';
};
$sheetRecords=masterSheetPreview($sheetRow);
$sheetTemplate=registrationWithStore(static fn(&$state)=>[$state['billingTemplate']['text']??"Belső számlázási előkészítés – NEM SZÁMLA\n{cegadatok}\nAzonosító: {azonosito}\nCsomag: {csomag}\nHavidíj: {havidij} Ft\nIdőszak: {kezdet} – {lejarat}",false]);
?>
<link rel="stylesheet" href="/css/hu-public-repair.css?v=master-sheet-1">
<style>
.mr-sheet-toolbar{position:relative;display:flex;flex-wrap:wrap;gap:10px;padding:16px;background:#e7f2df;border:1px solid #8baa78}
.mr-sheet-toolbar form{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.mr-sheet-toolbar input,.mr-sheet-toolbar select{max-width:180px}
.mr-sheet-preview .hu-master-dialog[open]{display:block;position:relative!important;inset:auto!important;margin:16px 0!important;transform:none!important;width:100%;max-width:none;max-height:none;height:auto;overflow:visible;border:1px solid #aec39b;padding:0;background:#fff}
.mr-sheet-preview .hu-master-dialog__close{display:none}.mr-sheet-preview .hu-master-dialog__shell{max-height:none}
.mr-sheet-preview .hu-master-dialog form{display:none}.mr-sheet-preview{max-width:100%;overflow:hidden}
.mr-payment-unpaid{background:#b22222;color:white;padding:7px 12px}.mr-payment-paid{background:#167443;color:white;padding:7px 12px}
.mr-sheet-template textarea{width:100%;min-height:180px}.mr-sheet-review button,.mr-sheet-review .btn{border-radius:0}
</style>
<section class="mr-sheet-review" aria-label="Hirdetés elbírálása">
  <p><strong><?= !empty($sheetRow['reviewPending'])?'Új módosítás ellenőrzésre vár. A korábbi elfogadott változat marad nyilvános.':'Adminisztrátori előnézet – önmagában nem nyilvános megjelenés.' ?></strong></p>
  <div class="mr-sheet-toolbar">
    <button type="button" class="btn btn-primary" data-mr-edit>Hirdetés javítása</button>
    <button type="button" class="btn btn-outline-primary" data-mr-advertiser>Hirdető · privát cégadatok</button>
    <button type="button" class="btn btn-outline-primary" data-mr-decisions>Elfogadás / elutasítás</button>
    <?php if (!empty($sheetRow['reviewPending'])): ?><form method="post"><?php $sheetHidden('approve-changes'); ?><button class="btn btn-success">Hirdetés módosításainak elfogadása</button></form><?php endif; ?>
    <span class="<?= ($sheetRow['paymentStatus']??'unpaid')==='paid'?'mr-payment-paid':'mr-payment-unpaid' ?>"><?= ($sheetRow['paymentStatus']??'unpaid')==='paid'?'Kifizetve':'Nincs kifizetve' ?></span>
    <?php if (!empty($sheetRow['package']['gift'])): ?><strong>Ajándék időszak – ez nem díjtartozás.</strong><?php endif; ?>
    <form method="post"><?php $sheetHidden('mark-payment'); ?><input type="hidden" name="payment" value="<?= ($sheetRow['paymentStatus']??'unpaid')==='paid'?'unpaid':'paid' ?>"><button class="btn btn-outline-primary"><?= ($sheetRow['paymentStatus']??'unpaid')==='paid'?'Jelölés: nincs kifizetve':'Jelölés: kifizetve' ?></button></form>
    <form method="post"><?php $sheetHidden('extend-months'); ?><label>Hosszabbítás hónapokban <input type="number" name="months" min="1" max="1200" value="1" required></label><button class="btn btn-outline-primary">Hosszabbítás mentése</button></form>
  </div>
  <details id="mr-sheet-decisions">
    <summary>Elfogadás és elutasítás · külön kezelői döntés</summary>
    <?php if (($sheetRow['status']??'')==='pending'&&($detailDraft['plan']??'')==='profi'): ?>
      <form method="post"><?php $sheetHidden('approve-gift'); ?><button class="btn btn-success">Profi elfogadása · 6 hónap ajándék aktiválása</button><small>Csak a még rendelkezésre álló országos keretből. Nem díjterhelés.</small></form>
    <?php endif; ?>
    <?php if(in_array($sheetRow['status']??'',['pending','approved','suspended'],true)): ?>
      <form method="post"><?php $sheetHidden('grant'); ?>
        <label>Csomag <select name="tier"><?php foreach(['minimalista'=>'Minimalista · 1 100 Ft/hó','profi'=>'Profi · 1 700 Ft/hó','maximalista'=>'Maximalista · 3 200 Ft/hó'] as $key=>$label): ?><option value="<?= $key ?>"<?= ($detailDraft['plan']??'')===$key?' selected':'' ?>><?= $label ?></option><?php endforeach; ?></select></label>
        <label>Lejárat <input type="date" name="endsAt" required value="<?= masterRegistrationEscape($sheetRow['package']['endsAt']??(new DateTimeImmutable('today',new DateTimeZone('Europe/Vienna')))->modify('+12 months')->format('Y-m-d')) ?>"></label>
        <button class="btn btn-success">Csomag és hirdetés elfogadása</button>
        <small>Kézi aktiválás. Nem indít automatikus fizetést vagy számlakiállítást.</small>
      </form>
    <?php endif; ?>
    <?php if(($sheetRow['status']??'')==='pending'): ?>
      <form method="post"><?php $sheetHidden('reject'); ?>
        <label>Elutasítás indoka <select name="reason" required><?php foreach(registrationReasons()['registration'] as $key=>$label): ?><option value="<?= $key ?>"><?= masterRegistrationEscape($label) ?></option><?php endforeach; ?></select></label>
        <label>Érintett mezők <input name="fields" required maxlength="1000"></label>
        <label>Konkrét hiba és javítási útmutatás <textarea name="note" required maxlength="3000"></textarea></label>
        <button class="btn btn-danger">Elutasítás és javítás kérése</button>
      </form>
    <?php endif; ?>
  </details>
  <p>Az egyes hirdetésrészekre kattintva megnyílik a javítható mező. A változtatások a lent található mentőgombbal, indoklással menthetők. A mentés nem jelent jóváhagyást.</p>
  <div class="mr-sheet-preview" id="mr-sheet-preview">
    <?php foreach($sheetRecords as $index=>$record): ?><dialog open class="hu-master-dialog" data-mr-preview="<?= $index ?>"></dialog><?php endforeach; ?>
  </div>
  <details class="mr-sheet-template">
    <summary>Számlázási előkészítés és szerkeszthető sablon</summary>
    <p><strong>Nem számla és nem díjbekérő.</strong> A kiállító címe és országa nincs kitöltve; a jogi tartalom ügyvédi és könyvelői egyeztetésre vár. Ez nem indít ügyfélnek fizetési felszólítást.</p>
    <form method="post"><?php $sheetHidden('save-billing-template'); ?><label>Belső összefoglaló sablonja<textarea name="template" maxlength="10000" required><?= masterRegistrationEscape($sheetTemplate) ?></textarea></label><p>Helyettesítők: {cegadatok}, {azonosito}, {csomag}, {havidij}, {kezdet}, {lejarat}</p><button class="btn btn-outline-primary">Sablon mentése</button></form>
    <form method="post"><?php $sheetHidden('notify-billing'); ?><button class="btn btn-outline-primary">Számla küldése · belső előkészítő adatok elküldése</button><small>Csak a korábban jóváhagyott saját számlázási címre. Az SMTP-átvétel nem számlakiállítás és nem igazolt kézbesítés.</small></form>
  </details>
</section>
<script src="/js/master-ad-preview.js?v=master-sheet-1"></script>
<script>
(() => {
  const root=document.querySelector(".mr-detail-page");if(!root)return;
  const records=<?= json_encode($sheetRecords,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR) ?>;
  const editForm=()=>root.querySelector('form input[value="save-draft"]')?.closest("form");
  const focusField=(part="listings",index=0,key="displayName")=>{
    const form=editForm();if(!form)return;
    for(let node=form.parentElement;node&&node!==root;node=node.parentElement)if(node.tagName==="DETAILS")node.open=true;
    const prefix=part==="business"?"draft[business]":`draft[listings][${index}]`;
    const controls=[...form.querySelectorAll("input,textarea,select")];
    const field=controls.find(input=>input.name===`${prefix}[${key}]`)||controls.find(input=>input.name.startsWith(prefix));
    (field||form).scrollIntoView({behavior:"smooth",block:"center"});field?.focus({preventScroll:true});
  };
  root.querySelector("[data-mr-edit]")?.addEventListener("click",()=>focusField());
  root.querySelector("[data-mr-advertiser]")?.addEventListener("click",()=>focusField("business",0,"companyName"));
  root.querySelector("[data-mr-decisions]")?.addEventListener("click",()=>{
    const section=root.querySelector("#mr-sheet-decisions");section.open=true;section.scrollIntoView({behavior:"smooth",block:"center"});
  });
  for(const dialog of root.querySelectorAll("[data-mr-preview]")){
    const index=Number(dialog.dataset.mrPreview);
    window.HuAdDetail?.mount(dialog,records[index],{preview:true});
    // A public modal renderer is reused as an inline, non-modal admin sheet.
    dialog.close();
    for(const [key,value]of Object.entries({display:"block",position:"relative",inset:"auto",margin:"16px 0",transform:"none",zIndex:"auto"}))
      dialog.style.setProperty(key.replace(/[A-Z]/g,letter=>"-"+letter.toLowerCase()),value,"important");
    dialog.addEventListener("click",event=>{
      const tag=event.target.closest("h2,h3,dd,p,.hu-ad-detail__contact-row,.hu-ad-detail__logo");
      if(!tag)return;
      event.preventDefault();
      const text=(tag.closest("section")?.textContent||tag.textContent).toLowerCase();
      const key=text.includes("munkaidő")?"openingHours":text.includes("kategóri")?"categorySlugs":text.includes("telefon")?"phones":text.includes("e-mail")?"publicEmail":text.includes("bemutat")?"shortBio":"displayName";
      focusField("listings",index,key);
    });
    dialog.addEventListener("submit",event=>event.preventDefault());
  }
})();
</script>
