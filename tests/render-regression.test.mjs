import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const homepageArtifact = path.resolve(".next/server/app/index.html");
const globalsCssSource = path.resolve("src/app/globals.css");
const pageSource = path.resolve("src/app/page.tsx");
const heroSource = path.resolve("src/components/Hero.tsx");
const profilePortraitSource = path.resolve("src/components/ProfilePortrait.tsx");
const navbarSource = path.resolve("src/components/Navbar.tsx");
const experienceSectionSource = path.resolve("src/components/ExperienceAndAchievements.tsx");
const experienceCardSource = path.resolve("src/components/ExperienceCard.tsx");
const contactSource = path.resolve("src/components/Contact.tsx");
const footerSource = path.resolve("src/components/Footer.tsx");
const sectionContainerSource = path.resolve("src/components/SectionContainer.tsx");
const sectionHeadingSource = path.resolve("src/components/SectionHeading.tsx");
const projectCardSource = path.resolve("src/components/ProjectCard.tsx");
const projectPreviewSource = path.resolve("src/components/ProjectPreview.tsx");
const screenVariants = new Set([
  "sm",
  "md",
  "lg",
  "xl",
  "2xl",
  "max-sm",
  "max-md",
  "max-lg",
  "max-xl",
  "max-2xl",
]);

function isBaseOrScreenHidingUtility(token) {
  const segments = token.split(":");
  const utility = segments.pop();

  if (!["hidden", "invisible", "opacity-0", "sr-only"].includes(utility)) {
    return false;
  }

  if (segments.includes("print")) {
    return false;
  }

  return segments.length === 0 || segments.some((variant) => screenVariants.has(variant));
}

async function readHomepage() {
  return readFile(homepageArtifact, "utf8").catch((error) => {
    throw new Error("Build artifact is missing. Run npm run build first.", {
      cause: error,
    });
  });
}

function getMarkedList(html, tagName, marker) {
  const openingTagPattern = new RegExp(
    `<${tagName}\\b(?=[^>]*\\b${marker}(?:=(?:"[^"]*"|'[^']*'|[^\\s>]+))?)[^>]*>`,
    "i",
  );
  const openingTag = openingTagPattern.exec(html);

  assert.ok(
    openingTag,
    `Render contract: expected one ${tagName} marked with ${marker}.`,
  );

  const contentStart = openingTag.index + openingTag[0].length;
  const sameTagPattern = new RegExp(`<\\/?${tagName}\\b[^>]*>`, "gi");
  let depth = 1;
  let tag;

  sameTagPattern.lastIndex = contentStart;

  while ((tag = sameTagPattern.exec(html)) !== null) {
    const isClosingTag = /^<\//.test(tag[0]);
    const isSelfClosingTag = /\/>$/.test(tag[0]);

    if (isClosingTag) {
      depth -= 1;
    } else if (!isSelfClosingTag) {
      depth += 1;
    }

    if (depth === 0) {
      return html.slice(contentStart, tag.index);
    }
  }

  assert.fail(
    `Render contract: expected the ${tagName} marked with ${marker} to be closed.`,
  );
}

function countMarkedListItems(listHtml, marker) {
  return [
    ...listHtml.matchAll(
      new RegExp(
        `<li\\b(?=[^>]*\\b${marker}(?:=(?:"[^"]*"|'[^']*'|[^\\s>]+))?)[^>]*>`,
        "gi",
      ),
    ),
  ].length;
}

function getAttribute(openingTag, attributeName) {
  const attribute = openingTag.match(
    new RegExp(
      `\\s${attributeName}(?:\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+)))?`,
      "i",
    ),
  );

  if (!attribute) {
    return undefined;
  }

  return attribute.slice(1).find((value) => value !== undefined) ?? "";
}

