import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import release from "../../../../scripts/hu-public-repair/publish-footer-category-label.cjs";

const footer='jsx(Link, { href: CATEGORY_BASE_PATH, className: "hover:text-white", children: "Mesterségek leírása" })';
test("only the footer label changes; page headings and category URLs stay",()=>{
 const source='children: "Mesterségek leírása";\n'+footer+'\nconst header = [];\n';
 const result=release.patchFooterLabel(source);
 assert.equal(result,source.replace(footer,footer.replace('children: "Mesterségek leírása"','children: "'+release.label+'"')));
 assert.match(result,/^children: "Mesterségek leírása"/);
 assert.match(result,/href: CATEGORY_BASE_PATH/);
});
test("missing or ambiguous footer never produces a release",()=>{
 assert.throws(()=>release.patchFooterLabel('children: "Mesterségek leírása"'),/exactly one/);
 assert.throws(()=>release.patchFooterLabel(footer+footer),/exactly one/);
});
test("React footer uses the same visible category menu and existing route",()=>{
 const source=readFileSync(new URL("../../src/components/layout/Footer.tsx",import.meta.url),"utf8");
 assert.ok(source.includes('href={CATEGORY_BASE_PATH} className="hover:text-white">'+release.label));
});
