import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { access, mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

const homepageArtifact = path.resolve(".next/server/app/index.html");
const globalsCssSource = path.resolve("src/app/globals.css");
const layoutSource = path.resolve("src/app/layout.tsx");
const pageSource = path.resolve("src/app/page.tsx");
const heroSource = path.resolve("src/components/Hero.tsx");
const profilePortraitSource = path.resolve("src/components/ProfilePortrait.tsx");
const navbarSource = path.resolve("src/components/Navbar.tsx");
const aboutSource = path.resolve("src/components/About.tsx");
const experienceSectionSource = path.resolve("src/components/ExperienceAndAchievements.tsx");
const contactSource = path.resolve("src/components/Contact.tsx");
const projectCardSource = path.resolve("src/components/ProjectShowcase.tsx");
const projectPreviewSource = path.resolve("src/components/ProjectPreview.tsx");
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

async function readHomepage() {
  return readFile(homepageArtifact, "utf8").catch((error) => {
    throw new Error("Build artifact is missing. Run npm run build first.", {
      cause: error,
    });
  });
}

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
    "<ExperienceAndAchievements",
    "<About",
    "<Contact",
  ];
  const positions = markers.map((marker) => source.indexOf(marker));

  assert.ok(
    positions.every((position) => position >= 0),
    "Expected PetalArcBackdrop, Navbar, Hero, Projects, Experience, About, and Contact.",
  );
  assert.deepEqual(
    positions,
    [...positions].sort((left, right) => left - right),
    "Page sections must remain in exact composition order.",
  );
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

