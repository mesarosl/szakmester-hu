/* Private reference media; does not change signup, profile submission or approval. */
(function(){
  "use strict";
  var script=document.currentScript;
  var root=new URL("../",script.src);
  var endpoint=new URL("php/worker-photo.php",root);
  var timer;
  var panel=null,owner="",session=null,mounting=false,generation=0;
  var text=document.documentElement.lang.startsWith("ro") ? {
    title:"Imagini de referință private",note:"Imaginile rămân private. Nu sunt publicate automat.",
    country:"Țara selectată",province:"Județ / regiune",city:"Localitate",category:"Meseria selectată",name:"Nume public",
    required:"Înainte de încărcare, selectează țara și completează regiunea și meseria. Pentru imagini neanonime este necesar un nume public.",
    anonymous:"Folosește un nume anonim",upload:"Încarcă imagini",show:"Arată imaginile mele",
    remove:"Șterge",confirm:"Ștergerea imaginii private este definitivă. Continui?",saved:"Imaginile au fost salvate privat.",
    pending:"Imaginile sunt private. Completează metadatele pentru denumirea automată.",
  }:{
    title:"Privát referenciaképek",note:"A képek privát tárhelyre kerülnek; nem publikáljuk őket automatikusan.",
    country:"Kiválasztott ország",province:"Megye / tartomány",city:"Település",category:"Kiválasztott szakma",name:"Nyilvános név",
    required:"Feltöltés előtt válassz országot, és töltsd ki a megyét/tartományt és a szakmát. Nem anonim képhez nyilvános név is szükséges.",
    anonymous:"Anonim nevet használok",upload:"Képek feltöltése",show:"Saját képeim megtekintése",
    remove:"Törlés",confirm:"A privát referenciakép törlése nem állítható vissza. Törlöd?",saved:"A képeket privát módon elmentettük.",
    pending:"A képeket privát módon elmentettük. A hiányzó hely/szakma adatok kitöltése után nevezhetők át.",
  };
  if(document.documentElement.lang.toLowerCase().startsWith("de"))text={title:"Private Referenzbilder",note:"Die Bilder werden privat gespeichert und nicht automatisch veröffentlicht.",country:"Ausgewähltes Land",province:"Bundesland / Region",city:"Ort",category:"Ausgewähltes Gewerk",name:"Öffentlicher Name",required:"Wähle vor dem Hochladen das Land und trage Region und Gewerk ein. Für nicht anonyme Bilder ist ein öffentlicher Name erforderlich.",anonymous:"Anonymen Namen verwenden",upload:"Bilder hochladen",show:"Meine Bilder anzeigen",remove:"Löschen",confirm:"Das private Referenzbild wird endgültig gelöscht. Fortfahren?",saved:"Die Bilder wurden privat gespeichert.",pending:"Die Bilder sind privat gespeichert. Fehlende Orts- und Gewerkeangaben können später ergänzt werden."};
  function url(query){var u=new URL(endpoint);u.search=query;return u.href;}
  async function json(response){
    var data=await response.json();
    if(!response.ok)throw new Error(data.error||"Media service unavailable.");
    return data;
  }
  async function status(){
    var u=new URL("php/worker-account.php?action=status",root);
    var data=await json(await fetch(u,{cache:"no-store",credentials:"same-origin"}));
    var account=data.account;
    if(!account||account.verified!==true||account.role!=="worker")return null;
    return {id:account.id,csrf:data.csrfToken,account:account};
  }
  function clear(){generation++;if(panel){panel.querySelector(".worker-reference-gallery").replaceChildren();panel.querySelector('[name="reference-name"]').value="";}owner="";session=null;}
  async function refs(){
    var current=await status();if(!current){clear();return;}
    if(owner!==current.id)clear();owner=current.id;session=current;
    var started=generation,activePanel=panel;
    var data=await json(await fetch(url("references=1"),{cache:"no-store"}));
    var latest=await status();
    if(started!==generation||panel!==activePanel||!activePanel.isConnected)return;
    if(!latest||latest.id!==current.id){clear();return;}
    var gallery=panel.querySelector(".worker-reference-gallery");gallery.replaceChildren();
    (data.items||[]).forEach(function(row){
      var item=document.createElement("div"),image=document.createElement("img"),button=document.createElement("button");
      image.src=new URL(row.url.replace(/^\//,""),root).href;image.alt=text.title;
      image.width=100;image.height=100;image.style.objectFit="cover";
      button.type="button";button.textContent=text.remove;
      button.onclick=async function(){
        if(!confirm(text.confirm))return;button.disabled=true;
        try{
          var auth=await status();if(!auth||auth.id!==current.id){clear();return;}
          var body=new FormData();body.append("photoId",row.photoId);
          await json(await fetch(url("action=remove-reference"),{method:"POST",headers:{"X-CSRF-Token":auth.csrf},body:body}));
          await refs();
        }catch(e){panel.querySelector('[role="status"]').textContent=e.message;button.disabled=false;}
      };
      item.append(image,button);gallery.append(item);
    });
  }
  async function mount(){
    if(mounting)return;
    var target=document.querySelector("#worker-registration,.jst-career-hub");
    if(!target)return;
    mounting=true;
    try {
    var auth;try{auth=await status();}catch(_){return;}
    if(panel&&panel.isConnected){
      if(auth&&auth.id===owner)return;
      clear();panel.remove();panel=null;
    }
    if(!auth||!target.isConnected)return;
    var countries=await json(await fetch(new URL("data/work-countries.json",root),{cache:"no-store"}));
    if(!Array.isArray(countries)||!target.isConnected)return;
    panel=document.createElement("section");panel.className="worker-private-references";
    owner=auth.id;session=auth;
    var title=document.createElement("h3");title.textContent=text.title;
    var note=document.createElement("p");note.textContent=text.note;panel.append(title,note);
    var countryLabel=document.createElement("label"),country=document.createElement("select");
    countryLabel.textContent=text.country;country.name="reference-country";
    var countryNames;try{countryNames=new Intl.DisplayNames([document.documentElement.lang||"hu"],{type:"region"});}catch(_){}
    var host=window.location.hostname.toLowerCase().replace(/^www\./,"");
    var defaultCode=({"szakmester.hu":"HU","masterbun.ro":"RO","fachmeister.eu":location.pathname.startsWith("/de/")?"DE":"AT"})[host]||(document.documentElement.lang.startsWith("de")?(location.pathname.startsWith("/de/")?"DE":"AT"):document.documentElement.lang.startsWith("ro")?"RO":"HU");
    countries.forEach(function(row){var option=document.createElement("option");option.value=row.code;option.textContent=countryNames?countryNames.of(row.code):row.code;option.selected=row.code===defaultCode;country.append(option);});
    countryLabel.append(country);panel.append(countryLabel);
    ["province","city","category","name"].forEach(function(key){
      var label=document.createElement("label"),input=document.createElement("input");
      label.textContent=text[key];input.name="reference-"+key;input.maxLength=100;input.type="text";
      label.append(input);panel.append(label);
    });
    var label=document.createElement("label"),anonymous=document.createElement("input");
    anonymous.type="checkbox";anonymous.name="reference-anonymous";anonymous.checked=true;
    label.append(anonymous,document.createTextNode(text.anonymous));panel.append(label);
    var picker=document.createElement("input");picker.type="file";picker.multiple=true;
    picker.accept="image/jpeg,image/png,image/webp";picker.setAttribute("aria-label",text.upload);
    var show=document.createElement("button");show.type="button";show.textContent=text.show;show.onclick=function(){refs().catch(function(e){message.textContent=e.message;});};
    var gallery=document.createElement("div");gallery.className="worker-reference-gallery";
    var message=document.createElement("p");message.setAttribute("role","status");
    picker.onchange=async function(){
      picker.disabled=true;
      try{
        var current=await status();if(!current||current.id!==auth.id){clear();throw Error("Session changed.");}
        var pending=false;
        for(var file of Array.from(picker.files||[])){
          if(file.size>2097152)throw Error("Maximum 2 MB.");
          var body=new FormData();body.append("photo",file,file.name);
          var metadata={countryCode:country.value,province:panel.querySelector('[name="reference-province"]').value,city:panel.querySelector('[name="reference-city"]').value,
            category:panel.querySelector('[name="reference-category"]').value,user_name:panel.querySelector('[name="reference-name"]').value,
            visibilityMode:anonymous.checked?"anonymous":"named"};
          if(!metadata.province.trim()||!metadata.category.trim()||(!anonymous.checked&&!metadata.user_name.trim()))throw Error(text.required);
          body.append("imageMetadata",JSON.stringify(metadata));
          var saved=await json(await fetch(url("kind=reference"),{method:"POST",headers:{"X-CSRF-Token":current.csrf},body:body}));
          pending=pending||saved.filenamePending;
        }
        message.textContent=pending?text.pending:text.saved;await refs();
      }catch(e){message.textContent=e.message;}
      finally{picker.disabled=false;picker.value="";}
    };
    panel.append(picker,show,gallery,message);target.append(panel);
    } catch (_) {
      if(panel&&!panel.isConnected){panel=null;clear();}
    } finally {mounting=false;}
  }
  new MutationObserver(function(events){
    if(panel&&events.every(function(event){return panel.contains(event.target);}))return;
    // Auth changes re-check ownership without erasing inputs on unrelated carousel changes.
    clearTimeout(timer);timer=setTimeout(mount,150);
  }).observe(document.body,{childList:true,subtree:true});
  mount();
})();
