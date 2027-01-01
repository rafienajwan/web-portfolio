import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { access, mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

const homepageArtifact = path.resolve(".next/server/app/index.html");
const projectsPageArtifact = path.resolve(".next/server/app/projects.html");
const globalsCssSource = path.resolve("src/app/globals.css");
const layoutSource = path.resolve("src/app/layout.tsx");
const pageSource = path.resolve("src/app/page.tsx");
const heroSource = path.resolve("src/components/Hero.tsx");
const profilePortraitSource = path.resolve("src/components/ProfilePortrait.tsx");
const navbarSource = path.resolve("src/components/Navbar.tsx");
const aboutSource = path.resolve("src/components/About.tsx");
const experienceSectionSource = path.resolve("src/components/WorkExperience.tsx");
const badgesSource = path.resolve("src/components/Badges.tsx");
const contactSource = path.resolve("src/components/Contact.tsx");
const projectCardSource = path.resolve("src/components/ProjectShowcase.tsx");
const gallerySource = path.resolve("src/lib/useGallery.ts");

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
        closingTagEnd = tag.index + tag[0].length;
        elements.push({
          openingTag: openingTag[0],
          content: html.slice(contentStart, tag.index),
        });
        break;
      }
    }

    assert.ok(
      closingTagEnd,
      `Render contract: expected closing tag for ${tagName}[${marker}].`,
    );
    searchIndex = closingTagEnd;
  }

  return elements;
}

function getHexFromBlock(block, name) {
  const match = block.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})\\b`, "i"));
  assert.ok(match, `Expected custom property --${name} to use a six-digit hex color.`);
  return match[1];
}

function contrastRatio(firstHex, secondHex) {
  const luminance = (hex) => {
    const channels = [0, 2, 4]
      .map((offset) => parseInt(hex.slice(1 + offset, 3 + offset), 16) / 255)
      .map((channel) =>
        channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
      );

    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };

  const luminances = [luminance(firstHex), luminance(secondHex)].sort((a, b) => b - a);
  return (luminances[0] + 0.05) / (luminances[1] + 0.05);
}

async function readHomepage(artifact = homepageArtifact) {
  return readFile(artifact, "utf8").catch((error) => {
    throw new Error("Build artifact is missing. Run npm run build first.", {
      cause: error,
    });
  });
}

/** Text of some markup the way a visitor reads it. */
const textOf = (markup) =>
  markup
    .replace(/<[^>]*>/g, "")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&gt;", ">")
    .replaceAll("&lt;", "<")
    .replaceAll("&amp;", "&");

test("the homepage uses the Anjas Software Engineer & Fullstack identity and contact", async () => {
  const html = await readHomepage();

  assert.match(html, /\bAnjas\b/, "Identity regression: expected the Anjas brand wordmark.");
  assert.match(html, /Rafie Najwan Anjasmara/, "Expected full name in homepage.");
  assert.match(html, /rafie\.anjasmara@gmail\.com/, "Expected direct email link.");
  assert.match(
    html,
    /<h1\b[^>]*>Software engineer building fullstack apps, APIs, and cloud systems\./i,
    "Expected monumental fullstack headline in H1.",
  );
  assert.doesNotMatch(
    html,
    /\bremote\b/i,
    "Copy regression: 'Remote' must not appear anywhere on the portfolio.",
  );
});

test("the homepage avoids generic promotional copy and em dashes", async () => {
  const html = await readHomepage();
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  assert.ok(mainMatch, "Expected rendered <main> element.");

  assert.doesNotMatch(mainMatch[1], /\u2014/, "Copy regression: em dashes are forbidden.");

  for (const phrase of [
    "AI-powered",
    "cutting-edge",
    "game-changing",
    "next-generation",
    "revolutionary",
    "seamless experience",
  ]) {
    assert.doesNotMatch(
      html,
      new RegExp(phrase, "i"),
      `Copy regression: remove buzzword "${phrase}".`,
    );
  }
});

test("the page follows the modern Petal Arc + Liquid Glass composition order", async () => {
  const source = await readFile(pageSource, "utf8");
  const markers = [
    "<PetalArcBackdrop",
    "<Navbar",
    "<Hero",
    "<FeaturedProjects",
    "<WorkExperience",
    "<Badges",
    "<About",
    "<Contact",
  ];
  const positions = markers.map((marker) => source.indexOf(marker));

  assert.ok(
    positions.every((position) => position >= 0),
    "Expected PetalArcBackdrop, Navbar, Hero, Projects, Experience, Badges, About, and Contact.",
  );
  assert.deepEqual(
    positions,
    [...positions].sort((left, right) => left - right),
    "Page sections must remain in exact composition order.",
  );
});

test("the opening is only there for visitors who can watch it, and never holds the page back", async () => {
  const [css, layout, intro, scene, html] = await Promise.all([
    readFile(globalsCssSource, "utf8"),
    readFile(layoutSource, "utf8"),
    readFile(path.resolve("src/components/Opening.tsx"), "utf8"),
    readFile(path.resolve("src/lib/openingScene.ts"), "utf8"),
    readHomepage(),
  ]);

  assert.match(
    css,
    /html:not\(\[data-intro\]\) :is\(\[data-opening-stage\], \[data-opening-length\], \[data-desk-poster\]\) \{\s*display: none;/,
    "Without data-intro the page must start with the hero.",
  );
  assert.match(
    layout,
    /if\(!matchMedia\("\(prefers-reduced-motion: reduce\)"\)\.matches\)document\.documentElement\.dataset\.intro=/,
    "Reduced-motion visitors must not get the opening.",
  );
  assert.doesNotMatch(html, /<html[^>]*data-intro/, "Without JavaScript there must be no opening.");
  assert.match(html, /<a href="#hero"[^>]*>Enter the site<\/a>/, "Expected a way past the opening.");
  assert.match(intro, /begin\(\)\.catch\(giveUp\)/, "Without WebGL the opening must take itself away.");

  assert.doesNotMatch(intro, /import (?!type)[^;]*from "(?:three|@\/lib\/(?:openingScene|shapes|materials))/, "The 3D code must load after the page.");
  const scripts = [...html.matchAll(/<script[^>]*src="\/_next\/([^"?]+)/g)].map(([, file]) => path.resolve(".next", file));
  assert.ok(scripts.length > 0, "Expected scripts on the page.");
  for (const script of scripts) {
    assert.doesNotMatch(await readFile(script, "utf8"), /WebGLRenderer/, `${path.basename(script)} must not carry the 3D code.`);
  }
  for (const [, file] of scene.matchAll(/"(\/assets\/[^"]+)"/g)) await access(path.resolve(`public${file}`));
});

test("the shade of the 3D objects is baked for the shapes as they are now", () => {
  execFileSync(process.execPath, ["scripts/bake-shade.mjs", "--check"], { stdio: "pipe" });
});

test("the objects are on the page from the start, as pictures that scroll with it", async () => {
  const [html, layout, { DESK_OBJECTS, pictureOf }] = await Promise.all([readHomepage(), readFile(layoutSource, "utf8"), import("../src/data/desk.ts")]);

  assert.match(html, /data-desk-poster/, "The opening needs its pictures in the page itself.");
  for (const name of DESK_OBJECTS) {
    for (const theme of ["light", "dark"]) {
      await access(path.resolve(`public${pictureOf(name, theme)}`));
      assert.ok(html.includes(pictureOf(name, theme)), `${name} is missing on the ${theme} page.`);
    }
  }
  assert.match(layout, /rel="preload"/, "The pictures must not wait for the style sheet.");
  assert.doesNotMatch(await readFile(path.resolve("src/lib/openingScene.ts"), "utf8"), /scroll\b.*spot|homes/, "Objects on the page are not drawn by script.");
});

test("the navigation is a floating bar of glass that is there from the first moment", async () => {
  const [css, navbar] = await Promise.all([readFile(globalsCssSource, "utf8"), readFile(navbarSource, "utf8")]);

  assert.match(css, /\.liquid-bar \{[^}]*border-radius: 999px;[^}]*backdrop-filter: blur\(/, "Expected a rounded glass bar.");
  assert.doesNotMatch(navbar, /setScrolled|data-scrolled/, "The bar must not change its looks while the page scrolls.");
});

test("typography stays disciplined with 2 role-differentiated fonts (Bricolage Grotesque + Plus Jakarta Sans) and no 3rd monospace font", async () => {
  const [layout, css] = await Promise.all([
    readFile(layoutSource, "utf8"),
    readFile(globalsCssSource, "utf8"),
  ]);

  assert.match(layout, /Bricolage_Grotesque\b/, "Expected Bricolage Grotesque for headings/display.");
  assert.match(layout, /Plus_Jakarta_Sans\b/, "Expected Plus Jakarta Sans for body/descriptions.");
  assert.doesNotMatch(layout, /Mono\b/, "Do not load a 3rd monospace font.");
  assert.match(css, /font-variant-numeric:\s*tabular-nums/, "Expected tabular-nums on body.");
  assert.match(css, /data-locale-transition/, "Expected smooth GPU transition on EN/ID switch.");
});

test("Petal Arc, Liquid Glass, and motion keyframes stay GPU-composited and reduced-motion safe", async () => {
  const [css, html] = await Promise.all([
    readFile(globalsCssSource, "utf8"),
    readHomepage(),
  ]);

  assert.match(html, /data-petal-backdrop/, "Expected PetalArcBackdrop container.");
  assert.match(html, /data-hero-image/, "Expected hero portrait animation marker.");
  assert.match(css, /\.liquid-glass\b[\s\S]*backdrop-filter:\s*blur\(/, "Expected native Liquid Glass blur surface.");
  assert.match(css, /@keyframes\s+petal-drift-a/, "Expected Petal Arc drift animation.");
  assert.match(css, /@keyframes\s+hero-rise/, "Expected hero entrance keyframes.");
  assert.match(css, /@keyframes\s+portrait-settle/, "Expected portrait settle keyframes.");
  assert.doesNotMatch(css, /\btransition:\s*all\b/i, "Explicit transition properties required.");
  assert.match(
    css,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*animation:\s*none\s*!important/,
    "Reduced-motion visitors must receive static presentation.",
  );
});

test("homepage elements do not prerender with inline zero opacity", async () => {
  const html = await readHomepage();

  const zeroOpacityStyles = [...html.matchAll(/\sstyle="([^"]*)"/gi)].filter(
    ([, declarations]) =>
      declarations.split(";").some((declaration) => {
        const separator = declaration.indexOf(":");
        if (separator === -1) return false;
        const property = declaration.slice(0, separator).trim().toLowerCase();
        const value = declaration.slice(separator + 1).trim();
        return property === "opacity" && /^0(?:\.0+)?$/.test(value);
      }),
  );

  assert.equal(
    zeroOpacityStyles.length,
    0,
    `Expected zero prerendered elements with inline opacity: 0, found ${zeroOpacityStyles.length}.`,
  );
});

test("the hero stage embeds the real local portrait photo cleanly", async () => {
  const [html, portraitSrc, imgBytes] = await Promise.all([
    readHomepage(),
    readFile(profilePortraitSource, "utf8"),
    readFile(path.resolve("public/assets/portfolio/profile-photo-real.jpg")),
  ]);
  const portraits = getMarkedElements(html, "figure", "data-profile-portrait");

  assert.equal(portraits.length, 1, "Expected one marked profile portrait.");
  assert.match(
    portraits[0].content,
    /profile-photo-real\.jpg/,
    "Portrait must load /assets/portfolio/profile-photo-real.jpg.",
  );
  assert.equal(imgBytes.slice(0, 3).toString("hex"), "ffd8ff", "Portrait .jpg must be a real JPEG.");
  assert.match(portraitSrc, /\bobject-cover\b/, "Portrait must fill frame cleanly with object-cover.");
  assert.match(portraitSrc, /\bobject-center\b/, "Cropped portrait must center cleanly.");
  assert.doesNotMatch(portraits[0].content, /(?:src|srcset)="https?:/i, "The portrait must come from this site.");
});

test("both Light and Dark theme tokens meet WCAG AA text contrast including direct over Petal Arc", async () => {
  const css = await readFile(globalsCssSource, "utf8");
  const lightMatch = css.match(/:root\s*\{([\s\S]*?)\}/);
  const darkMatch = css.match(/html\[data-theme="dark"\]\s*\{([\s\S]*?)\}/);

  assert.ok(lightMatch && darkMatch, "Expected both :root Light and html[data-theme=dark] blocks.");

  const blendHex = (fgHex, bgHex, alpha) => {
    const channels = [0, 2, 4].map((offset) => {
      const f = parseInt(fgHex.slice(1 + offset, 3 + offset), 16);
      const b = parseInt(bgHex.slice(1 + offset, 3 + offset), 16);
      return Math.round(f * alpha + b * (1 - alpha))
        .toString(16)
        .padStart(2, "0");
    });
    return `#${channels.join("")}`;
  };

  for (const [label, block] of [
    ["Light", lightMatch[1]],
    ["Dark", darkMatch[1]],
  ]) {
    const bg = getHexFromBlock(block, "bg-canvas");
    const tealMatch = block.match(/--arc-teal:\s*rgba\(47,\s*216,\s*208,\s*([0-9.]+)\)/i);
    assert.ok(tealMatch, `Expected --arc-teal rgba value in ${label}.`);
    const directTealBg = blendHex("#2fd8d0", bg, Number(tealMatch[1]));

    for (const fgToken of ["fg-primary", "fg-muted", "accent-text"]) {
      const fg = getHexFromBlock(block, fgToken);
      const ratioCanvas = contrastRatio(fg, bg);
      const ratioTeal = contrastRatio(fg, directTealBg);
      assert.ok(
        ratioCanvas >= 4.5,
        `${label} contrast failure: --${fgToken} (${fg}) on --bg-canvas (${bg}) = ${ratioCanvas.toFixed(2)}:1`,
      );
      assert.ok(
        ratioTeal >= 4.5,
        `${label} contrast failure: --${fgToken} (${fg}) on --arc-teal (${directTealBg}) = ${ratioTeal.toFixed(2)}:1`,
      );
    }
  }
});