test("navigation preserves theme & language switchers, backdrop z-order, drawer scroll, and documentElement scroll lock", async () => {
  const source = await readFile(navbarSource, "utf8");
  const hrefs = [...source.matchAll(/\{ href: "(#[^"]+)", label:/g)].map((m) => m[1]);

  assert.deepEqual(hrefs, ["#projects", "#experience", "#about", "#contact"]);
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

test("work experience never speaks in the first person", async () => {
  const { experiences } = await import("../src/data/experience.ts");
  const firstPerson = /(?<![\p{L}\p{N}])(?:I|my|we|our|us|saya|kami|kita)(?![\p{L}\p{N}])/iu;
  assert.ok(firstPerson.test("What we built") && !firstPerson.test("Built for users"), "The check itself must work.");

  for (const { id, i18n } of experiences) {
    for (const [locale, { role, company, period, description, bullets }] of Object.entries(i18n)) {
      for (const text of [role, company, period, description, ...bullets]) {
        assert.doesNotMatch(text, firstPerson, `${id} (${locale}): "${text}"`);
      }
    }
  }
});

test("credentials follow the CV cleanly", async () => {
  const html = await readHomepage();
  const credentials = getMarkedElements(html, "li", "data-credential");

  assert.deepEqual(
    credentials.map((entry) => getAttribute(entry.openingTag, "data-credential")),
    ["google-cloud-badges", "idcamp-backend", "idcamp-data"],
  );
});

test("all four projects stay on the page, each with real captures or its system outline", async () => {
  const [html, showcaseSrc, previewSrc] = await Promise.all([
    readHomepage(),
    readFile(projectCardSource, "utf8"),
    readFile(projectPreviewSource, "utf8"),
  ]);

  const cards = getMarkedElements(html, "article", "data-project-card");

  assert.match(html, /data-luxury-laptop-3d/, "Expected 3D live-coding luxury laptop in Hero.");
  assert.deepEqual(
    cards.map((card) => getAttribute(card.openingTag, "data-project-card")),
    ["medic", "orchestrator", "bitewise", "floou"],
  );
  for (const card of cards) {
    const outlines = getMarkedElements(card.content, "div", "data-project-preview").length;
    const captures = getMarkedElements(card.content, "div", "data-project-media-stage").length;
    assert.equal(outlines + captures, 1, "Expected either captures or one system outline per project.");
    assert.match(card.content, /href="https:\/\/github\.com\/rafienajwan\//, "Expected a code link per project.");
    assert.doesNotMatch(card.openingTag, /aria-hidden/, "Every project must be readable, not hidden.");
  }
  assert.doesNotMatch(showcaseSrc, /setInterval|requestAnimationFrame|autoplay/i, "Projects must not rotate by themselves.");
  assert.match(previewSrc, /outline\.note/, "Expected outline.note rendered visibly to match aria-label.");
  assert.doesNotMatch(previewSrc, /whitespace-nowrap/, "Mobile preview labels must not overflow.");
});

/** Turns written into a transform: the whole laptop first, then the lid on its hinge. */
const tilts = (transform) => [...transform.matchAll(/rotateX\((-?[\d.]+)deg\)/g)].map((match) => Number(match[1]));

test("a shut laptop looks shut, and an open one looks as it always did", async () => {
  const { laptopPose, lidAngle, shutSpan } = await import("../src/lib/laptopPose.ts");
  for (const size of [{ lid: 210, base: 16, drop: 10 }, { lid: 338, base: 22, drop: 80 }]) {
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
    for (let step = 0; step <= 40; step++) {
      const pose = laptopPose(step / 40, size);
      const [tilt, fold] = tilts(pose.screen);
      if (Math.abs(tilt + fold + 90) > 0.1) assert.equal(pose.away, tilt + fold < -90, "Each side of the lid shows only when it faces the visitor.");
    }
    const { top, bottom } = shutSpan(size);
    assert.ok(top > 0 && bottom < size.lid + size.base + size.drop + 20, "It lies about where the open one stood.");
  }
  let last = -1;
  for (let step = 0; step <= 50; step++) {
    assert.ok(lidAngle(step / 50) >= last, "The lid only ever closes on the way.");
    last = lidAngle(step / 50);
  }
});

test("the laptop shuts and opens in view, at two separate points", async () => {
  const { tiedRange, turnPoints, turnTime, watchTurn } = await import("../src/lib/laptopTurn.ts");
  const HEADER = 72;
  /** Share of something `height` tall at `top` on the page that is in the window. */
  const seen = (top, height, scroll, window) =>
    Math.max(0, Math.min(top + height, scroll + window) - Math.max(top, scroll + HEADER)) / height;

  for (const [name, place, shutHeight] of [
    ["phone", { top: 690, height: 226, shutTop: 60, window: 719 }, 125],
    ["small phone", { top: 720, height: 212, shutTop: 56, window: 560 }, 118],
    ["tall tablet, laptop in view from the start", { top: 640, height: 360, shutTop: 95, window: 1024 }, 200],
  ]) {
    const points = turnPoints(place);
    assert.ok(points.open - points.shut >= 60, `${name}: closing and opening need two separate points.`);
    assert.ok(points.shut >= 60, `${name}: it must stand open at the top of the page.`);
    assert.ok(seen(place.top, place.height, points.open, place.window) > 0.95, `${name}: it opens only once it is in view.`);

    // Down at a slow and at a normal speed, in px per ms.
    for (const speed of [0.25, 0.7]) {
      const shutAt = points.shut + turnTime(true, points, speed) * speed;
      assert.ok(seen(place.top + place.shutTop, shutHeight, shutAt, place.window) > 0.95, `${name} at ${speed}: shut in full view.`);
      const leaves = place.top + place.shutTop - HEADER;
      assert.ok((leaves - shutAt) / speed > 250, `${name} at ${speed}: a moment to see it shut.`);
    }

    const follow = (path) => {
      const isShut = watchTurn(points, path[0]);
      return path.map((scroll) => isShut(scroll));
    };
    const { shut, open } = points;
    assert.deepEqual(follow([0, shut - 5, shut + 5, open + 200]), [false, false, true, true], `${name}: down`);
    assert.deepEqual(follow([0, open + 900, open + 60, open - 5, 0]), [false, true, true, false, false], `${name}: a flick past it, then back`);
    assert.deepEqual(follow([0, shut + 45, 0]), [false, true, false], `${name}: always open at the top`);
    for (const point of [shut, open]) {
      const start = point === shut ? [0] : [0, open + 300];
      const tremble = Array.from({ length: 20 }, (_, step) => point + (step % 2 ? 12 : -12));
      const states = follow([...start, ...tremble]).slice(start.length + 1);
      assert.equal(new Set(states).size, 1, `${name}: a trembling finger must not make it flap at ${point}.`);
    }
  }

  assert.equal(turnTime(true, { shut: 0, open: 500, shutBy: 400 }, 9), 380, "Never faster than the eye can follow.");
  // Tied to the scroll, it is shut long before it reaches the header.
  for (const place of [{ top: 200, shutTop: 170 }, { top: 330, shutTop: 170 }]) {
    assert.ok(tiedRange(place) <= (place.top + place.shutTop - HEADER) * 0.75);
  }
});

/** Reads the numbers back from a card's style: sideways place in percent of a card, and opacity. */
function standing(frame) {
  const shifts = [...frame.transform.matchAll(/translate3d\((-?[\d.]+)%/g)].map((match) => Number(match[1]));
  return { x: shifts.reduce((sum, shift) => sum + shift, 0), opacity: Number(frame.opacity) };
}

test("the project ring glides on without a rewind and rests in the exact middle", async () => {
  const { cardFrame, glidePath, positionAt, wrap } = await import("../src/lib/ring.ts");
  const cards = [0, 1, 2, 3];

  for (const held of [true, false]) {
    for (const from of [0, 1, 2, 3, 4, 7]) {
      const paths = cards.map((card) => glidePath(card, from, from + 1, cards.length, held).map((stop) => ({ ...stop, ...standing(stop) })));
      const inFront = paths.filter((way) => way.at(-1).x === 0);
      assert.equal(inFront.length, 1, "Exactly one card must end in the exact middle.");
      assert.equal(inFront[0].at(-1).opacity, 1);
      assert.ok(inFront[0][0].x > 90, "The next card always comes in from the same side, after the last one too.");
      for (const way of paths) {
        assert.equal(way.length, 2, "One step needs nothing but its two ends.");
        assert.deepEqual([way[0].offset, way[1].offset], [0, 1]);
        assert.ok(way[1].x < way[0].x, "Every card must move forward, never back.");
        assert.ok(way[0].x - way[1].x < 130, "No card may cross the front to change sides.");
      }
    }
    for (const card of cards) {
      assert.deepEqual(cardFrame(wrap(card - 4, 4), held), cardFrame(wrap(card, 4), held), "One round ends where it began.");
    }
    assert.equal(standing(cardFrame(2, held)).opacity, 0, "A card changes sides unseen.");
    assert.equal(standing(cardFrame(-1, held)).x, -standing(cardFrame(1, held)).x, "Both neighbours stand equally far away.");
  }

  // Two steps at once: a card that changes sides on the way does so between two stops at the same moment.
  const around = glidePath(3, 0, 2, 4, false).map((stop) => ({ ...stop, ...standing(stop) }));
  assert.deepEqual(around.map((stop) => stop.offset), [0, 0.5, 0.5, 1]);
  assert.ok(around[1].opacity === 0 && around[2].opacity === 0);

  assert.equal(positionAt(0, 4), 0);
  assert.equal(positionAt(1, 4), 3, "The held page scroll must pass all four projects.");
});

test("the project gallery moves by itself but gives way to the visitor", async () => {
  const [html, css, gallery, showcase, translations] = await Promise.all([
    readHomepage(),
    readFile(globalsCssSource, "utf8"),
    readFile(gallerySource, "utf8"),
    readFile(projectCardSource, "utf8"),
    readFile(path.resolve("src/data/translations.ts"), "utf8"),
  ]);

  assert.match(gallery, /const REST_MS = 5000;/, "Expected the next project after about five seconds.");
  for (const reason of ["away", "touch", "pointer", "focus", "hidden", "button", "reduced"]) {
    assert.match(gallery, new RegExp(`(?:hold\\(|new Set\\(\\[)"${reason}"`), `The timer must wait for: ${reason}.`);
  }
  assert.match(gallery, /if \(holds\.size\) return;/, "Nothing may move while anything holds the timer.");
  assert.doesNotMatch(gallery, /scrollTo|scrollBy|scrollIntoView|scrollTop\s*=|scrollLeft\s*=/, "The gallery must never scroll the page.");
  assert.doesNotMatch(gallery, /preventDefault|addEventListener\("(?:wheel|touchmove|scroll)"/, "The browser keeps its own scrolling.");

  assert.match(html, /<button\b[^>]*data-gallery-pause/, "Content that moves by itself needs a pause button.");
  assert.match(showcase, /aria-label=\{paused \? copy\.resume : copy\.pause\}/, "The button must say what it will do.");
  for (const word of ["pause", "resume"]) {
    assert.equal([...translations.matchAll(new RegExp(`^      ${word}: "`, "gm"))].length, 2, `Expected "${word}" in both languages.`);
  }

  assert.match(html, /dataset\.js=/, "Expected the head script that marks JavaScript as available.");
  assert.match(css, /html\[data-js\] \[data-gallery-stage\] \{\s*position: sticky/, "The held stage needs JavaScript.");
  assert.match(css, /touch-action: pan-y/, "Up-and-down panning on a card must stay with the browser.");
  for (const block of css.split("@media").filter((part) => part.includes("html[data-js] [data-gallery-row]"))) {
    assert.match(block, /^ \(prefers-reduced-motion: no-preference\)/, "Reduced motion must get the plain list.");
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
  assert.match(css, /\[data-off-screen\] :is\([^)]*\[data-portrait-light\]\)[^{]*\{\s*animation-play-state: paused;/, "It must stop out of sight.");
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
    const source = await readFile(path.resolve("src", file), "utf8");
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

test("stickers and pen marks answer the visitor instead of looping", async () => {
  const [html, css] = await Promise.all([readHomepage(), readFile(globalsCssSource, "utf8")]);

  for (const sticker of ["laptop", "parcel", "container", "bowl", "sprout", "booking", "letter"]) {
    assert.match(html, new RegExp(`data-section-mascot="${sticker}"`), `Expected the ${sticker} sticker.`);
  }
  const loops = [...css.matchAll(/animation:\s*([a-z-]+)[^;]*\binfinite\b/g)].map((match) => match[1]);
  assert.deepEqual(
    [...new Set(loops)].sort(),
    ["code-cursor-blink", "code-line-type", "portrait-orbit", "ribbon-glide"],
    "Only the hero laptop's screen, the light around the photo and the tool row may loop.",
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
  for (const file of [heroSource, navbarSource, aboutSource, experienceSectionSource, contactSource]) {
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
