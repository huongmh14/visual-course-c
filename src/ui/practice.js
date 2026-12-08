import { escHtml, formatInlineMd, highlightC } from "../core/formatters.js";
import { computeDeckScore, evaluatePracticeItem } from "../content/practice-decks.js";

function pick(pair, lang) {
  if (!Array.isArray(pair)) return pair ?? "";
  return lang === "en" ? pair[1] : pair[0];
}

function difficultyBadge(diff, t) {
  const map = {
    core: { label: t("Cơ bản", "Core"), cls: "diff-core" },
    realworld: { label: t("Thực chiến", "Real-world"), cls: "diff-realworld" },
    classic: { label: t("Kinh điển", "Classic"), cls: "diff-classic" }
  };
  return map[diff] || map.core;
}

function typeBadge(type, t) {
  const map = {
    mcq: { label: t("Trắc nghiệm", "MCQ"), cls: "type-mcq" },
    short: { label: t("Điền ngắn", "Short Answer"), cls: "type-short" },
    code: { label: t("Điền code", "Fill Code"), cls: "type-code" }
  };
  return map[type] || map.mcq;
}

function tierInfo(tier, t) {
  if (tier === "master") {
    return {
      cls: "tier-master",
      title: t("Vững chắc (90–100%)", "Production Ready (90–100%)"),
      desc: t(
        "Bạn nắm chắc bản chất, xử lý tốt ca biên, chống tràn và quy trình công cụ C nhúng.",
        "Strong grasp of fundamentals, boundary cases, overflow safety, and embedded C tooling."
      )
    };
  }
  if (tier === "solid") {
    return {
      cls: "tier-solid",
      title: t("Khá chắc (75–89%)", "Solid Foundation (75–89%)"),
      desc: t(
        "Cốt lõi đã ổn — hãy rà lại các câu sai/ca biên bên dưới để đạt mức vững chắc.",
        "Core concepts are solid — review the missed edge cases below to reach mastery."
      )
    };
  }
  if (tier === "review") {
    return {
      cls: "tier-review",
      title: t("Cần củng cố (< 75%)", "Needs Review (< 75%)"),
      desc: t(
        "Một số bẫy kinh điển hoặc quy ước biên chưa chắc — bấm vào các lỗ hổng bên dưới để ôn đúng bước bài học.",
        "Several classic traps need reinforcement — click any weak topic below to jump straight to that lesson step."
      )
    };
  }
  return {
    cls: "tier-pending",
    title: t("Chưa bắt đầu đánh giá", "Assessment Not Started"),
    desc: t(
      "Làm lần lượt trắc nghiệm, điền ngắn và điền code để hệ thống chấm điểm và chỉ ra lỗ hổng kiến thức.",
      "Work through MCQs, short answers, and code blanks to get your mastery score and weak-spot breakdown."
    )
  };
}

function renderCodeTemplateWithBlanks(item, savedValues, blankResults, key) {
  const markers = item.blanks.map((_, idx) => `@@BLANK_${idx}_SLOT@@`);
  let templateWithMarkers = item.template;
  item.blanks.forEach((_, idx) => {
    templateWithMarkers = templateWithMarkers.replace(`{{${idx}}}`, markers[idx]);
  });

  let html = highlightC(templateWithMarkers);
  item.blanks.forEach((blank, idx) => {
    const val = savedValues[idx] ?? "";
    const status = blankResults[idx];
    const stateCls =
      status === true ? " blank-ok" : status === false ? " blank-err" : "";
    const widthCh = Math.max(blank.width || 10, 6);
    const inputHtml = `<input type="text" class="code-blank-input${stateCls}" data-code-key="${escHtml(key)}" data-blank-idx="${idx}" value="${escHtml(val)}" placeholder="${escHtml(blank.placeholder || "...")}" style="width:${widthCh}ch" autocomplete="off" spellcheck="false" aria-label="Code blank ${idx + 1}" />`;
    html = html.replace(markers[idx], inputHtml);
  });

  return html;
}

function buildCanonicalCode(item) {
  let out = item.template;
  item.blanks.forEach((blank, idx) => {
    out = out.replace(`{{${idx}}}`, blank.canonical);
  });
  return out;
}

