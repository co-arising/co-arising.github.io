/* co-arising.github.io — shared repository bases, navigation and bilingual chrome.
   Static fallbacks and copyable examples retain their own HTML; maintenance checks
   keep those in sync. Each edition declares its language via <html lang>. */

const SITE = {
  org: "co-arising",
  urls: {
    // Flagship toolchain. Transferred to the co-arising org on 2026-11-11;
    // the old zhongdj/metarch-truthsrc address redirects automatically.
    truthsrc: "https://github.com/co-arising/metarch-truthsrc",
    bank: "https://github.com/co-arising/bank-wealth-demo",
    monarchCore: "https://github.com/MadPolaris/monarch-core",
    monarchPersistence: "https://github.com/MadPolaris/monarch-persistence",
    saga: "https://github.com/MadPolaris/saga-core",
    site: "https://github.com/co-arising/co-arising.github.io",
    discord: "https://discord.gg/PwYrRpJu75",
  },
  nav: [
    {
      group: "Start here",
      groupZh: "从这里开始",
      items: [
        { href: "/why-co-arising/", label: "Why co-arising", labelZh: "理念" },
        { href: "/dsl/", label: "Language", labelZh: "语言" },
        { href: "/bank-demo/", label: "Bank example", labelZh: "银行示例" },
        { href: "/explorer/", label: "Explorer", labelZh: "探索器" },
        { href: "/guide/", label: "Get started", labelZh: "开始使用" },
        { href: "/articles/", label: "Insights", labelZh: "技术观察" },
      ],
    },
    {
      group: "Reference & evidence",
      groupZh: "参考与证据",
      items: [
        { href: "/pipeline/", label: "Pipeline", labelZh: "生成流程" },
        { href: "/compare/", label: "Landscape", labelZh: "工具对比" },
        { href: "/status/", label: "Status & evidence", labelZh: "状态与证据" },
      ],
    },
  ],
  audited: "2026-11-11",
  contentUpdated: "2026-12-03",
};

const STR = {
  en: {
    langSwitch: "中文",
    langSwitchTitle: "阅读中文版（Chinese edition）",
    themeTitle: "Cycle theme (auto / light / dark)",
    themeLabel: { auto: "auto", light: "light", dark: "dark" },
    copy: "copy",
    copied: "copied",
    copying: "copying…",
    copyFailed: "copy failed — select the code",
    skip: "Skip to content",
    footerTagline:
      "Growing engineering certainty out of AI-era complexity. Open deterministic harnesses for builders and agents — higher quality, lower cost, shorter cycles.",
    siteOnGitHub: "This site on GitHub",
    joinDiscord: "Join the Discord community",
    communityKicker: "Co-arising Discord Community",
    communityHeading: "Talk deterministic AI engineering, spec proofs &amp; real-world harnesses",
    communityDesc: "Bring a messy PRD, a stubborn legacy service, or an agent workflow question — compare notes with maintainers and fellow builders.",
    colRepos: "Repositories",
    colEngines: "Engines",
    colHonesty: "Honesty",
    statusLabel: "Verified facts &amp; ledger",
    colophon1: "© 2026 co-arising contributors · site content CC BY 4.0 · site code MIT",
    colophon2: `Content updated ${SITE.contentUpdated} · evidence dates and scope are recorded per fact · zero-build static site`,
  },
  zh: {
    langSwitch: "EN",
    langSwitchTitle: "Switch to the English edition",
    themeTitle: "循环切换主题（自动 / 浅色 / 深色）",
    themeLabel: { auto: "自动", light: "浅色", dark: "深色" },
    copy: "复制",
    copied: "已复制",
    copying: "复制中…",
    copyFailed: "复制失败，请选择代码",
    skip: "跳至正文",
    footerTagline:
      "在 AI 时代的不确定性里，长出工程确定性。面向人机协作的开放确定性工具链——提升质量、降低成本、缩短周期。",
    siteOnGitHub: "本站在 GitHub 上",
    joinDiscord: "加入 Discord 社区",
    communityKicker: "Co-arising Discord 社区",
    communityHeading: "一起交流 AI 确定性工程、规约验证与真实系统落地",
    communityDesc: "带着一份真实的 PRD、一个改不动的遗留服务，或你在 Agent 研发里踩过的坑进来，与作者和同行一起拆解切磋。",
    colRepos: "仓库",
    colEngines: "引擎",
    colHonesty: "诚实层",
    statusLabel: "已验证事实与台账",
    colophon1: "© 2026 co-arising 贡献者 · 站点内容 CC BY 4.0 · 站点代码 MIT",
    colophon2: `内容更新 ${SITE.contentUpdated} · 证据日期与范围逐项登记 · 零构建静态站`,
  },
};