function getMarkedElements(html, tagName, marker) {
  const openingTagPattern = new RegExp(
    `<${tagName}\\b(?=[^>]*\\b${marker}(?:\\s*=\\s*(?:"[^"]*"|'[^']*'|[^\\s>]+))?)[^>]*>`,
    "gi",
  );
  const elements = [];
  let searchIndex = 0;

  while (searchIndex < html.length) {
    openingTagPattern.lastIndex = searchIndex;
    const openingTag = openingTagPattern.exec(html);

    if (!openingTag) {
      break;
    }

    const contentStart = openingTag.index + openingTag[0].length;
    const sameTagPattern = new RegExp(`<\\/?${tagName}\\b[^>]*>`, "gi");
    let depth = 1;
    let tag;
    let closingTagEnd;

    sameTagPattern.lastIndex = contentStart;

    while ((tag = sameTagPattern.exec(html)) !== null) {
      if (/^<\//.test(tag[0])) {
        depth -= 1;
      } else if (!/\/>$/.test(tag[0])) {
        depth += 1;
      }

      if (depth === 0) {
        closingTagEnd = sameTagPattern.lastIndex;
        elements.push({
          content: html.slice(contentStart, tag.index),
          html: html.slice(openingTag.index, closingTagEnd),
          openingTag: openingTag[0],
        });
        searchIndex = closingTagEnd;
        break;
      }
    }

    assert.ok(
      closingTagEnd,
      `Render contract: expected ${tagName} marked with ${marker} to be closed.`,
    );
  }

  return elements;
}

function getHexCustomProperty(css, propertyName) {
  const value = css.match(
    new RegExp(`--${propertyName}:\\s*(#[0-9a-f]{6})\\s*;`, "i"),
  )?.[1];

  assert.ok(value, `Contrast contract: expected --${propertyName} to use a six-digit hex value.`);
  return value;
}