test("a reload starts at the top, and no section stays in the address", async () => {
  for (const html of [await readHomepage(), await readHomepage(projectsPageArtifact)]) {
    assert.match(html, /type!=="reload"\)return;history\.scrollRestoration="manual"/);
  }
  assert.match(await readFile(layoutSource, "utf8"), /<CleanAddress \/>/);
});

test("navigation preserves theme & language switchers, backdrop z-order, drawer scroll, and documentElement scroll lock", async () => {
  const source = await readFile(navbarSource, "utf8");
  const entries = (html) => {
    const [nav] = getMarkedElements(html, "nav", "aria-label");
    return [...nav.content.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)].map((match) => match[1]);
  };
  // The first one is the name of the site.
  assert.deepEqual(entries(await readHomepage()), ["#hero", "#projects", "#experience", "#about", "#contact"]);
  assert.deepEqual(
    entries(await readHomepage(projectsPageArtifact)),
    ["/#hero", "/#projects", "/#experience", "/#about", "#contact"],
    "From any other page the entries lead to the sections of the home page.",
  );
  assert.match(source, /surface-panel fixed!/, "Drawer must stay fixed: .surface-panel sets position: relative.");
  assert.match(source, /data-theme-switcher/, "Expected segmented Light | Dark switcher in header.");
  assert.match(source, /data-locale-switcher/, "Expected segmented EN | ID language switcher in header.");
  assert.match(source, /useSyncExternalStore/, "Theme switcher must sync without 1-frame flash.");
  assert.match(source, /overflow-y-auto/, "Mobile drawer must scroll on short landscape viewports.");
  assert.match(source, /z-30[\s\S]*z-40/, "Shell z-30 must remain below mobile backdrop z-40.");
  assert.match(source, /document\.documentElement/, "Scroll lock must target root element.");
});

test("core focus covers 4 verified stack areas and updated fullstack tracks", async () => {
  const html = await readHomepage();
  const stack = getMarkedList(html, "ul", "data-stack-region");

  assert.equal(countMarkedListItems(stack, "data-stack-group"), 4);
  for (const group of ["Frontend and web", "Backend and APIs", "Data and auth", "Cloud and delivery"]) {
    assert.match(stack, new RegExp(group), `Expected stack group "${group}".`);
  }
});