(function () {
  "use strict";

  /* ---------- language & counterpart URL ---------- */
  const LANG = (document.documentElement.getAttribute("lang") || "en").toLowerCase().startsWith("zh")
    ? "zh"
    : "en";
  const T = STR[LANG];
  const nav = document.getElementById("site-nav");
  const footer = document.getElementById("site-footer");
  /* The document, not a missing request's pathname, identifies the 404. */
  const routes = new Set(["/", ...SITE.nav.flatMap((group) => group.items.map((item) => item.href))]);
  const rawPath = location.pathname.replace(/index\.html$/, "");
  const stripped = rawPath.replace(/^\/zh(?=\/|$)/, "") || "/";
  const normalized = stripped.endsWith("/") ? stripped : stripped + "/";
  /* Only trusted article documents can opt into detail routes — in either
     locale; the generator marks paired translations with a same-shape
     counterpart path for the other locale. */
  const isArticle = document.body.dataset.page === "article"
    && /^\/articles\/[^/]+\/$/.test(normalized);
  const notFound = document.body.dataset.page === "not-found" || (!routes.has(normalized) && !isArticle);
  const here = notFound ? null : normalized;
  const navHere = isArticle ? "/articles/" : here;
  const isRoot = here === "/";
  /* This is an index, not a translation. Ignore malformed or external declarations. */
  const languageIndex = document.body.dataset.languageIndex === "/articles/"
    ? document.body.dataset.languageIndex : "/articles/";
  const languageCounterpart = document.body.dataset.languageCounterpart
    === (LANG === "zh" ? normalized : "/zh" + normalized)
    ? document.body.dataset.languageCounterpart : null;

  const counterpart = () => {
    if (isArticle) return languageCounterpart || languageIndex;
    const base = LANG === "zh" ? (here || "/") : "/zh" + (here || "/");
    return base + (notFound ? "" : (location.search || "") + (location.hash || ""));
  };

  /* ---------- nav + footer injection ---------- */
  if (nav) {
    const links = (group) => group.items.map((item) => {
      const active = navHere === item.href ? ' aria-current="page"' : "";
      const href = LANG === "zh" ? "/zh" + item.href : item.href;
      const label = LANG === "zh" ? item.labelZh : item.label;
      return `<a class="nav-link" href="${href}"${active}>${label}</a>`;
    }).join("");
    const secondary = SITE.nav[1];
    const inReference = secondary.items.some((item) => item.href === navHere);
    const langA = LANG === "zh" ? "en" : "zh-CN";
    nav.innerHTML = `<div class="topline"></div><div class="site-nav"><div class="row nav-enhanced">
      <a class="brand" href="${LANG === "zh" ? "/zh/" : "/"}"${isRoot ? ' aria-current="page"' : ""}><img class="brand-icon" src="/assets/img/co-arising-icon.png" width="32" height="32" alt="" />co-arising</a>
      <div class="nav-primary" id="nav-primary">${links(SITE.nav[0])}</div>
      <div class="nav-actions">
        <details class="nav-reference${inReference ? " current" : ""}" id="nav-reference">
          <summary>${LANG === "zh" ? "参考" : "Reference"}</summary>
          <div class="nav-reference-links">${links(secondary)}</div>
        </details>
        <a class="nav-link" id="language-switch" lang="${langA}" hreflang="${langA}" rel="alternate" href="${LANG === "zh" ? "/" : "/zh/"}" title="${T.langSwitchTitle}">${T.langSwitch}</a>
        <button class="theme-btn" id="theme-toggle" type="button" title="${T.themeTitle}">◐ ${T.themeLabel.auto}</button>
      </div>
      <p class="nav-scroll-hint" id="nav-scroll-hint" hidden>${LANG === "zh" ? "左右滑动查看更多导航链接" : "Scroll sideways for more navigation links"}</p>
    </div></div>`;
    const menu = document.getElementById("nav-reference");
    if (menu) menu.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        menu.open = false;
        menu.querySelector("summary").focus();
      }
    });
  }

  if (footer) {
    const statusHref = LANG === "zh" ? "/zh/status/" : "/status/";
    footer.innerHTML = `<div class="site-footer">
      <div class="footer-community">
        <div class="footer-community-copy">
          <p class="footer-community-kicker">${T.communityKicker}</p>
          <p class="footer-community-title">${T.communityHeading}</p>
          <p class="footer-community-desc">${T.communityDesc}</p>
        </div>
        <div class="footer-community-cta"><a href="${SITE.urls.discord}">${T.joinDiscord} <span aria-hidden="true">↗</span></a></div>
      </div>
      <div class="cols">
      <div>
        <h4>co-arising</h4>
        <p>${T.footerTagline}</p>
        <p><a href="${SITE.urls.site}">${T.siteOnGitHub}</a></p>
      </div>
      <div>
        <h4>${T.colRepos}</h4>
        <ul>
          <li><a href="${SITE.urls.truthsrc}">metarch-truthsrc (truthsrc)</a></li>
          <li><a href="${SITE.urls.bank}">bank-wealth-demo</a></li>
          <li><a href="${SITE.urls.saga}">saga-core</a></li>
        </ul>
      </div>
      <div>
        <h4>${T.colEngines}</h4>
        <ul>
          <li><a href="${SITE.urls.monarchCore}">monarch-core</a></li>
          <li><a href="${SITE.urls.monarchPersistence}">monarch-persistence</a></li>
        </ul>
      </div>
      <div>
        <h4>${T.colHonesty}</h4>
        <ul>
          <li><a href="${statusHref}">${T.statusLabel}</a></li>
          <li><a href="${statusHref}#facts">SITE-FACTS</a></li>
          <li><a href="https://github.com/co-arising/co-arising.github.io/blob/main/LEDGER.md">LEDGER.md</a></li>
        </ul>
      </div>
    </div>
    <div class="colophon">
      <span>${T.colophon1}</span>
      <span>${T.colophon2}</span>
    </div></div>`;
  }

  /* Wrapped navigation changes height on narrow screens and after font loading. */
  if (nav && typeof nav.getBoundingClientRect === "function") {
    const primary = document.getElementById("nav-primary");
    const hint = document.getElementById("nav-scroll-hint");
    const updateNavOffset = () => {
      hint.hidden = primary.scrollWidth <= primary.clientWidth;
      if (hint.hidden) primary.removeAttribute("aria-describedby");
      else primary.setAttribute("aria-describedby", hint.id);
      const height = Math.ceil(nav.getBoundingClientRect().height);
      document.documentElement.style.setProperty("--nav-height", height + "px");
      document.documentElement.style.setProperty("--nav-offset", height + 12 + "px");
    };
    updateNavOffset();
    window.addEventListener("resize", updateNavOffset);
    if (typeof ResizeObserver === "function") new ResizeObserver(updateNavOffset).observe(nav);
    window.addEventListener("load", () => {
      updateNavOffset();
      let id;
      try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
      const target = id && document.getElementById(id);
      if (target) target.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }

  const languageLink = document.getElementById("language-switch");
  if (languageLink && isArticle && !languageCounterpart) {
    /* Unpaired Chinese-only details fall back to the shared English index and
       must not pretend to be a translation; paired details keep the rendered
       translated-alternate switch. */
    languageLink.textContent = "EN index";
    languageLink.setAttribute("title", "English article index (this article is available in Chinese)");
    languageLink.removeAttribute("rel");
    languageLink.removeAttribute("hreflang");
  }
  const updateLanguageLink = () => { if (languageLink) languageLink.setAttribute("href", counterpart()); };
  updateLanguageLink();
  window.addEventListener("hashchange", updateLanguageLink);
  window.addEventListener("popstate", updateLanguageLink);
  window.addEventListener("site:locationchange", updateLanguageLink);
  if (languageLink) {
    languageLink.addEventListener("pointerdown", updateLanguageLink);
    languageLink.addEventListener("click", updateLanguageLink);
  }

  /* ---------- tri-state theme: auto → light → dark ---------- */
  const btn = document.getElementById("theme-toggle");
  const order = ["auto", "light", "dark"];
  let theme = "auto";
  try {
    const saved = localStorage.getItem("theme");
    if (order.includes(saved)) theme = saved;
  } catch (e) { /* Storage is optional, including blocked reads. */ }
  const apply = () => {
    document.documentElement.setAttribute("data-theme", theme);
    if (btn) btn.textContent = "◐ " + T.themeLabel[theme];
    try { localStorage.setItem("theme", theme); } catch (e) { /* in-memory theme */ }
  };
  apply();
  if (btn) {
    btn.addEventListener("click", () => {
      theme = order[(order.indexOf(theme) + 1) % order.length];
      apply();
    });
  }

  /* Controls never become part of the payload; terminal transcripts are not commands. */
  document.querySelectorAll("pre.code").forEach((pre) => {
    const code = pre.querySelector("code");
    if (!code || pre.dataset.copy === "none") return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy-btn";
    button.textContent = T.copy;
    button.setAttribute("aria-label", T.copy);
    const status = document.createElement("span");
    status.className = "sr-only";
    status.setAttribute("role", "status");
    let timer;
    let copying = false;
    button.addEventListener("click", async () => {
      if (copying) return;
      copying = true;
      clearTimeout(timer);
      button.textContent = T.copying;
      button.classList.remove("done");
      let copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          try { await navigator.clipboard.writeText(code.textContent); copied = true; }
          catch (e) { copied = fallbackCopy(code.textContent); }
        } else copied = fallbackCopy(code.textContent);
      } catch (e) { copied = false; }
      copying = false;
      const message = copied ? T.copied : T.copyFailed;
      button.textContent = message;
      button.classList.toggle("done", copied);
      status.textContent = message;
      timer = setTimeout(() => {
        button.textContent = T.copy;
        button.classList.remove("done");
        status.textContent = "";
      }, copied ? 1400 : 4000);
    });
    pre.appendChild(button);
    pre.appendChild(status);
  });

  /* Auto-mount the live compact 6-plane 3D Lotus inside the home hero card. */
  document.querySelectorAll("[data-hero-lotus]").forEach((stage) => {
    const src = stage.getAttribute("data-hero-lotus");
    if (!src || stage.querySelector("iframe.hero-lotus-iframe")) return;
    const iframe = document.createElement("iframe");
    iframe.className = "hero-lotus-iframe";
    iframe.src = src;
    iframe.title = stage.getAttribute("data-hero-lotus-title") || "co-arising Live 3D Six-Plane Map";
    iframe.addEventListener("load", () => { stage.classList.add("is-live"); });
    stage.appendChild(iframe);

    const card = stage.closest(".hero-lotus-card");
    if (!card) return;
    let lockedPlane = null;
    const buttons = card.querySelectorAll("[data-hero-plane]");
    const syncPlane = (plane) => {
      buttons.forEach((b) => {
        const active = !!plane && b.getAttribute("data-hero-plane") === plane;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      if (iframe.contentWindow) {
        iframe.contentWindow.postMessage({ type: "hero-focus-plane", plane: plane || null }, location.origin);
      }
    };
    buttons.forEach((b) => {
      const plane = b.getAttribute("data-hero-plane");
      b.addEventListener("mouseenter", () => { if (!lockedPlane) syncPlane(plane); });
      b.addEventListener("mouseleave", () => { if (!lockedPlane) syncPlane(null); });
      b.addEventListener("click", () => {
        lockedPlane = lockedPlane === plane ? null : plane;
        syncPlane(lockedPlane);
      });
    });
  });

  /* Accessible Greenfield / Brownfield track tabs on Guide pages. */
  document.querySelectorAll("[data-guide-tabs]").forEach((group) => {
    const tabs = [...group.querySelectorAll('[role="tab"]')];
    const panels = [...group.querySelectorAll('[role="tabpanel"]')];
    if (!tabs.length || !panels.length) return;
    const activate = (id, moveFocus = false) => {
      tabs.forEach((tab) => {
        const selected = tab.getAttribute("aria-controls") === id;
        tab.setAttribute("aria-selected", String(selected));
        tab.setAttribute("tabindex", selected ? "0" : "-1");
        if (selected && moveFocus) tab.focus();
      });
      panels.forEach((panel) => {
        panel.hidden = panel.id !== id;
      });
    };
    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => {
        activate(tab.getAttribute("aria-controls"), false);
      });
      tab.addEventListener("keydown", (event) => {
        const next = {
          ArrowRight: (idx + 1) % tabs.length,
          ArrowLeft: (idx - 1 + tabs.length) % tabs.length,
          Home: 0,
          End: tabs.length - 1,
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        activate(tabs[next].getAttribute("aria-controls"), true);
      });
    });
    const hashId = (location.hash || "").slice(1);
    const matchingPanel = hashId && panels.find((panel) => panel.id === hashId || (typeof CSS !== "undefined" && CSS.escape && panel.querySelector("#" + CSS.escape(hashId))));
    activate(matchingPanel ? matchingPanel.id : tabs[0].getAttribute("aria-controls"), false);
  });

  /* Lazy-mount the standalone 3D neural lotus iframe only when explicitly requested. */
  document.querySelectorAll("[data-lotus-launch]").forEach((launchBtn) => {
    const stage = launchBtn.closest(".lotus-stage");
    const overlay = stage && stage.querySelector(".lotus-overlay");
    if (!stage || !overlay) return;
    launchBtn.addEventListener("click", () => {
      if (stage.querySelector("iframe.lotus-iframe")) return;
      const iframe = document.createElement("iframe");
      iframe.className = "lotus-iframe";
      iframe.src = launchBtn.getAttribute("data-lotus-launch");
      iframe.title = launchBtn.getAttribute("data-lotus-title") || "co-arising 3D Neural Lotus";
      iframe.setAttribute("allow", "fullscreen");
      const exitBtn = document.createElement("button");
      exitBtn.type = "button";
      exitBtn.className = "lotus-exit-btn";
      exitBtn.textContent = launchBtn.getAttribute("data-lotus-exit") || (isZh ? "✕ 退出 3D" : "✕ Close 3D");
      exitBtn.addEventListener("click", () => {
        iframe.remove();
        exitBtn.remove();
        overlay.hidden = false;
      });
      overlay.hidden = true;
      stage.appendChild(iframe);
      stage.appendChild(exitBtn);
    });
  });

  function fallbackCopy(text) {
    const previous = document.activeElement;
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    ta.setAttribute("readonly", "");
    document.body.appendChild(ta);
    ta.select();
    let copied = false;
    try { copied = document.execCommand("copy") === true; }
    catch (e) { /* manual selection remains available */ }
    finally {
      ta.remove();
      if (previous && typeof previous.focus === "function") previous.focus({ preventScroll: true });
    }
    return copied;
  }
})();
(function initObservability() {
  // 1. 仅在生产域名启用，避免本地调试污染数据
  if (window.location.hostname !== 'co-arising.github.io') return;

  // 2. 动态加载外部探针（以 Cloudflare Web Analytics 为例，可替换为 Umami/PostHog/Clarity）
  const beacon = document.createElement('script');
  beacon.defer = true;
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.setAttribute('data-cf-beacon', '{"token": "e9dbf9df61e942c09a29ecf54b4a957e"}');
  document.head.appendChild(beacon);

  // 3. 统一上报辅助函数（兼容 PostHog / Umami / 自定义收集端）
  function trackEvent(name, props) {
    if (window.posthog && typeof window.posthog.capture === 'function') {
      window.posthog.capture(name, props);
    }
    if (window.umami && typeof window.umami.track === 'function') {
      window.umami.track(name, props);
    }
  }

  // 4. 事件委托：自动追踪核心栏目、Demo、外链与下载点击
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (
      href.includes('github.com') ||
      /^\/?(zh\/)?(dsl|explorer|bank-demo|pipeline|compare|downloads)\//.test(href)
    ) {
      trackEvent('nav_key_click', {
        href,
        text: (link.textContent || '').trim().slice(0, 60),
        from: window.location.pathname,
      });
    }
  });

  // 5. 全局 JS 运行时异常捕获（含资源加载失败）
  window.addEventListener('error', (e) => {
    trackEvent('client_error', {
      message: e.message || 'resource_load_error',
      filename: e.filename || (e.target && (e.target.src || e.target.href)) || '',
      page: window.location.pathname,
    });
  }, true);
})();