function relativeLuminance(hexColor) {
  const channels = hexColor
    .slice(1)
    .match(/.{2}/g)
    .map((channel) => Number.parseInt(channel, 16) / 255)
    .map((channel) =>
      channel <= 0.04045
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4,
    );

  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrastRatio(foreground, background) {
  const luminances = [relativeLuminance(foreground), relativeLuminance(background)].sort(
    (left, right) => right - left,
  );

  return (luminances[0] + 0.05) / (luminances[1] + 0.05);
}

test("the marked-list extractor keeps nested lists of the same tag", () => {
  const html = [
    "<ul data-test-region>",
    "<li><ul><li>Nested item</li></ul></li>",
    "<li data-after-nested>Following item</li>",
    "</ul>",
  ].join("");

  const region = getMarkedList(html, "ul", "data-test-region");

  assert.match(
    region,
    /<li data-after-nested>/,
    "Marked-list extraction must continue past a nested list's closing tag.",
  );
});

test("the homepage uses the CV-backed Anjas identity and contact address", async () => {
  const html = await readHomepage();

  assert.match(html, /\bAnjas\b/, "Identity regression: expected the Anjas brand name.");
  assert.match(
    html,
    /Rafie Najwan Anjasmara/,
    "Identity regression: expected the CV-backed full name.",
  );
  assert.match(
    html,
    /rafie\.anjasmara@gmail\.com/,
    "Identity regression: expected the CV-backed email address.",
  );
  assert.doesNotMatch(
    html,
    new RegExp(["Ja", "sss"].join(""), "i"),
    "Identity regression: the previous brand must not remain in rendered content.",
  );
});

test("the homepage avoids generic promotional copy", async () => {
  const html = await readHomepage();

  for (const phrase of [
    "AI-powered",
    "cutting-edge",
    "game-changing",
    "next-generation",
    "revolutionary",
    "seamless experience",
    "CV-backed",
    "arranged for quick scanning",
    "Built with a clear job to do",
    "Start a conversation",
    "What I built",
    "What I learned",
  ]) {
    assert.doesNotMatch(
      html,
      new RegExp(phrase, "i"),
      `Copy regression: remove generic promotional phrase "${phrase}".`,
    );
  }
});

test("the homepage follows the compact editorial section order", async () => {
  const source = await readFile(pageSource, "utf8");
  const markers = ["<Hero", "<About", "<ExperienceAndAchievements", "<FeaturedProjects", "<Contact"];
  const positions = markers.map((marker) => source.indexOf(marker));

  assert.ok(
    positions.every((position) => position >= 0),
    "Hybrid foundation: expected Hero, About, Experience, Projects, and Contact in the page composition.",
  );
  assert.deepEqual(
    positions,
    [...positions].sort((left, right) => left - right),
    "Hybrid foundation: sections must follow Hero, About, Experience, Projects, and Contact order.",
  );
  assert.doesNotMatch(
    source,
    /<CurrentFocus\b|<WorkAreas\b|id="now"/,
    "Hybrid foundation: stack content should live with Experience instead of a separate Now section.",
  );
});

test("retired template components are absent from the source tree", async () => {
  for (const file of ["CurrentFocus.tsx", "WorkAreas.tsx", "TechPill.tsx"]) {
    await assert.rejects(
      access(path.resolve("src/components", file)),
      { code: "ENOENT" },
      `Source cleanup regression: ${file} must not remain as unused template code.`,
    );
  }
});

test("the navigation points only to the four editorial sections", async () => {
  const source = await readFile(navbarSource, "utf8");
  const hrefs = [...source.matchAll(/\{ href: "(#[^"]+)", label:/g)].map((match) => match[1]);

  assert.deepEqual(
    hrefs,
    ["#about", "#experience", "#projects", "#contact"],
    "Hybrid foundation: navigation should match About, Experience, Projects, and Contact.",
  );
});

test("shared section primitives expose editorial markers", async () => {
  const [containerSource, headingSource] = await Promise.all([
    readFile(sectionContainerSource, "utf8"),
    readFile(sectionHeadingSource, "utf8"),
  ]);

  assert.match(
    containerSource,
    /data-editorial-section/,
    "Editorial foundation: shared section containers need a stable render marker.",
  );
  assert.match(
    headingSource,
    /index:\s*string/,
    "Editorial foundation: shared headings must require a section index.",
  );
  assert.match(
    headingSource,
    /data-section-index/,
    "Editorial foundation: section indices need a stable render marker.",
  );
  assert.match(
    headingSource,
    /data-section-rule/,
    "Motion regression: section headings need a dedicated rule for the restrained reveal.",
  );
});

test("motion stays restrained, CSS-driven, and optional", async () => {
  const [css, html] = await Promise.all([
    readFile(globalsCssSource, "utf8"),
    readHomepage(),
  ]);

  assert.match(html, /data-hero-image/, "Motion regression: the hero image needs a stable animation marker.");
  assert.match(css, /@keyframes\s+hero-portrait-enter/, "Motion regression: expected the short hero portrait entrance.");
  assert.match(css, /@keyframes\s+section-rule-reveal/, "Motion regression: expected the section rule reveal.");
  assert.match(css, /animation-timeline:\s*view\(\)/, "Motion regression: section motion must follow viewport entry without runtime JavaScript.");
  assert.match(css, /\[data-project-card\]:hover[\s\S]*translateY\(-3px\)/, "Motion regression: project hover must remain a small three-pixel lift.");
  assert.match(
    css,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*animation:\s*none\s*!important/,
    "Motion regression: reduced-motion users must receive the static presentation.",
  );
  assert.doesNotMatch(css, /@keyframes\s+[^\s{]*fade/i, "Motion regression: avoid generic fade animation presets.");
});

test("the experience timeline uses a viewport-driven progress rule", async () => {
  const css = await readFile(globalsCssSource, "utf8");

  assert.match(css, /@keyframes\s+timeline-progress/, "Motion regression: expected a dedicated timeline progress animation.");
  assert.match(css, /\[data-experience-timeline\]::after/, "Motion regression: the experience list must own its progress rule.");
});

test("homepage elements do not prerender with inline zero opacity", async () => {
  const html = await readHomepage();

  const zeroOpacityStyles = [...html.matchAll(/\sstyle="([^"]*)"/gi)].filter(
    ([, declarations]) =>
      declarations.split(";").some((declaration) => {
        const separator = declaration.indexOf(":");

        if (separator === -1) {
          return false;
        }

        const property = declaration.slice(0, separator).trim().toLowerCase();
        const value = declaration.slice(separator + 1).trim();

        return property === "opacity" && /^0(?:\.0+)?$/.test(value);
      }),
  );

  assert.equal(
    zeroOpacityStyles.length,
    0,
    `Render visibility regression: expected no prerendered homepage element to have inline opacity set to zero, found ${zeroOpacityStyles.length}.`,
  );
});

test("the hero keeps its viewport height treatment off compact screens", async () => {
  const html = await readHomepage();
  const heroTag = html.match(/<section\b(?=[^>]*\bid="hero")[^>]*>/i)?.[0];

  assert.ok(heroTag, "Hero regression: expected a section with id=\"hero\".");

  const className = getAttribute(heroTag, "class") ?? "";
  const classes = className.split(/\s+/);

  assert.ok(
    classes.includes("lg:min-h-[calc(100svh-8rem)]"),
    "Hero regression: large screens should retain a compact viewport-height composition.",
  );
  assert.ok(
    !classes.includes("min-h-[calc(100svh-4rem)]"),
    "Hero regression: compact screens should use content height so the next section is visible.",
  );
});

test("the homepage uses one replaceable local profile portrait", async () => {
  const html = await readHomepage();
  const portraits = getMarkedElements(html, "figure", "data-profile-portrait");
  const aboutVisuals = getMarkedElements(html, "figure", "data-about-visual");

  assert.match(
    html,
    /Hi,[\s\S]{0,80}Anjas/i,
    "Hero regression: expected the compact identity-led greeting.",
  );
  assert.equal(
    portraits.length,
    1,
    `Asset regression: expected one marked profile portrait, found ${portraits.length}.`,
  );
  assert.equal(
    aboutVisuals.length,
    0,
    `Asset regression: About must not duplicate the profile portrait, found ${aboutVisuals.length} visual(s).`,
  );
  assert.match(
    portraits[0].content,
    /src="\/assets\/portfolio\/profile-photo\.png"/,
    "Asset regression: the portrait must use the stable local replacement path.",
  );
  assert.doesNotMatch(
    html,
    /hero-character\.png|about-character\.png/,
    "Asset regression: retired illustration filenames must not remain in rendered output.",
  );
  assert.doesNotMatch(
    html,
    /figma\.com\/api\/mcp\/asset/i,
    "Asset regression: expiring Figma asset URLs must not reach rendered output.",
  );
});

test("the compact hero keeps its illustration and primary action bounded", async () => {
  const [hero, portrait] = await Promise.all([
    readFile(heroSource, "utf8"),
    readFile(profilePortraitSource, "utf8"),
  ]);

  assert.match(
    hero,
    /<ProfilePortrait\s*\/>/,
    "Hero regression: expected the reusable profile portrait component.",
  );
  assert.match(
    portrait,
    /\baspect-square\b/,
    "Hero regression: the portrait needs a stable square frame.",
  );
  assert.match(
    portrait,
    /max-\[360px\]:max-w-\[160px\]/,
    "Hero regression: narrow screens need a bounded portrait so About remains visible.",
  );
  assert.match(
    portrait,
    /\bobject-cover\b/,
    "Hero regression: replacement photos must fill the stable frame without shifting layout.",
  );
  assert.match(
    hero,
    /max-\[360px\]:pb-6[\s\S]*max-\[360px\]:pt-20/,
    "Hero regression: narrow screens need compact vertical spacing.",
  );
});

test("the mobile backdrop is stacked above the persistent navigation shell", async () => {
  const source = await readFile(navbarSource, "utf8");
  const shellTag = source.match(
    /<header\b(?=[^>]*\bdata-navigation-shell\b)[^>]*>/i,
  )?.[0];
  const backdropTag = source.match(
    /<div\b(?=[^>]*\bdata-mobile-menu-backdrop\b)[^>]*>/i,
  )?.[0];

  assert.ok(shellTag, "Navigation regression: expected a marked persistent shell.");
  assert.ok(backdropTag, "Navigation regression: expected a marked mobile backdrop.");

  const shellClasses = (getAttribute(shellTag, "className") ?? "").split(/\s+/);
  const backdropClasses = (getAttribute(backdropTag, "className") ?? "").split(/\s+/);

  assert.ok(
    shellClasses.includes("z-30"),
    "Navigation regression: the persistent shell must remain below the mobile backdrop.",
  );
  assert.ok(
    backdropClasses.includes("z-40"),
    "Navigation regression: the mobile backdrop must remain above the persistent shell.",
  );
});

test("subtle text meets WCAG AA contrast on its canvas and profile surfaces", async () => {
  const css = await readFile(globalsCssSource, "utf8");
  const foreground = getHexCustomProperty(css, "foreground-subtle");

  for (const backgroundName of ["canvas", "surface"]) {
    const background = getHexCustomProperty(css, backgroundName);
    const ratio = contrastRatio(foreground, background);

    assert.ok(
      ratio >= 4.5,
      `Contrast regression: --foreground-subtle must reach 4.5:1 on --${backgroundName}; received ${ratio.toFixed(2)}:1.`,
    );
  }
});

test("each project card owns one accessible project-specific concept preview", async () => {
  const html = await readHomepage();
  const expectedProjects = [
    { id: "bitewise", layout: "nutrition-dashboard" },
    { id: "floou", layout: "order-flow" },
    { id: "medic", layout: "vendor-catalog" },
    { id: "orchestrator", layout: "controller-workers" },
  ];
  const cards = getMarkedElements(html, "article", "data-project-card");
  const previews = getMarkedElements(html, "div", "data-project-preview");

  assert.equal(
    cards.length,
    expectedProjects.length,
    `Project preview regression: expected ${expectedProjects.length} marked project cards, found ${cards.length}.`,
  );
  assert.equal(
    previews.length,
    cards.length,
    `Project preview regression: expected preview count to equal project card count (${cards.length}), found ${previews.length}.`,
  );

  const renderedLayouts = previews.map((preview) =>
    getAttribute(preview.openingTag, "data-preview-layout"),
  );
  assert.equal(
    new Set(renderedLayouts).size,
    expectedProjects.length,
    "Project preview regression: every project must use a unique layout marker.",
  );

  for (const expectedProject of expectedProjects) {
    const matchingCards = cards.filter(
      (card) =>
        getAttribute(card.openingTag, "data-project-card") ===
        expectedProject.id,
    );
    const matchingPreviews = previews.filter(
      (preview) =>
        getAttribute(preview.openingTag, "data-project-preview") ===
        expectedProject.id,
    );

    assert.equal(
      matchingCards.length,
      1,
      `Project preview regression: expected one project card for ${expectedProject.id}, found ${matchingCards.length}.`,
    );
    assert.equal(
      matchingPreviews.length,
      1,
      `Project preview regression: expected one preview for ${expectedProject.id}, found ${matchingPreviews.length}.`,
    );

    const cardPreviews = getMarkedElements(
      matchingCards[0].content,
      "div",
      "data-project-preview",
    );
    assert.equal(
      cardPreviews.length,
      1,
      `Project preview regression: expected ${expectedProject.id} card to contain exactly one preview, found ${cardPreviews.length}.`,
    );

    const [cardPreview] = cardPreviews;
    const previewClassName =
      getAttribute(cardPreview.openingTag, "class") ?? "";
    assert.equal(
      getAttribute(cardPreview.openingTag, "data-project-preview"),
      expectedProject.id,
      `Project preview regression: ${expectedProject.id} card owns a mismatched preview.`,
    );
    assert.equal(
      getAttribute(cardPreview.openingTag, "data-preview-layout"),
      expectedProject.layout,
      `Project preview regression: ${expectedProject.id} must use the ${expectedProject.layout} layout.`,
    );
    assert.equal(
      getAttribute(cardPreview.openingTag, "role"),
      "img",
      `Project preview regression: ${expectedProject.id} preview must use role="img".`,
    );
    assert.ok(
      previewClassName.split(/\s+/).includes("aspect-video"),
      `Project preview regression: ${expectedProject.id} preview must preserve a 16:9 aspect-video frame.`,
    );
    assert.ok(
      getAttribute(cardPreview.openingTag, "aria-label")?.trim(),
      `Project preview regression: ${expectedProject.id} preview must have a nonempty aria-label.`,
    );

    const directChildOpeningTag = cardPreview.content.match(
      /^\s*(<[a-z][\w:-]*\b[^>]*>)/i,
    )?.[1];
    assert.ok(
      directChildOpeningTag,
      `Project preview regression: ${expectedProject.id} preview must render a content wrapper.`,
    );
    assert.equal(
      getAttribute(directChildOpeningTag, "aria-hidden"),
      "true",
      `Project preview regression: ${expectedProject.id} visual content must remain aria-hidden beneath role="img".`,
    );

    const captions = getMarkedElements(
      cardPreview.content,
      "span",
      "data-preview-caption",
    );
    assert.equal(
      captions.length,
      1,
      `Project preview regression: ${expectedProject.id} must render exactly one marked concept caption, found ${captions.length}.`,
    );

    const [caption] = captions;
    const captionClassName =
      getAttribute(caption.openingTag, "class") ?? "";
    const captionHidingUtilities = captionClassName
      .split(/\s+/)
      .filter(isBaseOrScreenHidingUtility);

    assert.match(
      caption.content,
      /Concept preview/i,
      `Project preview regression: ${expectedProject.id} caption must identify the synthetic visual.`,
    );
    assert.deepEqual(
      captionHidingUtilities,
      [],
      `Project preview regression: ${expectedProject.id} caption must not use hiding utilities (${captionHidingUtilities.join(", ")}).`,
    );
    assert.equal(
      getAttribute(caption.openingTag, "hidden"),
      undefined,
      `Project preview regression: ${expectedProject.id} caption must not use the hidden attribute.`,
    );

    const captionStyle = getAttribute(caption.openingTag, "style") ?? "";
    assert.doesNotMatch(
      captionStyle,
      /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0(?:\.0+)?)\s*(?:;|$)/i,
      `Project preview regression: ${expectedProject.id} caption must not use inline hiding styles.`,
    );
  }
});

test("project cards and previews avoid ten-pixel interface copy", async () => {
  const [cardSource, previewSource] = await Promise.all([
    readFile(projectCardSource, "utf8"),
    readFile(projectPreviewSource, "utf8"),
  ]);

  for (const source of [cardSource, previewSource]) {
    assert.doesNotMatch(
      source,
      /text-\[10px\]/,
      "Typography regression: project interface copy must remain at least 11px.",
    );
  }

  assert.doesNotMatch(
    cardSource,
    /\btruncate\b/,
    "Typography regression: project tags should wrap rather than truncate their text.",
  );
  assert.match(
    previewSource,
    /\bgrid-cols-4\b[^"\n]*\bgap-0\.5\b[^"\n]*min-\[360px\]:grid-cols-\[1fr_auto_1fr_auto_1fr_auto_1fr\]/,
    "Typography regression: the compact order flow should reserve enough width for every label.",
  );
  assert.match(
    previewSource,
    /\bhidden\b[^"\n]*min-\[360px\]:block/,
    "Typography regression: decorative order-flow arrows should yield space below 360px.",
  );
});

test("project cards render numbered factual project scopes", async () => {
  const html = await readHomepage();
  const cards = getMarkedElements(html, "article", "data-project-card");

  assert.deepEqual(
    cards.map((card) => getAttribute(card.openingTag, "data-project-index")),
    ["01", "02", "03", "04"],
    "Project layout regression: projects must keep their editorial sequence.",
  );

  for (const card of cards) {
    const cardClasses = (getAttribute(card.openingTag, "class") ?? "").split(/\s+/);
    const details = getMarkedElements(card.content, "div", "data-project-detail");

    assert.ok(
      cardClasses.includes("bg-surface") && cardClasses.includes("rounded-card"),
      "Project layout regression: every project must use the compact surfaced card treatment.",
    );
    assert.equal(
      details.length,
      1,
      "Project layout regression: every project must show one concise scope block.",
    );
    for (const detail of details) {
      const classes = (getAttribute(detail.openingTag, "class") ?? "").split(/\s+/);
      assert.ok(
        !classes.includes("hidden"),
        "Project layout regression: case-study details must not be hidden on compact screens.",
      );
    }
    assert.match(
      details[0].content,
      /Scope/i,
      "Project copy regression: the project detail must be labeled Scope.",
    );
  }
});

test("the technical stack contains exactly four marked groups", async () => {
  const html = await readHomepage();
  const stack = getMarkedList(html, "ul", "data-stack-region");

  assert.equal(
    countMarkedListItems(stack, "data-stack-group"),
    4,
    "Technical stack regression: expected exactly four marked stack groups.",
  );
});

test("Experience pairs the technical stack with the CV-backed timeline", async () => {
  const html = await readHomepage();
  const source = await readFile(experienceSectionSource, "utf8");

  assert.match(
    source,
    /<SectionHeading\s+index="01"/,
    "Experience layout regression: the combined section must own the 01 heading.",
  );
  assert.match(
    source,
    /data-stack-region/,
    "Experience layout regression: the combined section must render the stack region.",
  );
  assert.match(
    html,
    /Technical Toolkit[\s\S]*Experience/i,
    "Experience layout regression: toolkit and role timeline must be presented together.",
  );
});

test("the experience timeline follows the latest professional profile in reverse chronological order", async () => {
  const html = await readHomepage();
  const timeline = getMarkedList(html, "ol", "data-experience-timeline");
  const entries = getMarkedElements(timeline, "li", "data-experience-entry");

  assert.deepEqual(
    entries.map((entry) => getAttribute(entry.openingTag, "data-experience-entry")),
    ["kamar-pelajar", "flyhigh", "bangkit"],
    "Experience regression: expected the three CV-backed roles in reverse chronological order.",
  );

  for (const entry of entries.slice(0, 2)) {
    assert.match(
      entry.content,
      />Backend Developer<\/h3>/,
      "Experience regression: Kamar Pelajar and FlyHigh must use the current Backend Developer title.",
    );
    assert.doesNotMatch(
      entry.content,
      /Backend Developer Intern/,
      "Experience regression: the outdated internship title must not remain.",
    );
  }

  for (const expectedText of [
    "Kamar Pelajar",
    "Backend Developer",
    "January 2025 - December 2025",
    "IT Research Team",
    "room-management CRUD APIs",
    "Ruang",
    "FlyHigh Sinergi Indonesia",
    "March 2025 - June 2025",
    "Zenith Team",
    "database schema and Entity-Relationship Diagram",
    "role-based access",
    "functional testing",
    "Bangkit Academy",
    "September 2024 - January 2025",
    "4,636 participants from more than 45,000 applicants",
    "Ahead of Schedule",
    "Node.js and Hapi",
    "Google Cloud Platform",
  ]) {
    assert.match(
      timeline,
      new RegExp(expectedText),
      `Experience regression: expected CV text "${expectedText}".`,
    );
  }
});

test("experience entries use the numbered editorial treatment", async () => {
  const html = await readHomepage();
  const timeline = getMarkedList(html, "ol", "data-experience-timeline");
  const entries = getMarkedElements(timeline, "li", "data-experience-entry");
  const [sectionSource, cardSource] = await Promise.all([
    readFile(experienceSectionSource, "utf8"),
    readFile(experienceCardSource, "utf8"),
  ]);

  assert.match(
    sectionSource,
    /<SectionHeading\s+index="01"/,
    "Experience layout regression: the section must own the 01 heading.",
  );
  assert.deepEqual(
    entries.map((entry) => getAttribute(entry.openingTag, "data-experience-index")),
    ["01", "02", "03"],
    "Experience layout regression: roles must keep their editorial sequence.",
  );
  assert.doesNotMatch(
    cardSource,
    /TechPill/,
    "Experience layout regression: technology should be readable text, not decorative pills.",
  );
});

test("the credential list follows the CV", async () => {
  const html = await readHomepage();
  const credentials = getMarkedElements(html, "li", "data-credential");

  assert.deepEqual(
    credentials.map((entry) => getAttribute(entry.openingTag, "data-credential")),
    ["google-cloud-badges", "idcamp-backend", "idcamp-data"],
    "Credential regression: expected all three CV-backed credentials in source order.",
  );

  for (const expectedText of [
    "Google Cloud Skills Boost Badges",
    "IDCamp Back-End Developer Intermediate and Expert Class Awardee",
    "IDCamp Data Scientist Intermediate and Expert Class Awardee",
  ]) {
    assert.match(
      html,
      new RegExp(expectedText),
      `Credential regression: expected CV text "${expectedText}".`,
    );
  }
});

test("each experience entry renders one native responsibilities disclosure", async () => {
  const html = await readHomepage();
  const timeline = getMarkedList(html, "ol", "data-experience-timeline");
  const disclosures = [...timeline.matchAll(/<details\b/gi)];
  const responsibilityLists = [...timeline.matchAll(/<ul\b/gi)];

  assert.equal(
    disclosures.length,
    3,
    "Experience regression: expected one native details disclosure for each experience entry.",
  );
  assert.equal(
    responsibilityLists.length,
    3,
    "Experience regression: expected responsibilities to be rendered in one list per experience entry.",
  );
});

test("contact closes the editorial sequence with one primary email action", async () => {
  const html = await readHomepage();
  const [contact, footer] = await Promise.all([
    readFile(contactSource, "utf8"),
    readFile(footerSource, "utf8"),
  ]);
  const emailLinks = getMarkedElements(html, "a", "data-primary-contact");

  assert.match(
    contact,
    /<SectionHeading\s+index="03"/,
    "Contact layout regression: Contact must close the sequence with the 03 heading.",
  );
  assert.match(
    contact,
    /data-contact-band/,
    "Contact layout regression: Contact must render as a distinct full-width band.",
  );
  assert.match(
    contact,
    /data-contact-band\s+className="bg-surface-low"/,
    "Contact layout regression: the contact band must use a restrained dark surface.",
  );
  assert.doesNotMatch(
    contact,
    /tone="contrast"|className="bg-action"/,
    "Contact layout regression: the contact band must not use the full accent treatment.",
  );
  assert.doesNotMatch(
    contact,
    /import Button/,
    "Contact layout regression: the editorial contact section should not render a button row.",
  );
  assert.equal(
    emailLinks.length,
    1,
    `Contact regression: expected one marked primary email link, found ${emailLinks.length}.`,
  );
  assert.equal(
    getAttribute(emailLinks[0].openingTag, "href"),
    "mailto:rafie.anjasmara@gmail.com",
    "Contact regression: the primary action must use the CV-backed email address.",
  );
  assert.doesNotMatch(
    footer,
    /Footer links/,
    "Footer regression: social links should live in Contact rather than be duplicated in the footer.",
  );
});