export function buildPracticeReportMarkdown(deck, answersMap, lang, t) {
  const summary = computeDeckScore(deck, answersMap);
  const tier = tierInfo(summary.tier, t);
  const lines = [
    `# ${t("Báo cáo đánh giá", "Assessment Report")} — ${pick(deck.title, lang)}`,
    `- ${t("Thư mục học liệu", "Source folder")}: \`${deck.folder}\``,
    `- ${t("Điểm số", "Score")}: **${summary.earned} / ${summary.total}** (${summary.pct}%) — ${tier.title}`,
    `- ${t("Hoàn thành", "Completed")}: ${summary.attempted}/${summary.itemCount} (${summary.correctCount} ${t("đúng hoàn toàn", "fully correct")})`,
    ""
  ];

  if (summary.weakItems.length) {
    lines.push(`## ${t("Lỗ hổng cần ôn lại", "Topics to Review")}`);
    summary.weakItems.forEach((item) => {
      lines.push(`- **${pick(item.topic, lang)}** (\`${item.id}\`)`);
    });
    lines.push("");
  }

  lines.push(`## ${t("Chi tiết từng câu", "Item Breakdown")}`);
  deck.items.forEach((item, idx) => {
    const key = `${deck.id}:${item.id}`;
    const res = evaluatePracticeItem(item, answersMap[key]);
    const icon = !res.attempted ? "⬜" : res.correct ? "✅" : "❌";
    lines.push(
      `${idx + 1}. ${icon} [${pick(item.topic, lang)}] — ${res.earnedPoints}/${item.points} ${t("điểm", "pts")}`
    );
  });

  return lines.join("\n");
}