test("work experience lists all 5 roles in reverse chronological order with updated BlackNovaAI copy", async () => {
  const html = await readHomepage();
  const timeline = getMarkedList(html, "ol", "data-experience-timeline");
  const entries = getMarkedElements(timeline, "li", "data-experience-entry");

  assert.deepEqual(
    entries.map((e) => getAttribute(e.openingTag, "data-experience-entry")),
    ["kerjabaik", "blacknova", "flyhigh", "kamar-pelajar", "bangkit"],
  );

  for (const expectedText of [
    "Kerjabaik.ai · Contract",
    "December 2026 - Present",
    "BlackNovaAI Solutions · Contract",
    "October 2026 - Present",
    "Medini CRM",
    "with a small team",
    "doctor-to-counter flow the clinic asked for",
    "recognize them and spot double bookings",
    "staff chat assistant",
    "Kamar Pelajar · Internship",
    "January 2025 - March 2025",
    "FlyHigh Sinergi Indonesia · Internship",
    "Bangkit Academy",
  ]) {
    assert.match(timeline, new RegExp(expectedText), `Missing experience copy: ${expectedText}`);
  }
});

test("work experience and badges never speak in the first person", async () => {
  const [{ experiences }, { achievements }] = await Promise.all([import("../src/data/experience.ts"), import("../src/data/achievements.ts")]);
  const firstPerson = /(?<![\p{L}\p{N}])(?:I|my|we|our|us|saya|kami|kita)(?![\p{L}\p{N}])/iu;
  assert.ok(firstPerson.test("What we built") && !firstPerson.test("Built for users"), "The check itself must work.");

  for (const { id, i18n } of experiences) {
    for (const [locale, { role, company, period, description, bullets }] of Object.entries(i18n)) {
      for (const text of [role, company, period, description, ...bullets]) {
        assert.doesNotMatch(text, firstPerson, `${id} (${locale}): "${text}"`);
      }
    }
  }
  for (const { id, i18n } of achievements) {
    for (const text of Object.values(i18n).flatMap(Object.values)) assert.doesNotMatch(text, firstPerson, `${id}: "${text}"`);
  }
});

test("badges and certifications have a section of their own, right after work experience", async () => {
  const [html, translations, { achievements }] = await Promise.all([
    readHomepage(),
    readFile(path.resolve("src/data/translations.ts"), "utf8"),
    import("../src/data/achievements.ts"),
  ]);
  const ids = ["google-cloud-badges", "bangkit-cloud", "idcamp-backend", "idcamp-data"];
  const sections = getMarkedElements(html, "section", "aria-labelledby");
  const section = (id) => sections.find(({ openingTag }) => getAttribute(openingTag, "id") === id).content;
  assert.deepEqual(
    sections.map(({ openingTag }) => getAttribute(openingTag, "id")),
    ["hero", "projects", "experience", "badges", "about"],
  );

  const badges = section("badges");
  assert.match(badges, />Badges and certifications<\/h2>/);
  assert.match(translations, /heading: "Badge dan sertifikasi"/);
  const entries = getMarkedElements(badges, "li", "data-credential");
  assert.deepEqual(entries.map(({ openingTag }) => getAttribute(openingTag, "data-credential")), ids);
  assert.deepEqual(achievements.map(({ id }) => id), ids);
  achievements.forEach(({ i18n }, index) => {
    for (const text of Object.values(i18n.en)) assert.ok(entries[index].content.includes(text), `The page must show: ${text}`);
  });
  assert.deepEqual(
    achievements.map(({ i18n }) => [i18n.id.title, i18n.id.period, i18n.id.description]),
    [
      ["Google Cloud Skills Boost Badges", "September 2024 - Februari 2025", "Menyelesaikan jalur pembelajaran praktik dan skill badge Google Cloud."],
      ["Bangkit Academy 2024, Cloud Computing", "September 2024 - Januari 2025", "Lulus dari jalur Cloud Computing, termasuk proyek akhir tim."],
      ["Penerima Beasiswa IDCamp Back-End Developer Menengah & Mahir", "Januari 2025 - Juni 2025", "Terpilih mengikuti kelas beasiswa Back-End Developer tingkat Menengah dan Mahir."],
      ["Penerima Beasiswa IDCamp Data Scientist Menengah & Mahir", "Januari 2026 - Juni 2026", "Terpilih mengikuti kelas beasiswa Data Scientist tingkat Menengah dan Mahir."],
    ],
  );
  for (const { id, i18n } of achievements.filter(({ id }) => id.startsWith("idcamp"))) {
    assert.doesNotMatch(JSON.stringify(i18n), /certif|sertif/i, `${id} was a scholarship class, not a certification.`);
  }

  // One way out: the public profile. The Bangkit certificate is not linked.
  const links = [...badges.matchAll(/<a\b[^>]*href="([^"]*)"/g)].map((match) => match[1]);
  assert.deepEqual(links, ["https://www.cloudskillsboost.google/public_profiles/2686f6bd-874d-4263-8664-e3ef03729b83"]);

  // Work experience keeps the Bangkit role and nothing of this list, and does not end with a stray line.
  const work = section("experience");
  assert.doesNotMatch(work, /data-credential|IDCamp|Skills Boost/);
  assert.match(work, /data-experience-entry="bangkit" class="[^"]*\blast:border-b-0\b/);
});

