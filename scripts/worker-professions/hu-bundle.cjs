"use strict";
const ts=require("typescript");
function patch(text){
  const sf=ts.createSourceFile("hu.js",text,ts.ScriptTarget.ESNext,true,ts.ScriptKind.JS);
  const functions=new Map(sf.statements.filter(ts.isFunctionDeclaration).filter(s=>s.name).map(s=>[s.name.text,s]));
  const fn=functions.get("PausedWorkerSearch");
  if(!fn||!fn.getText(sf).includes("= useCategoryGroups();"))throw Error("HU_SEARCH_BASELINE_CHANGED");
  const prefill=`
  const [linkedProfession] = reactExports.useState(() => new URLSearchParams(location.hash.split("?")[1] || location.search).get("profession"));
  reactExports.useEffect(() => {
    if (!linkedProfession) return;
    let active = true;
    Promise.all(["/php/worker-professions.php", "/data/worker-profession-specialties.json"].map(async url => {
      const response = await fetch(url, {cache: "no-store"});
      if (!response.ok) throw new Error("A szakmai hivatkozás nem tölthető be.");
      return response.json();
    })).then(([rows, children]) => {
      const matches = row => row.slug === linkedProfession || Object.values(row.urlSlugs || {}).includes(linkedProfession);
      const parent = rows.find(matches), child = parent ? null : children.find(matches);
      const category = parent?.slug || child?.parentSlug;
      if (active && category) setFilters(current => ({...current, category, subcategory: child?.slug || ""}));
    }).catch(() => { if (active) setResultsError("A szakmai hivatkozás nem tölthető be."); });
    return () => { active = false; };
  }, [linkedProfession]);
`;
  let component=fn.getText(sf).replace("= useCategoryGroups();","= useWorkerProfessionGroupsRelease();")
    .replaceAll("php/subcategories.php?parent=","php/worker-profession-specialties.php?parent=")
    .replace('  const categories = reactExports.useMemo',prefill+'\n  const categories = reactExports.useMemo');
  const hook=`
function useWorkerProfessionGroupsRelease() {
  const [state, setState] = reactExports.useState({groups: [], loading: true, error: null});
  reactExports.useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await fetch("/php/worker-professions.php", {cache: "no-store"});
        if (!response.ok) throw new Error("A munkakeresői szakmák nem tölthetők be.");
        const rows = await response.json();
        if (!Array.isArray(rows) || !rows.length) throw new Error("Hibás munkakeresői szakmalista.");
        if (active) setState({groups: buildLiveCategoryGroups(rows), loading: false, error: null});
      } catch (error) { if (active) setState({groups: [], loading: false, error: error.message}); }
    }
    void load();
    const timer = setInterval(load, 30000);
    return () => { active = false; clearInterval(timer); };
  }, []);
  return state;
}
`;
  const output=text.slice(0,fn.getStart(sf))+hook+component+text.slice(fn.end);
  const after=ts.createSourceFile("hu-after.js",output,ts.ScriptTarget.ESNext,true,ts.ScriptKind.JS);
  if(after.parseDiagnostics.length)throw Error("HU_SEARCH_SYNTAX");
  // Everything except the worker search declaration and its private hook remains identical.
  const replaced=output.replace(hook+component,fn.getText(sf));
  if(replaced!==text)throw Error("HU_MASTER_SCOPE_CHANGED");
  return output;
}
module.exports={patch};
