"use strict";
function replaceRequired(text,from,to,label){
  if(text.includes(to))return text;
  if(!text.includes(from))throw new Error("BIND_MARKER_MISSING_"+label);
  return text.replace(from,to);
}
function bind(source,path){
  if(path==="php/submit.php"){
    source=replaceRequired(source,
      "$catalogue = json_decode((string)@file_get_contents(__DIR__ . '/../data/categories.json'), true);",
      "$catalogue = json_decode((string)@file_get_contents(__DIR__ . '/../data/' . ($type === 'register-worker' ? 'worker-professions.json' : 'categories.json')), true);",
      "WORKER_CATALOGUE");
    source=replaceRequired(source,
      "} elseif ($type === 'register-worker') {\n                $specialties = validatedMasterSpecialties([",
      "} elseif ($type === 'register-worker') {\n                require_once __DIR__ . '/worker-professions-core.php';\n                $data['experienceCategorySlugs'] = validatedWorkerExperience($data['experienceCategorySlugs'] ?? []);\n                $specialties = validatedWorkerSpecialties([",
      "WORKER_VALIDATOR");
    // This field also occurs in the pending approval; add only in this worker normalisation.
    source=replaceRequired(source,"$fullName = trim($data['firstName'] . ' ' . $data['lastName']);",
      "$fullName = trim($data['firstName'] . ' ' . $data['lastName']);\n    $workerExperienceCategorySlugs = $data['experienceCategorySlugs'] ?? [];",
      "WORKER_EXPERIENCE_CAPTURE");
    const begin=source.indexOf("$workerExperienceCategorySlugs ="),end=source.indexOf("\n}",begin);
    const part=source.slice(begin,end);
    const updated=part.includes("'experienceCategorySlugs' =>") ? part : replaceRequired(part,"'categorySlugs' => $data['categorySlugs'],",
      "'experienceCategorySlugs' => $workerExperienceCategorySlugs,\n        'categorySlugs' => $data['categorySlugs'],","WORKER_EXPERIENCE_STORE");
    return source.slice(0,begin)+updated+source.slice(end);
  }
  if(path==="php/worker-profile-submit-v1.php"){
    source=replaceRequired(source,"$cataloguePath = __DIR__ . '/../data/categories.json';",
      "$cataloguePath = __DIR__ . '/../data/worker-professions.json';","ACCOUNT_CATALOGUE");
    return replaceRequired(source,"require_once __DIR__ . '/master-specialties.php';\n    $specialties = validatedMasterSpecialties([",
      "require_once __DIR__ . '/worker-professions-core.php';\n    $specialties = validatedWorkerSpecialties([","ACCOUNT_VALIDATOR");
  }
  if(/^js\/worker-(register|search)-live-v[12]\.js$/.test(path)){
    source=source.replaceAll('"/data/categories.json"','"/php/worker-professions.php"')
      .replaceAll("/php/subcategories.php?parent=","/php/worker-profession-specialties.php?parent=");
    if(path==="js/worker-register-live-v1.js"){
      source=replaceRequired(source,"for (const [group, label] of groups) {",
        "for (const [group, label] of groups) {","FORM_GROUP"); // fail closed on unexpected old form
      const anchor="category.append(optgroup);";
      if(!source.includes('form.elements.experienceCategory')){
        source=replaceRequired(source,anchor,anchor+"\n          if (form.elements.experienceCategory) form.elements.experienceCategory.append(optgroup.cloneNode(true));","EXPERIENCE_OPTIONS");
        source=replaceRequired(source,"categorySlugs: [category.value],",
          "categorySlugs: [category.value],\n      experienceCategorySlugs: form.elements.experienceCategory?.value ? [form.elements.experienceCategory.value] : [],","EXPERIENCE_PAYLOAD");
      }
    }
    if(path==="js/worker-search-live-v1.js"){
      source=source.replace('const professionSlug = saved.get("profession");\n      const linked = professionSlug ? active.find(row => row.slug === professionSlug || Object.values(row.urlSlugs || {}).includes(professionSlug)) : null;\n      categorySelect.value = linked?.slug || (categoryNames.has(saved.get("category")) ? saved.get("category") : "");',
        'categorySelect.value = categoryNames.has(saved.get("category")) ? saved.get("category") : "";');
      source=replaceRequired(source,'categorySelect.value = categoryNames.has(saved.get("category")) ? saved.get("category") : "";',
        'const professionSlug = saved.get("profession");\n      let linked = professionSlug ? active.find(row => row.slug === professionSlug || Object.values(row.urlSlugs || {}).includes(professionSlug)) : null;\n      let linkedSpecialty = "";\n      if (professionSlug && !linked) {\n        const response = await fetch("/data/worker-profession-specialties.json", { cache: "no-store" });\n        if (!response.ok) throw new Error("A szakmai alirányok nem tölthetők be.");\n        const choices = await response.json();\n        if (!Array.isArray(choices)) throw new Error("Hibás szakmai aliránylista.");\n        const child = choices.find(row => row.slug === professionSlug || Object.values(row.urlSlugs || {}).includes(professionSlug));\n        if (child) { linked = active.find(row => row.slug === child.parentSlug); linkedSpecialty = child.slug; }\n      }\n      categorySelect.value = linked?.slug || (categoryNames.has(saved.get("category")) ? saved.get("category") : "");',"PROFESSION_LINK");
      source=source.replace('saved.get("subcategory") || ""','saved.get("subcategory") || linkedSpecialty || ""');
    }
    return source;
  }
  if(path==="admin/index.php"){
    if(!source.includes("worker-professions-admin.php")){
      const anchor="function categoryLabel(string $value): string {";
      source=replaceRequired(source,anchor,"require_once __DIR__ . '/worker-professions-admin.php';\n\n"+anchor,"ADMIN_INCLUDE");
    }
    source=replaceRequired(source,"$checked = validatedMasterSpecialties([\n                    'categorySlugs' => $found['categorySlugs'],",
      "$checked = validatedWorkerSpecialties([\n                    'categorySlugs' => $found['categorySlugs'],","ADMIN_APPROVAL");
    source=source.replace("array_map('categoryLabel', $editWorkerCategories)","array_map('workerProfessionLabel', $editWorkerCategories)")
      .replace("array_map('categoryLabel', $categories)","array_map('workerProfessionLabel', $categories)");
    const start=source.indexOf("if ($action === 'save-munkas-edit'"),end=source.indexOf("if ($action === 'reject-mester'",start);
    if(start<0||end<0)throw new Error("ADMIN_SAVE_MARKER");
    let block=source.slice(start,end);
    block=replaceRequired(block,"$pendings = readJson(PENDING_MUNKAS_FILE);",
      "$pendings = readJson(PENDING_MUNKAS_FILE);\n        $workerProfessionSaveError = null;","ADMIN_ERROR");
    block=replaceRequired(block,"$p['name']        =",
      "try { workerProfessionAdminApply($p, $_POST); }\n                catch (DomainException | RuntimeException $e) { $workerProfessionSaveError = $e->getMessage(); break; }\n                $p['name']        =","ADMIN_APPLY");
    block=replaceRequired(block,"writeJson(PENDING_MUNKAS_FILE, $pendings);",
      "if ($workerProfessionSaveError === null) writeJson(PENDING_MUNKAS_FILE, $pendings);","ADMIN_SAVE_GUARD");
    block=replaceRequired(block,"$msg = 'Munkakereső adatai módosítva.'; $action = '';",
      "$msgType = $workerProfessionSaveError === null ? 'success' : 'error';\n        $msg = $workerProfessionSaveError ?? 'Munkakereső adatai módosítva.'; $action = '';","ADMIN_SAVE_MESSAGE");
    source=source.slice(0,start)+block+source.slice(end);
    source=replaceRequired(source,'<form method="post" action="?tab=pending&action=save-munkas-edit&id=<?= $editPW[\'id\'] ?>">\n    <div class="row g-2">',
      '<form method="post" action="?tab=pending&action=save-munkas-edit&id=<?= $editPW[\'id\'] ?>">\n    <div class="row g-2">\n      <?php workerProfessionAdminFields($editPW); ?>',"ADMIN_FIELDS");
    source=replaceRequired(source,"'categorySlugs' => $found['categorySlugs'] ?? [],",
      "'experienceCategorySlugs' => $found['experienceCategorySlugs'] ?? [],\n                'categorySlugs' => $found['categorySlugs'] ?? [],","ADMIN_COPY_EXPERIENCE");
    return source;
  }
  if(path==="munkakereso-jelentkezes.php"&&!source.includes('name="experienceCategory"')&&source.includes('name="category" required disabled')){
    return source.replace('<label>Alkategória (nem kötelező)',
      '<label>Korábban végzett szakma (nem kötelező) <select name="experienceCategory"><option value="">Nincs kiválasztva</option></select></label>\n            <label>Alkategória (nem kötelező)');
  }
  return source;
}
module.exports={bind};