test("the gallery has five projects, each with real captures, and a button to all of them", async () => {
  const [html, showcaseSrc] = await Promise.all([readHomepage(), readFile(projectCardSource, "utf8")]);
  const cards = getMarkedElements(html, "article", "data-project-card");

  assert.match(html, /data-luxury-laptop-3d/, "Expected 3D live-coding luxury laptop in Hero.");
  assert.deepEqual(
    cards.map((card) => getAttribute(card.openingTag, "data-project-card")),
    ["medic", "orchestrator", "bitewise", "floou", "mirage"],
  );
  for (const card of cards) {
    assert.equal(getMarkedElements(card.content, "div", "data-project-media-stage").length, 1, "Expected captures for every project.");
    assert.match(card.content, /href="https:\/\/github\.com\/rafienajwan\//, "Expected a code link per project.");
    assert.doesNotMatch(card.openingTag, /aria-hidden/, "Every project must be readable, not hidden.");
  }
  assert.doesNotMatch(showcaseSrc, /setInterval|requestAnimationFrame|autoplay/i, "Projects must not rotate by themselves.");

  const [button] = getMarkedElements(html, "a", "data-view-all");
  assert.equal(getAttribute(button.openingTag, "href"), "/projects");
  assert.equal(textOf(button.content), "View all projects");
  assert.match(getAttribute(button.openingTag, "class"), /\bmin-h-12\b/);
  assert.ok(html.indexOf("data-view-all") > html.indexOf("data-gallery-controls"), "The button stands below the controls.");
});

test("the projects page shows every project in both languages, with its code", async () => {
  const [html, { projects }] = await Promise.all([readHomepage(projectsPageArtifact), import("../src/data/projects.ts")]);
  const approved = {
    mirage: [
      "https://github.com/rafienajwan/mirage",
      "A gateway that scores incoming API requests and sends suspicious ones to a decoy, with a live security dashboard. Built the whole gateway and most of the dashboard, with one teammate.",
      "Gateway yang menilai permintaan API dan mengalihkan yang mencurigakan ke sistem umpan, dengan dashboard keamanan langsung. Membangun seluruh gateway dan sebagian besar dashboard, bersama satu rekan.",
    ],
    medic: [
      "https://github.com/rafienajwan/medic-ecommerce",
      "A marketplace for medical equipment where customers, vendors, and admins each have their own pages. Covers the catalog, checkout with stock checks, PDF invoices, and sales reports.",
      "Marketplace alat kesehatan dengan halaman sendiri untuk pembeli, vendor, dan admin. Mencakup katalog, checkout dengan pengecekan stok, invoice PDF, dan laporan penjualan.",
    ],
    orchestrator: [
      "https://github.com/rafienajwan/orchestrator-thesis",
      "Schedules containers across workers and watches their health. Restarts a service that fails, or moves it to another worker.",
      "Menjadwalkan container ke beberapa worker dan memantau kesehatannya. Layanan yang gagal dijalankan ulang atau dipindahkan ke worker lain.",
    ],
    floou: [
      "https://github.com/rafienajwan/floou",
      "The API behind an online plant store: products, orders, reviews, and admin tools. The store and its admin pages use the same API.",
      "API untuk toko tanaman daring: produk, pesanan, ulasan, dan alat admin. Toko dan halaman adminnya memakai API yang sama.",
    ],
    bitewise: [
      "https://github.com/rafienajwan/BiteWise-C242-PS475/tree/cloud-computing",
      "A team app for logging meals and following nutrition targets. Built its backend: profiles, meals, and daily nutrient totals.",
      "Aplikasi tim untuk mencatat makanan dan mengikuti target nutrisi. Membangun backend-nya: profil, makanan, dan total nutrisi harian.",
    ],
    wedding: [
      "https://github.com/jettt017/WeddingInvitations",
      "A digital invitation for a real wedding, with the couple's story, event details, a gallery, and guest wishes. Built the main story screens and the read-only archive that keeps it open after the event, with one teammate.",
      "Undangan digital untuk pernikahan sungguhan, dengan cerita pasangan, detail acara, galeri, dan ucapan tamu. Membangun layar cerita utama dan arsip baca-saja yang membuatnya tetap bisa dibuka setelah acara, bersama satu rekan.",
    ],
  };
  assert.deepEqual(projects.map(({ id }) => id), Object.keys(approved), "The strongest comes first.");

  const entries = getMarkedElements(html, "li", "data-project-entry");
  assert.deepEqual(entries.map(({ openingTag }) => getAttribute(openingTag, "data-project-entry")), Object.keys(approved));
  assert.deepEqual(entries.map(({ openingTag }) => getAttribute(openingTag, "data-size")), ["lead", "large", "small", "small", "large", "lead"]);

  for (const [index, project] of projects.entries()) {
    const { name, type, period, about, team, tech, repo, media, caption } = project;
    assert.deepEqual([repo, about.en, about.id], approved[project.id]);
    const { content } = entries[index];
    const shown = textOf(content);
    for (const part of [name, type.en, period.en, about.en, team?.en ?? "", tech.join(", "), caption?.en ?? ""]) {
      assert.ok(shown.includes(part), `${name} must show: ${part}`);
    }
    for (const part of [type, period, about, team, caption]) {
      if (part) assert.ok(part.en && part.id, `${name} needs every text in both languages.`);
    }
    assert.deepEqual([...content.matchAll(/<a\b[^>]*href="([^"]*)"/g)].map((match) => match[1]), [repo]);
    assert.ok(content.includes(`alt="${media[0].alt.en}"`), `${name} needs its picture.`);
    for (const { src } of media) {
      const picture = await readFile(path.join("public", src));
      assert.ok(picture.length > 20_000, `${src} is still a placeholder.`);
    }
  }
  assert.match(projects[0].caption.en + projects[0].caption.id, /local test traffic.*trafik uji lokal/, "The MIRAGE pictures do not show real traffic, and say so.");
  for (const { alt } of projects[0].media) assert.doesNotMatch(alt.en + alt.id, /\d/, "No numbers from the pictures.");
  for (const id of ["mirage", "bitewise", "wedding"]) {
    assert.ok(projects.find((project) => project.id === id).team, `${id} was made with others, and the page says so.`);
  }

  const [back] = getMarkedElements(html, "a", "data-back-home");
  assert.equal(getAttribute(back.openingTag, "href"), "/#hero");
  assert.equal(textOf(back.content), "Back to the home page");
  for (const part of ["data-navigation-shell", "data-locale-switcher", "data-theme-switcher", 'id="contact"']) {
    assert.ok(html.includes(part), `The page needs the same frame as the home page: ${part}`);
  }
  assert.match(html, /<title>All projects \| Anjas<\/title>/);
  for (const tag of ['name="description"', 'property="og:title"', 'property="og:description"', 'property="og:image"', 'name="twitter:title"']) {
    assert.match(html, new RegExp(`<meta ${tag} content="[^"]+"`), `Expected ${tag} for shared links.`);
  }
});

test("the site links only to the repositories that are meant to be seen", async () => {
  const { projects } = await import("../src/data/projects.ts");
  // A list of what is allowed, so a private repository never has to be named here.
  const allowed = new Set(["https://github.com/rafienajwan", ...projects.map(({ repo }) => repo)]);
  const pages = await Promise.all([readHomepage(), readHomepage(projectsPageArtifact)]);
  const scripts = (await readdir(".next/static", { recursive: true })).filter((file) => file.endsWith(".js"));
  const texts = await Promise.all(scripts.map((file) => readFile(path.join(".next/static", file), "utf8")));

  const links = pages.flatMap((page) => [...page.matchAll(/href="(https?:\/\/(?:www\.)?github\.com[^"]*)"/g)].map((match) => match[1]));
  // The scripts also hold links of the framework, so there only addresses of the owner count.
  const written = [...pages, ...texts].flatMap((text) => text.match(/https?:\/\/github\.com\/rafienajwan[\w./-]*/g) ?? []);
  assert.ok(links.length >= 12 && written.length > 0, "The check itself must find links.");
  assert.deepEqual([...new Set([...links, ...written])].filter((link) => !allowed.has(link)), []);
});


/** Turns written into a transform: the whole laptop first, then the lid on its hinge. */
const tilts = (transform) => [...transform.matchAll(/rotateX\((-?[\d.]+)deg\)/g)].map((match) => Number(match[1]));

/** Where a point of a layer, given from its middle, lands on the screen. */
function onScreen(transform, point) {
  const turn = (degrees, a, b) => {
    const [sin, cos] = [Math.sin((degrees * Math.PI) / 180), Math.cos((degrees * Math.PI) / 180)];
    return [a * cos - b * sin, a * sin + b * cos];
  };
  const steps = {
    translate3d: ([x, y, z], [dx, dy, dz]) => [x + dx, y + dy, z + dz],
    translateY: ([x, y, z], [d]) => [x, y + d, z],
    translateZ: ([x, y, z], [d]) => [x, y, z + d],
    scale: ([x, y, z], [by]) => [x * by, y * by, z],
    scaleX: ([x, y, z], [by]) => [x * by, y, z],
    rotateX: ([x, y, z], [by]) => [x, ...turn(by, y, z)],
    rotateY: ([x, y, z], [by]) => turn(by, z, x).reverse().toSpliced(1, 0, y),
    rotateZ: ([x, y, z], [by]) => [...turn(by, x, y), z],
  };
  const [x, y, z] = [...transform.matchAll(/(\w+)\(([^)]*)\)/g)]
    .reverse()
    .reduce((at, [, name, by]) => steps[name](at, by.split(",").map(Number.parseFloat)), [...point, 0]);
  return [x, y].map((value) => (value * 1350) / (1350 - z));
}

test("a shut laptop looks shut, and an open one looks as it always did", async () => {
  const { dropTo, laptopPose, lidAngle, shutSpan } = await import("../src/lib/laptopPose.ts");
  for (const [size, floor] of [[{ lid: 210, base: 16 }, 266], [{ lid: 338, base: 22 }, 550]]) {
    size.drop = dropTo(floor, size);
    const open = laptopPose(0, size);
    assert.match(open.base, /^translate3d\(0px, -?0\.0px, 0px\) scale\(1\.0000\) rotateX\(8\.00deg\) rotateY\(-14\.00deg\) rotateZ\(-?0\.00deg\)/);
    assert.equal(tilts(open.screen)[1] + 0, 0, "The lid stands upright.");
    assert.equal(open.shade, 0, "The screen is bright.");
    assert.ok(!open.above && !open.away, "Neither keyboard nor cover shows.");

    const shut = laptopPose(1, size);
    const [view, lid] = tilts(shut.screen);
    assert.ok(lidAngle(1) > 89, "The lid lies on the base.");
    assert.ok(view + lid < -110, "The screen faces away from the visitor, who sees the cover of the lid.");
    assert.ok(view < -25, "The visitor looks down on the shut laptop.");
    assert.ok(shut.above && shut.away, "The cover shows, the screen does not.");
    const { top, bottom } = shutSpan(size);
    assert.ok(top > 0 && Math.abs(bottom - floor) < 1, "It comes to lie on the end of its section.");

    // It turns slowly enough to be looked at, so no part may show its wrong side or come off another one.
    const [hinge, middle] = [(size.lid - size.base) / 2, (size.lid + size.base) / 2];
    const faces = (transform) => {
      const [a, b, c, d] = [[-100, -middle], [100, -middle], [100, hinge], [-100, hinge]].map((corner) => onScreen(transform, corner));
      return ((c[0] - a[0]) * (d[1] - b[1]) - (c[1] - a[1]) * (d[0] - b[0])) / 2 / (200 * size.lid);
    };
    for (let step = 0; step <= 100; step++) {
      const pose = laptopPose(step / 100, size);
      if (Math.abs(faces(pose.deck)) > 0.01) assert.equal(pose.above, faces(pose.deck) > 0, `The keyboard shows only from above, at ${step}%.`);
      if (Math.abs(faces(pose.screen)) > 0.01) assert.equal(pose.away, faces(pose.screen) < 0, `Each side of the lid shows only when it faces the visitor, at ${step}%.`);
      const edge = onScreen(pose.base, [0, hinge])[1];
      if (pose.above) assert.ok(Math.abs(edge - onScreen(pose.deck, [0, -middle])[1]) < 2, `Base and keyboard belong together, at ${step}%.`);
      else assert.ok(edge - onScreen(pose.screen, [0, hinge])[1] < 2, `No gap opens between lid and base, at ${step}%.`);
    }
  }
  let last = -1;
  for (let step = 0; step <= 50; step++) {
    assert.ok(lidAngle(step / 50) >= last, "The lid only ever closes on the way.");
    last = lidAngle(step / 50);
  }
});

test("the laptop shuts calmly and in view, and opens at a point of its own", async () => {
  const { LAPTOP_TURN, turnPoints, turnTime, watchTurn } = await import("../src/lib/laptopTurn.ts");
  const { dropTo, lidAngle, shutSpan } = await import("../src/lib/laptopPose.ts");
  const HEADER = 72;
  /** Share of something `height` tall at `top` on the page that is in the window. */
  const seen = (top, height, scroll, window) =>
    Math.max(0, Math.min(top + height, scroll + window) - Math.max(top, scroll + HEADER)) / height;

  const { shutMs, openMs } = LAPTOP_TURN;
  assert.ok(shutMs.calm >= 1500 && shutMs.quick >= 1000, "The visitor can follow the lid all the way down.");
  assert.ok(openMs.calm < shutMs.calm && openMs.calm * 2 > shutMs.calm, "Opening is a little brisker, not a different animal.");
  // The lid moves for most of that time, from a soft start to a soft landing.
  const steps = Array.from({ length: 100 }, (_, step) => lidAngle((step + 1) / 100) - lidAngle(step / 100));
  assert.ok(steps.filter((step) => step > 0.05).length > 80, "The lid itself uses the time.");
  assert.ok(Math.max(...steps) < 2 && steps[3] < 0.5 && steps[87] < 0.5, "No jerk at either end.");

  // `end` is where the section with the laptop ends.
  for (const [name, { top, lid, base, end, window, pace }] of [
    ["phone", { top: 690, lid: 210, base: 16, end: 980, window: 719 }],
    ["small phone", { top: 690, lid: 197, base: 16, end: 967, window: 560 }],
    ["tall tablet", { top: 640, lid: 338, base: 22, end: 1096, window: 1024 }],
    ["small laptop", { top: 266, lid: 293, base: 22, end: 830, window: 768, pace: 0.4 }],
    ["wide screen", { top: 230, lid: 338, base: 22, end: 804, window: 949, pace: 0.4 }],
  ]) {
    const span = shutSpan({ lid, base, drop: dropTo(end - top - 24, { lid, base }) });
    const points = turnPoints({ top, shutTop: span.top });
    const { shut, open } = points;
    const shutSeen = (scroll) => seen(top + span.top, span.bottom - span.top, scroll, window);

    assert.ok(shut >= 120, `${name}: it stands open at the top of the page, and for a while after.`);
    assert.ok(seen(top, lid + base, shut, window) > 0.95, `${name}: all of it is in view when it starts to shut.`);
    assert.ok(top + (lid + base) / 2 - shut < HEADER + (window - HEADER) * 0.7, `${name}: it does not start while the laptop is still coming up.`);
    assert.ok(open - shut >= 40, `${name}: closing and opening need two separate points.`);
    assert.ok(seen(top, lid + base, open, window) > 0.92, `${name}: it opens only once it is in view.`);

    assert.ok(shutSeen(shut + turnTime(true, points, 0.2) * 0.2) > 0.95, `${name}: a slow visitor sees it lie shut in full.`);
    // At a usual pace: a wheel turned steadily, or a swipe that runs out like a finger's does.
    const after = pace ? (ms) => shut + pace * ms : (ms) => shut + 420 * (1 - Math.exp(-ms / 420));
    const time = turnTime(true, points, pace ?? 1);
    assert.ok(shutSeen(after(time * 0.88)) > 0.65, `${name}: the lid is down before the laptop leaves.`);
    assert.ok(shutSeen(after(time)) > 0.4, `${name}: it comes to rest before it leaves.`);

    const follow = (path) => {
      const isShut = watchTurn(points, path[0]);
      return path.map((scroll) => isShut(scroll));
    };
    assert.deepEqual(follow([0, shut - 5, shut + 5, open + 200]), [false, false, true, true], `${name}: down`);
    assert.deepEqual(follow([0, open + 900, open + 60, open - 5, 0]), [false, true, true, false, false], `${name}: a flick past it, then back`);
    assert.deepEqual(follow([0, shut + 45, 0]), [false, true, false], `${name}: always open at the top`);
    for (const point of [shut, open]) {
      const start = point === shut ? [0] : [0, open + 300];
      const tremble = Array.from({ length: 20 }, (_, step) => point + (step % 2 ? 12 : -12));
      const states = follow([...start, ...tremble]).slice(start.length + 1);
      assert.equal(new Set(states).size, 1, `${name}: a trembling finger must not make it flap at ${point}.`);
    }
    assert.equal(turnTime(true, points, 9), shutMs.quick, `${name}: a rush never makes it quicker than the eye.`);
    assert.equal(turnTime(true, points, 0), shutMs.calm, `${name}: calm when the page stands still.`);
  }

  // The scroll only gives the sign. The turn is one finished animation on every device.
  const source = await readFile(path.resolve("src/components/LuxuryLaptop3D.tsx"), "utf8");
  assert.match(source, /node\.animate\(poses\.map\(look\), \{ duration \}\)/);
  assert.doesNotMatch(source, /follow\(|scroll \/ /, "The lid must not hang on the scroll position.");
});

/** The rules of globals.css without comments, and the ones inside one media query. */
async function readStyles() {
  return (await readFile(globalsCssSource, "utf8")).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ");
}

test("the project deck stays inside the column of the header", async () => {
  const [html, css, showcase, navbar] = await Promise.all([
    readHomepage(),
    readStyles(),
    readFile(projectCardSource, "utf8"),
    readFile(navbarSource, "utf8"),
  ]);
  const { placeOf, slipsBehind } = await import("../src/lib/deck.ts");

  // The same column, with the same gutters.
  // The bar of the header floats inside it.
  assert.match(navbar, /max-w-\[880px\]/);
  assert.match(showcase, /data-gallery=""\s*className="mx-auto w-full max-w-\[1180px\] px-5 sm:px-8 xl:px-0"/, "The gallery needs the column of the header.");

  // Worked out for real widths: the front card and what peeks out beside it never leave the column.
  assert.match(css, /container-type: inline-size/, "Card sizes follow the column, not the window.");
  assert.match(css, /--peek: clamp\(4px, calc\(\(100cqw - 400px\) \* 0\.3\), 60px\); --card: min\(572px, calc\(100cqw - 2 \* var\(--peek\)\)\); --behind: 0\.9; --aside: calc\(var\(--card\) \* \(1 - var\(--behind\)\) \/ 2 \+ var\(--peek\)\);/);
  assert.match(css, /--card: min\(920px, calc\(100cqw - 80px\)\); --peek: calc\(\(100cqw - var\(--card\)\) \/ 2\);/);
  for (const [window, inner] of [[360, 320], [390, 350], [414, 374], [768, 704], [1024, 960], [1440, 1180], [1920, 1180]]) {
    const wide = window >= 1024;
    const small = Math.min(60, Math.max(4, (inner - 400) * 0.3));
    const card = wide ? Math.min(920, inner - 80) : Math.min(572, inner - 2 * small);
    const peek = wide ? (inner - card) / 2 : small;
    const outerEdge = (card * (1 - 0.9)) / 2 + peek + (card * 0.9) / 2;
    assert.ok(outerEdge <= inner / 2 + 0.01, `${window}px: a neighbour reaches ${outerEdge}px, the column ends at ${inner / 2}px.`);
    assert.ok(peek >= 4, `${window}px: a neighbour must still peek out.`);
  }

  const places = (front) => [0, 1, 2, 3, 4].map((index) => placeOf(index, front, 5));
  assert.deepEqual(places(0), ["front", "next", "far", "far", "previous"]);
  assert.deepEqual(places(4), ["next", "far", "far", "previous", "front"], "After the last card comes the first, without a rewind.");
  assert.deepEqual(
    getMarkedElements(html, "li", "data-gallery-item").map(({ openingTag }) => getAttribute(openingTag, "data-place")),
    places(0),
    "The cards must lie in place before scripts start.",
  );
  assert.ok(slipsBehind("front", "previous") && slipsBehind("previous", "next"), "A card changes layers only while it is invisible.");
  assert.ok(!slipsBehind("next", "front") && !slipsBehind("far", "next"));
});

test("the page scrolls straight past the project gallery", async () => {
  const [css, gallery, showcase] = await Promise.all([
    readStyles(),
    readFile(gallerySource, "utf8"),
    readFile(projectCardSource, "utf8"),
  ]);
  for (const [rule, , body] of css.matchAll(/([^{}]*\[data-gallery[^{}]*)\{([^{}]*)\}/g)) {
    assert.doesNotMatch(body, /position: (?:sticky|fixed)/, `Nothing may be pinned: ${rule.slice(0, 80)}`);
    assert.doesNotMatch(body, /(?:^|[ ;])(?:min-)?height: [^;]*v(?:h|min|max|b)/, `The gallery is as tall as its cards: ${rule.slice(0, 80)}`);
    assert.doesNotMatch(body, /scroll-snap|overscroll-behavior|overflow(?:-y)?: (?:auto|scroll|hidden)/, `The page keeps its scroll: ${rule.slice(0, 80)}`);
  }
  assert.doesNotMatch(css, /position: sticky|scroll-snap-type/, "Nothing on the page may hold the scroll.");
  assert.match(css, /touch-action: pan-y pinch-zoom/, "Up-and-down panning on a card must stay with the browser.");
  for (const source of [gallery, showcase]) {
    assert.doesNotMatch(source, /scrollY|scrollTo|scrollBy|scrollIntoView|scrollTop|scrollLeft|addPart|"scroll"/, "The gallery neither follows nor moves the page.");
    assert.doesNotMatch(source, /"(?:wheel|touchmove|touchstart)"|onWheel|onTouch|\.focus\(/, "It must not take the wheel, touches or the focus.");
  }
  assert.doesNotMatch(gallery, /preventDefault/);
});

test("the countdown of the project gallery is its timer, and stands still while anything holds it", async () => {
  const { createCountdown } = await import("../src/lib/countdown.ts");
  const [html, css, gallery, translations] = await Promise.all([
    readHomepage(),
    readStyles(),
    readFile(gallerySource, "utf8"),
    readFile(path.resolve("src/data/translations.ts"), "utf8"),
  ]);

  // Stands in for the browser's animation of the filling bar.
  const bars = [];
  let moved = 0;
  const countdown = createCountdown(
    () => {
      const bar = { running: true, gone: false, onfinish: null, play: () => (bar.running = true), pause: () => (bar.running = false), cancel: () => (bar.gone = true) };
      bars.push(bar);
      return bar;
    },
    () => {
      moved += 1;
      countdown.restart();
    },
  );
  const now = () => bars.at(-1);
  countdown.restart();
  assert.ok(now().running, "It counts as soon as nothing holds it.");
  for (const reason of ["button", "pointer", "focus", "touch", "away", "hidden"]) {
    const bar = now();
    countdown.hold(reason, true);
    assert.ok(!bar.running, `It must stand still while held: ${reason}.`);
    countdown.hold("another", true);
    countdown.hold("another", false);
    assert.ok(!bar.running, "It goes on only when the last reason is gone.");
    countdown.hold(reason, false);
    assert.ok(now() === bar && bar.running && !bar.gone, "It goes on from the same place.");
    assert.match(gallery, new RegExp(`countdown\\.hold\\("${reason}"`), `The gallery must hold it: ${reason}.`);
  }
  now().onfinish();
  assert.equal(moved, 1, "The card moves when the bar is full.");
  assert.ok(bars.at(-2).gone && now().running, "The next card starts with an empty bar.");
  countdown.hold("button", true);
  countdown.restart();
  assert.ok(!now().running, "A move by hand empties the bar, but a stopped gallery stays stopped.");

  assert.match(gallery, /const REST_MS = 5000;/, "Expected the next project after about five seconds.");
  assert.match(gallery, /fills\[front\]\.animate\(\[\{ transform: "scaleX\(0\)" \}, \{ transform: "scaleX\(1\)" \}\], \{ duration: REST_MS/, "The bar fills over exactly the waiting time, by transform only.");
  assert.doesNotMatch(gallery, /setInterval/, "There must be no second clock.");
  assert.match(css, /\[data-gallery-fill\] \{ transform: scaleX\(0\); \}/);
  assert.equal([...html.matchAll(/data-gallery-fill/g)].length, 5, "Every dot has its bar.");

  assert.match(html, /<button\b[^>]*data-gallery-pause/, "Content that moves by itself needs a pause button.");
  for (const word of ["pause", "resume"]) {
    assert.equal([...translations.matchAll(new RegExp(`^      ${word}: "`, "gm"))].length, 2, `Expected "${word}" in both languages.`);
  }
  assert.match(html, /dataset\.js=/, "Expected the head script that marks JavaScript as available.");
  for (const block of css.split("@media").filter((part) => part.includes("html[data-js] [data-gallery-row]"))) {
    assert.match(block, /^ \(prefers-reduced-motion: no-preference\)/, "Reduced motion must get the plain list, without a countdown.");
  }
});

test("the hero laptop goes through one scene per project, then starts again", async () => {
  const [html, css, source, { laptopScenes }] = await Promise.all([
    readHomepage(),
    readStyles(),
    readFile(path.resolve("src/components/LaptopScenes.tsx"), "utf8"),
    import("../src/data/laptopScenes.ts"),
  ]);
  assert.deepEqual(
    laptopScenes.map(({ project, file }) => [project, file]),
    [
      ["Medini CRM", "visit-billing.service.ts"],
      ["Kamar Pelajar, eventz", "events.go"],
      ["BiteWise", "mealHandler.js"],
      ["Medic E-Commerce", "OrderController.php"],
      ["Floou API", "ReviewController.php"],
      ["Mini Orchestrator", "self_healing.py"],
      ["MIRAGE", "proxy.py"],
    ],
  );
  // Twice: on the 3D laptop, and on the flat one that stands in for it without WebGL or with reduced motion.
  const screens = getMarkedElements(html, "div", "data-scene-list").map(({ content }) => getMarkedElements(content, "div", "data-laptop-scene"));
  assert.equal(screens.length, 2);
  for (const scenes of screens) {
    assert.deepEqual(scenes.map(({ openingTag }) => getAttribute(openingTag, "data-laptop-scene")), laptopScenes.map(({ id }) => id));
    assert.deepEqual(scenes.map(({ openingTag }) => getAttribute(openingTag, "data-active")), ["true", "false", "false", "false", "false", "false", "false"]);
    laptopScenes.forEach((scene, index) => {
      const shown = textOf(scenes[index].content);
      for (const part of [scene.project, scene.file, ...scene.code, scene.status.en]) {
        assert.ok(shown.includes(part), `${scene.project} must show: ${part}`);
      }
      assert.ok(scene.code.length <= 7 && scene.code.every((line) => line.length <= 41), `${scene.project} must fit on the lid at 360px.`);
      assert.ok(scene.status.id && scene.status.id !== scene.status.en, `${scene.project} needs its status in both languages.`);
    });
  }

  // The end of a scene starts the next one, and after the last comes the first.
  assert.match(source, /event\.animationName === "scene-life"\) setActive\(\(active \+ 1\) % laptopScenes\.length\)/);
  assert.doesNotMatch(source, /setTimeout|setInterval|requestAnimationFrame/, "The scene's animation is its only clock.");
  assert.match(css, /html\[data-js\] \[data-laptop-scene\]\[data-active="true"\] \{ animation: scene-life [\d.]+s linear both; \}/);
  // All scenes lie in one cell and only one shows, so nothing changes size between them.
  assert.match(css, /\[data-laptop-scene\] \{ grid-area: 1 \/ 1;[^}]*visibility: hidden; \}/);
  assert.match(css, /html\[data-js\] \[data-off-screen\] :is\(\[data-laptop-scene\], \[data-code-cover\], \[data-code-cursor\], \[data-scene-status\]\)[^{]*\{ animation-play-state: paused; \}/, "Out of sight the loop waits.");
  assert.match(html, /<div[^>]*data-luxury-laptop-3d[^>]*aria-hidden="true"/, "Screen readers must not hear the typing.");
  // With reduced motion nothing runs: the first scene stands there in full.
  const moving = css.slice(css.indexOf("@media (prefers-reduced-motion: no-preference)"));
  assert.ok(css.indexOf("animation: scene-life") > css.indexOf("@media (prefers-reduced-motion: no-preference)") && moving.includes("animation: scene-life"));
});

test("the built site only says what is true of the projects, in both languages", async () => {
  // The page arrives in English. Indonesian, and all text shown later, is in the scripts.
  const scripts = (await readdir(".next/static", { recursive: true })).filter((file) => file.endsWith(".js"));
  assert.ok(scripts.length > 0, "Wording regression: expected the scripts of a fresh build.");
  const texts = await Promise.all(scripts.map((file) => readFile(path.join(".next/static", file), "utf8")));
  const site = [await readHomepage(), await readHomepage(projectsPageArtifact), ...texts].join("\n");

  for (const claim of ["10,000", "10.000", "Firebase", "redis.acquire", "medini-booking", "went live", "launched Medini"]) {
    assert.ok(!site.includes(claim), `Wording regression: "${claim}" is back on the site.`);
  }
  for (const sentence of [
    "I build Medini CRM with a small team: appointments, patient records, and billing for a clinic with several branches.",
    "Saya membangun Medini CRM bersama tim kecil: janji temu, data pasien, dan tagihan untuk klinik dengan beberapa cabang.",
    "The BiteWise backend is built for Google Cloud Platform",
    "Backend BiteWise dibangun untuk Google Cloud Platform",
    "All three roles work on the same orders, from checkout to delivery.",
    "Ketiga peran mengerjakan pesanan yang sama, dari checkout sampai diterima.",
    "September 2024 - February 2025",
    "September 2024 - Februari 2025",
    "beserta tanggal dan jadwal berulangnya",
    "Firestore",
  ]) {
    assert.ok(site.includes(sentence), `Wording regression: "${sentence}" is missing.`);
  }
});

test("a light circles the photo frame while the photo stands still", async () => {
  const [html, css] = await Promise.all([readHomepage(), readFile(globalsCssSource, "utf8")]);
  const [portrait] = getMarkedElements(html, "figure", "data-profile-portrait");
  const [light] = getMarkedElements(portrait.content, "span", "data-portrait-light");

  assert.ok(light, "Expected the light inside the photo frame.");
  assert.equal(light.content, "", "The photo must not sit inside the part that turns.");
  assert.match(css, /\[data-portrait-light\] \{\s*animation: portrait-orbit [\d.]+s linear infinite;/, "The light turns slowly and all the time.");
  assert.match(css, /@keyframes portrait-orbit \{\s*to \{\s*transform: rotate\(360deg\);\s*\}\s*\}/, "Only one layer turns, nothing is repainted.");
  assert.match(css, /\[data-off-screen\] \[data-portrait-light\] \{\s*animation-play-state: paused;/, "It must stop out of sight.");
  const reduced = css.slice(css.lastIndexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(reduced, /\[data-portrait-light\] \{\s*animation: none !important;/, "It must stand still with reduced motion.");
});

test("the tool row glides by itself, and stands still with reduced motion", async () => {
  const [html, css, source, about, translations, { workAreas }] = await Promise.all([
    readHomepage(),
    readFile(globalsCssSource, "utf8"),
    readFile(path.resolve("src/components/ToolRibbon.tsx"), "utf8"),
    readFile(aboutSource, "utf8"),
    readFile(path.resolve("src/data/translations.ts"), "utf8"),
    import("../src/data/workAreas.ts"),
  ]);
  const names = workAreas.flatMap((area) => area.tags);
  const [row] = getMarkedElements(html, "div", "data-tool-ribbon");
  const groups = getMarkedElements(row.content, "div", "data-ribbon-group");
  const read = (list) => list.flatMap(({ content }) => [...content.matchAll(/<span[^>]*>([^<]+)</g)].map((match) => match[1]));

  // No seam: the second list is the first one again, and the animation ends exactly where it began.
  const half = groups.length / 2;
  assert.deepEqual(read(groups.slice(0, half)), names, "Every tool must be in the row.");
  assert.deepEqual(read(groups.slice(half)), names, "The second list must repeat the first one.");
  assert.ok(groups.slice(half).every(({ openingTag }) => /data-ribbon-copy/.test(openingTag)));
  assert.match(css, /@keyframes ribbon-glide \{\s*to \{\s*transform: translate3d\(-50%, 0, 0\);\s*\}\s*\}/, "It moves by transform only.");

  const moving = css.slice(css.indexOf("@keyframes ribbon-glide"));
  assert.match(
    moving,
    /@media \(prefers-reduced-motion: no-preference\) \{[\s\S]*?animation: ribbon-glide [\d.]+s linear infinite;/,
    "It may only move for visitors who do not mind.",
  );
  const still = css.slice(css.indexOf("[data-ribbon-window] {"), css.indexOf("@keyframes ribbon-glide"));
  assert.match(still, /flex-wrap: wrap;/, "With reduced motion all names stand there, wrapped.");
  assert.match(still, /\[data-ribbon-copy\],\s*\[data-ribbon-switch\] \{\s*display: none;/, "Standing still it needs no copies and no switch.");
  for (const state of ["waiting", "off-screen", "held", "stopped"]) {
    assert.match(moving, new RegExp(`\\[data-${state}\\][^{]*\\[data-ribbon-track\\] \\{\\s*animation-play-state: paused`), `It must rest while ${state}.`);
  }
  assert.match(moving, /\[data-ribbon-window\]:hover \[data-ribbon-track\] \{\s*animation-play-state: paused/, "It must rest while pointed at.");

  // The same speed everywhere, without measuring the page.
  const seconds = Number(/animation-duration:\s*([\d.]+)s/.exec(row.content)?.[1]);
  const width = names.reduce((sum, name) => sum + name.length * 7.5 + 56, 0);
  assert.ok(width / seconds > 28 && width / seconds < 46, `Expected a calm speed, found ${(width / seconds).toFixed(0)}px a second.`);
  assert.doesNotMatch(source, /addPart|requestAnimationFrame|getBoundingClientRect|offsetWidth|scrollWidth|"scroll"/, "No script may move or measure it.");
  assert.doesNotMatch(about, /addPart|scroll/i, "The page scroll no longer moves it.");
  for (const area of workAreas) {
    const layer = area.tags.reduce((sum, name) => sum + name.length * 8.5 + 56, 0);
    assert.ok(layer < 1024, `${area.id}: Safari cuts wider layers into tiles.`);
  }

  // The visitor can stop it, also with the keyboard. Screen readers have the same names in the list above.
  assert.match(row.content, /<button\b[^>]*data-ribbon-switch[^>]*aria-label="Stop the row of tools"/);
  assert.match(row.content, /data-ribbon-window="" aria-hidden="true"/);
  for (const word of ["ribbonStop", "ribbonStart"]) {
    assert.equal([...translations.matchAll(new RegExp(`^      ${word}: "`, "gm"))].length, 2, `Expected "${word}" in both languages.`);
  }
});

test("motion stays cheap on phones", async () => {
  const css = await readFile(globalsCssSource, "utf8");
  // Anything else makes Safari repaint on every frame. The pen stroke of a sticker's one-second trick is the exception.
  for (const [, name, body] of css.matchAll(/@keyframes ([\w-]+) \{([\s\S]*?)\n\}/g)) {
    const moved = new Set([...body.matchAll(/^\s+([a-z-]+):/gm)].map((match) => match[1]));
    const allowed = name === "trick-draw" ? ["stroke-dashoffset"] : ["transform", "opacity"];
    assert.deepEqual([...moved].filter((property) => !allowed.includes(property)), [], `${name} may only move ${allowed.join(" and ")}.`);
  }

  const sources = (await readdir(path.resolve("src"), { recursive: true })).filter((file) => /\.tsx?$/.test(file));
  for (const file of sources) {
    if (path.basename(file) === "frames.ts") continue;
    let source = await readFile(path.resolve("src", file), "utf8");
    // After a reload one listener holds the page at the top until the visitor's first move, which also removes it.
    if (file === path.join("app", "layout.tsx")) {
      assert.match(source, /free=function\(\)\{removeEventListener\("scroll",top\)/);
      source = source.replace('addEventListener("scroll",top);moves.forEach', "");
    }
    assert.doesNotMatch(source, /addEventListener\(\s*"scroll"/, `${file} must use the shared frame loop.`);
  }

  const phones = css.slice(css.indexOf("@media (max-width: 767px)"));
  assert.match(phones, /\[data-navigation-shell\],[\s\S]*?backdrop-filter: none;/, "The fixed header must not blur the page on phones.");
});

test("main goes live only from a merged pull request, other branches always get a preview", async () => {
  const { ignoreCommand } = JSON.parse(await readFile(path.resolve("vercel.json"), "utf8"));
  assert.ok(ignoreCommand.length <= 256, "Vercel accepts at most 256 characters.");

  // Vercel: exit code 1 builds, exit code 0 skips.
  const BUILD = 1;
  const SKIP = 0;
  const folder = await mkdtemp(path.join(tmpdir(), "deploy-rule-"));
  const git = (...args) => execFileSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", ...args], { cwd: folder, stdio: "pipe" });
  try {
    git("init", "--quiet");
    for (const [message, onMain] of [
      ["Merge pull request #4 from someone/feat/moving-project-gallery\n\nfeat: a title", BUILD],
      ["feat: a squashed change (#12)", BUILD],
      ["feat: a squashed change (#12)\n\n* first\n* second", BUILD],
      ["feat: a change pushed straight to main", SKIP],
      ["fix: mention (#12) in the middle of a title", SKIP],
      ["fix: a plain push\n\nMerge pull request #4 from someone/feat", SKIP],
      ["Merge branch 'main' into feat/something", SKIP],
      ['Revert "feat: a squashed change (#12)"', SKIP],
    ]) {
      git("commit", "--quiet", "--allow-empty", "-m", message);
      for (const [branch, expected] of [["main", onMain], ["feat/something", BUILD]]) {
        // Through a git alias, because git brings its own shell on every system.
        const run = spawnSync("git", ["-c", `alias.rule=!${ignoreCommand}`, "rule"], { cwd: folder, env: { ...process.env, VERCEL_GIT_COMMIT_REF: branch } });
        assert.equal(run.status, expected, `"${message.split("\n")[0]}" on ${branch}`);
      }
    }
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});

test("the contact section invites a reply in both languages", async () => {
  const [html, translations] = await Promise.all([readHomepage(), readFile(path.resolve("src/data/translations.ts"), "utf8")]);
  assert.match(html, /Tell me what your team is trying to solve, and I&#x27;ll reply with how I would build it\./);
  assert.match(translations, /Ceritakan masalah yang ingin diselesaikan tim Anda, dan saya akan membalas dengan cara saya membangunnya\./);
});

test("Instagram stands with the email address, with its name for screen readers", async () => {
  const [html, source] = await Promise.all([readHomepage(), readFile(contactSource, "utf8")]);
  const links = getMarkedElements(html, "a", "data-instagram");
  assert.equal(links.length, 1);
  const [{ openingTag, content }] = links;
  assert.equal(getAttribute(openingTag, "href"), "https://www.instagram.com/rafienajwan/");
  assert.equal(getAttribute(openingTag, "target"), "_blank");
  assert.equal(getAttribute(openingTag, "rel"), "noopener noreferrer");
  assert.match(getAttribute(openingTag, "class"), /\bmin-h-11\b/, "The tap area is at least 44px high.");
  assert.match(content, /^<svg[^>]*stroke="currentColor"[^>]*aria-hidden="true"/, "The icon is drawn in the text colour.");
  assert.equal(content.replace(/<svg[\s\S]*<\/svg>/, "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim(), "Instagram @rafienajwan");

  const [email, instagram, divider] = ["data-primary-contact", "data-instagram", "border-t border-line"].map((part) => source.indexOf(part));
  assert.ok(email < instagram && instagram < divider, "It belongs with the ways to reach Anjas, not with the profile links below.");
});

test("the toys walk, and pen marks answer the visitor instead of looping", async () => {
  const [html, css] = await Promise.all([readHomepage(), readFile(globalsCssSource, "utf8")]);

  for (const sticker of ["laptop", "parcel", "container", "bowl", "sprout", "booking", "letter", "medal", "decoy"]) {
    assert.match(html, new RegExp(`data-section-mascot="${sticker}"`), `Expected the ${sticker} sticker.`);
  }
  const { FIGURES } = await import("../src/data/figures.ts");
  const mascots = await readFile(path.resolve("src/components/SectionMascot.tsx"), "utf8");
  assert.match(mascots, /querySelectorAll\("\[data-desk-object\]"\)/, "A toy must turn back before a desk object.");
  for (const [name, layers] of Object.entries(FIGURES)) {
    await access(path.resolve(`public/assets/figures/${name}.webp`));
    for (const layer of layers) {
      const used = layer === "eyes" ? `<Eyes of="${name}"` : layer === "legs" ? 'indexOf("legs")' : `of="${name}" name="${layer}"`;
      assert.ok(mascots.includes(used), `The ${layer} of the ${name} is rendered but never shown.`);
    }
  }
  const loops = [...css.matchAll(/animation:\s*([a-z-]+)[^;]*\binfinite\b/g)].map((match) => match[1]);
  assert.deepEqual(
    [...new Set(loops)].sort(),
    ["code-cursor-blink", "desk-drift", "portrait-orbit", "ribbon-glide", "step", "stroll", "waddle"],
    "Only the cursor on the hero laptop, the light around the photo, the tool row, the objects along the page and the walking toys may loop.",
  );
});

test("footer landmark sits outside main and Reveal avoids near-fold flashes", async () => {
  const [html, revealSrc] = await Promise.all([
    readHomepage(),
    readFile(path.resolve("src/components/Reveal.tsx"), "utf8"),
  ]);
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  assert.ok(mainMatch, "Expected rendered <main> element.");
  assert.doesNotMatch(mainMatch[1], /<footer\b/i, "Footer landmark must sit outside <main>.");
  assert.match(html, /<footer\b[^>]*id="contact"/i, "Expected top-level footer#contact.");
  assert.match(revealSrc, /rect\.top < window\.innerHeight\)/, "Reveal must not hide elements inside initial viewport.");
  assert.match(revealSrc, /threshold:\s*0\b/, "Reveal must use threshold: 0 so tall sections cannot stall.");
});

test("containers retain horizontal side gutters below max-w-[1180px]", async () => {
  for (const file of [heroSource, navbarSource, aboutSource, experienceSectionSource, badgesSource, contactSource]) {
    const source = await readFile(file, "utf8");
    assert.doesNotMatch(
      source,
      /\blg:px-0\b/,
      `${path.basename(file)} must not drop horizontal padding at lg.`,
    );
  }
});

test("retired template files stay absent", async () => {
  for (const file of [
    "CurrentFocus.tsx",
    "WorkAreas.tsx",
    "TechPill.tsx",
    "Button.tsx",
    "ExperienceResponsibilities.tsx",
    "Footer.tsx",
    "SectionContainer.tsx",
    "SectionHeading.tsx",
  ]) {
    await assert.rejects(access(path.resolve("src/components", file)), { code: "ENOENT" });
  }
  await assert.rejects(access(path.resolve("public/assets/portfolio/profile-photo.png")), {
    code: "ENOENT",
  });
  await assert.rejects(access(path.resolve("public/assets/portfolio/profile-photo-real.png")), {
    code: "ENOENT",
  });
});
