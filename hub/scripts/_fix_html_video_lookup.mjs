import fs from "node:fs";
import path from "node:path";

const engPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "lib", "ecmdWhatsIncludedEngine.ts");
let src = fs.readFileSync(engPath, "utf8").replace(/\r\n/g, "\n");

// Upgrade paintDetailedWiDom so it finds:
//   1. #videoWiG / .videoWiG (if present)
//   2. Any <video> inside #videoWiGBox / .videoWiGBox
//   3. Any <video> inside #scrollboxWiG, #mainLightboxMsb, or [data-ecmd-modal-open-id="whatsIncludedModal"] (Zero-ID HTML Video support!)
const oldVideoLookupRe = /const videoBoxes = Array\.from\(doc\.querySelectorAll<HTMLElement>\('\[id="videoWiGBox"\], \.videoWiGBox'\)\);\s*\n\s*const videoNodes = Array\.from\(doc\.querySelectorAll<HTMLElement>\('\[id="videoWiG"\], \.videoWiG'\)\);/;

if (!oldVideoLookupRe.test(src)) {
  throw new Error("Could not locate videoBoxes/videoNodes lookup in ecmdWhatsIncludedEngine.ts");
}

const newVideoLookup = `const videoBoxes = Array.from(doc.querySelectorAll<HTMLElement>('[id="videoWiGBox"], .videoWiGBox'));
  const explicitVideoNodes = Array.from(doc.querySelectorAll<HTMLElement>('[id="videoWiG"], .videoWiG'));
  const scopedFallbackVideos = Array.from(
    doc.querySelectorAll<HTMLElement>(
      '[id="videoWiGBox"] video, .videoWiGBox video, [id="scrollboxWiG"] video, .scrollboxWiG video, [id="mainLightboxMsb"] video, [data-ecmd-modal-open-id="whatsIncludedModal"] video, [id="whatsIncludedModal"] video'
    )
  );
  const videoNodes = Array.from(new Set<HTMLElement>([...explicitVideoNodes, ...scopedFallbackVideos]));`;

src = src.replace(oldVideoLookupRe, newVideoLookup);

// Also remove any <source> child tags inside Plasmic's HTML Video <video> element when swapping src,
// because browser <video><source src="flower.webm"/></video> overrides video.src unless cleared!
const oldSrcAssignRe = /if \(vidEl\.src !== videoUrl\) \{\s*\n\s*vidEl\.src = videoUrl;\s*\n\s*\}/;
if (oldSrcAssignRe.test(src)) {
  src = src.replace(
    oldSrcAssignRe,
    `Array.from(vidEl.querySelectorAll("source")).forEach((sNode) => sNode.remove());
      if (vidEl.getAttribute("src") !== videoUrl) {
        vidEl.setAttribute("src", videoUrl);
        vidEl.src = videoUrl;
        try { vidEl.load(); } catch {}
      }`
  );
}

fs.writeFileSync(engPath, src, "utf8");
console.log("Updated ecmdWhatsIncludedEngine.ts: auto-detects Plasmic HTML Video (<video>) without needing an HTML ID + clears placeholder <source> tags!");