export function renderPracticeArena(
  containerEl,
  {
    decks,
    activeDeckId,
    activeFilter,
    answersMap,
    lang,
    t,
    onSelectDeck,
    onSelectFilter,
    onAnswerMcq,
    onUpdateShort,
    onSubmitShort,
    onUpdateCodeBlank,
    onSubmitCode,
    onResetDeck,
    onCopyReport,
    onJumpReview
  }
) {
  const deck = decks.find((d) => d.id === activeDeckId) || decks[0];
  const score = computeDeckScore(deck, answersMap);
  const tier = tierInfo(score.tier, t);

  const deckTabsHtml = decks
    .map((d) => {
      const ds = computeDeckScore(d, answersMap);
      const isActive = d.id === deck.id;
      return `
        <button type="button" class="practice-deck-tab${isActive ? " active" : ""}" data-deck-id="${escHtml(d.id)}">
          <div class="deck-tab-top">
            <span class="deck-tab-badge">${escHtml(pick(d.badge, lang))}</span>
            <span class="deck-tab-score">${ds.earned}/${ds.total} ${t("điểm", "pts")}</span>
          </div>
          <div class="deck-tab-title">${escHtml(pick(d.title, lang))}</div>
          <div class="deck-tab-folder">${escHtml(d.folder)}</div>
        </button>`;
    })
    .join("");

  const counts = {
    all: deck.items.length,
    mcq: deck.items.filter((i) => i.type === "mcq").length,
    short: deck.items.filter((i) => i.type === "short").length,
    code: deck.items.filter((i) => i.type === "code").length
  };

  const filterDefs = [
    { id: "all", label: t("Tất cả", "All") },
    { id: "mcq", label: t("Trắc nghiệm", "MCQ") },
    { id: "short", label: t("Điền ngắn", "Short Answer") },
    { id: "code", label: t("Điền code thực chiến", "Fill-in Code") }
  ];

  const filtersHtml = filterDefs
    .map(
      (f) => `
      <button type="button" class="practice-filter-pill${activeFilter === f.id ? " active" : ""}" data-filter="${f.id}">
        ${escHtml(f.label)} <span class="filter-count">${counts[f.id]}</span>
      </button>`
    )
    .join("");

  const weakHtml = score.weakItems.length
    ? `
      <div class="practice-weak-box">
        <div class="practice-weak-title">${t("Lỗ hổng kiến thức cần ôn lại (bấm để nhảy về đúng bước bài học):", "Weak spots to review (click to jump to that lesson step):")}</div>
        <div class="practice-weak-list">
          ${score.weakItems
            .map(
              (item) => `
            <button type="button" class="weak-jump-btn" data-lesson-id="${escHtml(item.reviewLink.lessonId)}" data-step-index="${item.reviewLink.stepIndex}">
              <span>${escHtml(pick(item.topic, lang))}</span>
              <span aria-hidden="true">↗</span>
            </button>`
            )
            .join("")}
        </div>
      </div>`
    : "";

  const visibleItems =
    activeFilter === "all"
      ? deck.items
      : deck.items.filter((item) => item.type === activeFilter);

  const itemsHtml = visibleItems
    .map((item) => {
      const globalIdx = deck.items.indexOf(item) + 1;
      const key = `${deck.id}:${item.id}`;
      const saved = answersMap[key];
      const res = evaluatePracticeItem(item, saved);
      const diff = difficultyBadge(item.difficulty, t);
      const typeInfo = typeBadge(item.type, t);
      const statusCls = !res.attempted
        ? ""
        : res.correct
          ? " card-correct"
          : " card-wrong";

      let bodyHtml = "";

      if (item.codeSnippet) {
        bodyHtml += `<pre class="practice-snippet"><code>${highlightC(item.codeSnippet)}</code></pre>`;
      }

      if (item.type === "mcq") {
        const picked = Number.isInteger(saved) ? saved : undefined;
        bodyHtml += `
          <div class="practice-mcq-options">
            ${item.options
              .map((opt, oi) => {
                let cls = "practice-opt-btn";
                if (picked !== undefined) {
                  if (oi === item.correctIndex) cls += " correct";
                  else if (oi === picked) cls += " wrong";
                }
                const letter = String.fromCharCode(65 + oi);
                return `
                  <button type="button" class="${cls}" data-mcq-key="${escHtml(key)}" data-oi="${oi}">
                    <span class="opt-letter">${letter}</span>
                    <span class="opt-text">${formatInlineMd(pick(opt, lang))}</span>
                  </button>`;
              })
              .join("")}
          </div>`;
      } else if (item.type === "short") {
        const val = typeof saved === "object" && saved !== null ? saved.value || "" : "";
        bodyHtml += `
          <div class="practice-short-row">
            <input
              type="text"
              class="practice-short-input${res.attempted ? (res.correct ? " input-ok" : " input-err") : ""}"
              data-short-key="${escHtml(key)}"
              value="${escHtml(val)}"
              placeholder="${escHtml(pick(item.placeholder, lang))}"
              autocomplete="off"
              spellcheck="false"
            />
            <button type="button" class="btn-primary practice-check-btn" data-check-short="${escHtml(key)}">
              ${t("Kiểm tra", "Check")}
            </button>
          </div>`;
      } else if (item.type === "code") {
        const vals = Array.isArray(saved?.values) ? saved.values : [];
        const blankResults = res.blankResults || [];
        bodyHtml += `
          <div class="practice-code-box">
            <div class="practice-code-header">
              <span>${escHtml(item.codeLang)}</span>
              <span class="practice-blank-hint">${t("Điền trực tiếp vào các ô trống", "Fill in the blanks inline")}</span>
            </div>
            <pre class="practice-code-pre"><code>${renderCodeTemplateWithBlanks(item, vals, blankResults, key)}</code></pre>
          </div>
          <div class="practice-code-actions">
            <button type="button" class="btn-primary practice-check-btn" data-check-code="${escHtml(key)}">
              ${t("Kiểm tra code", "Check code")}
            </button>
            ${
              res.attempted
                ? `<span class="code-score-chip ${res.correct ? "chip-ok" : "chip-warn"}">
                    ${res.passedCount}/${res.totalBlanks} ${t("ô đúng", "blanks correct")} (+${res.earnedPoints}/${item.points} ${t("điểm", "pts")})
                   </span>`
                : ""
            }
          </div>`;
      }

      const extrasHtml = [];
      if (item.hint) {
        extrasHtml.push(
          `<details class="practice-disclosure"><summary>${t("Gợi ý tư duy", "Hint")}</summary><p>${formatInlineMd(pick(item.hint, lang))}</p></details>`
        );
      }
      if (item.type === "short" && item.sampleAnswer) {
        extrasHtml.push(
          `<details class="practice-disclosure"><summary>${t("Xem đáp án chuẩn", "Reference answer")}</summary><pre class="practice-ref-code"><code>${escHtml(item.sampleAnswer)}</code></pre></details>`
        );
      }
      if (item.type === "code") {
        extrasHtml.push(
          `<details class="practice-disclosure"><summary>${t("Xem lời giải đầy đủ", "Full reference solution")}</summary><pre class="practice-ref-code"><code>${highlightC(buildCanonicalCode(item))}</code></pre></details>`
        );
      }

      const feedbackHtml = res.attempted
        ? `
          <div class="practice-feedback ${res.correct ? "fb-ok" : "fb-err"}">
            <div class="fb-head">
              ${
                res.correct
                  ? `✓ ${t("Chính xác!", "Correct!")} (+${res.earnedPoints}/${item.points} ${t("điểm", "pts")})`
                  : `✗ ${t("Chưa chính xác", "Not quite right")} (${res.earnedPoints}/${item.points} ${t("điểm", "pts")})`
              }
            </div>
            <p class="fb-explain">${formatInlineMd(pick(item.explain, lang))}</p>
          </div>`
        : "";

      return `
        <article class="practice-card${statusCls}" data-item-id="${escHtml(item.id)}">
          <div class="practice-card-head">
            <div class="practice-card-badges">
              <span class="p-num">#${String(globalIdx).padStart(2, "0")}</span>
              <span class="p-badge ${typeInfo.cls}">${escHtml(typeInfo.label)}</span>
              <span class="p-badge ${diff.cls}">${escHtml(diff.label)}</span>
              <span class="p-topic">${escHtml(pick(item.topic, lang))}</span>
            </div>
            <span class="p-points">${item.points} ${t("điểm", "pts")}</span>
          </div>
          <div class="practice-prompt">${formatInlineMd(pick(item.prompt, lang))}</div>
          ${bodyHtml}
          ${feedbackHtml}
          ${extrasHtml.length ? `<div class="practice-extras">${extrasHtml.join("")}</div>` : ""}
        </article>`;
    })
    .join("");

  containerEl.innerHTML = `
    <div class="practice-shell">
      <header class="practice-hero">
        <div>
          <div class="practice-eyebrow">${t("BỘ LUYỆN TẬP & ĐÁNH GIÁ ĐỘ CHẮC KIẾN THỨC", "PRACTICE & MASTERY ASSESSMENT SUITE")}</div>
          <h1 class="practice-title">${escHtml(pick(deck.title, lang))}</h1>
          <p class="practice-subtitle">${escHtml(pick(deck.subtitle, lang))}</p>
        </div>
        <div class="practice-hero-actions">
          <button type="button" class="btn-secondary" id="btn-practice-copy">${t("Sao chép báo cáo (.md)", "Copy report (.md)")}</button>
          <button type="button" class="btn-secondary" id="btn-practice-reset">${t("Làm lại bộ này", "Reset deck")}</button>
        </div>
      </header>

      <div class="practice-deck-tabs" role="tablist" aria-label="${t("Chọn bộ luyện tập", "Select practice deck")}">
        ${deckTabsHtml}
      </div>

      <section class="practice-score-card ${tier.cls}">
        <div class="score-main">
          <div class="score-kpi">
            <span class="score-big">${score.pct}%</span>
            <span class="score-sub">${score.earned} / ${score.total} ${t("điểm", "pts")} · ${score.attempted}/${score.itemCount} ${t("câu đã làm", "attempted")}</span>
          </div>
          <div class="score-tier">
            <div class="score-tier-title">${escHtml(tier.title)}</div>
            <div class="score-tier-desc">${escHtml(tier.desc)}</div>
          </div>
        </div>
        <div class="score-bar-track">
          <div class="score-bar-fill" style="width:${score.pct}%"></div>
        </div>
        ${weakHtml}
      </section>

      <div class="practice-filters" role="group" aria-label="${t("Lọc dạng bài", "Filter exercise type")}">
        ${filtersHtml}
      </div>

      <div class="practice-list">
        ${itemsHtml}
      </div>
    </div>
  `;

  // Bind deck tabs
  containerEl.querySelectorAll(".practice-deck-tab").forEach((btn) => {
    btn.addEventListener("click", () => onSelectDeck(btn.dataset.deckId));
  });

  // Bind filters
  containerEl.querySelectorAll(".practice-filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => onSelectFilter(btn.dataset.filter));
  });

  // Bind MCQ buttons
  containerEl.querySelectorAll(".practice-opt-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      onAnswerMcq(btn.dataset.mcqKey, Number(btn.dataset.oi));
    });
  });

  // Bind Short Answer inputs & submit
  containerEl.querySelectorAll(".practice-short-input").forEach((inp) => {
    inp.addEventListener("input", () => {
      onUpdateShort(inp.dataset.shortKey, inp.value);
    });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        onSubmitShort(inp.dataset.shortKey, inp.value);
      }
    });
  });

  containerEl.querySelectorAll("[data-check-short]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.checkShort;
      const inp = containerEl.querySelector(`.practice-short-input[data-short-key="${CSS.escape(key)}"]`);
      onSubmitShort(key, inp ? inp.value : "");
    });
  });

  // Bind Code Blank inputs & submit
  containerEl.querySelectorAll(".code-blank-input").forEach((inp) => {
    inp.addEventListener("input", () => {
      onUpdateCodeBlank(inp.dataset.codeKey, Number(inp.dataset.blankIdx), inp.value);
    });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        onSubmitCode(inp.dataset.codeKey);
      }
    });
  });

  containerEl.querySelectorAll("[data-check-code]").forEach((btn) => {
    btn.addEventListener("click", () => {
      onSubmitCode(btn.dataset.checkCode);
    });
  });

  // Bind Weak-spot jump buttons
  containerEl.querySelectorAll(".weak-jump-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      onJumpReview(btn.dataset.lessonId, Number(btn.dataset.stepIndex));
    });
  });

  // Bind Copy Report & Reset
  containerEl.querySelector("#btn-practice-copy")?.addEventListener("click", () => onCopyReport(deck));
  containerEl.querySelector("#btn-practice-reset")?.addEventListener("click", () => onResetDeck(deck));
}
