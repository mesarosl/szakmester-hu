"use strict";
const{publishBundleTransform}=require("../hu-public-repair/publish-footer-category-label.cjs");
function optimizeHero(source){
 if(source.split("hero-3.png").length!==3)throw Error("Unexpected legacy hero image references");
 return source.replaceAll("hero-3.png","hero-3-1408.webp");
}
module.exports={optimizeHero};
if(require.main===module)publishBundleTransform({transformBundle:optimizeHero,assetTag:"fast-master-search"}).catch(e=>{console.error(e.message);process.exitCode=1});
