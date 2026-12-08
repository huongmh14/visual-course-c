import { escHtml, formatInlineMd, highlightC } from "../core/formatters.js";
import {
  computeDeckScore,
  computeUnitScore,
  evaluatePracticeItem,
  getUnitItems
} from "../content/practice-decks.js";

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
        "Một số bẫy kinh điển hoặc quy ước biên chưa chắc — bấm vào lỗ hổng để ôn đúng bước bài học.",
        "Several classic traps need reinforcement — click any weak spot to jump straight to that lesson step."
      )
    };
  }
  return {
    cls: "tier-pending",
    title: t("Chưa bắt đầu đánh giá", "Assessment Not Started"),
    desc: t(
      "Hoàn thành từng bài luyện nhỏ theo lộ trình bên trái để hệ thống đánh giá độ chắc kiến thức.",
      "Work through each focused practice unit in the left outline to measure your mastery."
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
    `- ${t("Điểm tổng bộ", "Deck score")}: **${summary.earned} / ${summary.total}** (${summary.pct}%) — ${tier.title}`,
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

  for (const unit of deck.units) {
    const uScore = computeUnitScore(deck, unit, answersMap);
    lines.push(`## ${unit.code} — ${pick(unit.title, lang)} (${uScore.earned}/${uScore.total} ${t("điểm", "pts")})`);
    getUnitItems(deck, unit).forEach((item, idx) => {
      const key = `${deck.id}:${item.id}`;
      const res = evaluatePracticeItem(item, answersMap[key]);
      const icon = !res.attempted ? "⬜" : res.correct ? "✅" : "❌";
      lines.push(
        `${idx + 1}. ${icon} [${pick(item.topic, lang)}] — ${res.earnedPoints}/${item.points} ${t("điểm", "pts")}`
      );
    });
    lines.push("");
  }

  return lines.join("\n");
}

function renderExerciseCard(item, idxInUnit, deck, answersMap, lang, t) {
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
          <span class="p-num">${t("Câu", "Q")} ${idxInUnit + 1}</span>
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
}

export function renderPracticeArena(
  containerEl,
  {
    decks,
    activeDeckId,
    activeUnitId,
    answersMap,
    lang,
    t,
    onSelectUnit,
    onAnswerMcq,
    onUpdateShort,
    onSubmitShort,
    onUpdateCodeBlank,
    onSubmitCode,
    onResetUnit,
    onResetDeck,
    onCopyReport,
    onJumpReview
  }
) {
  const deck = decks.find((d) => d.id === activeDeckId) || decks[0];
  const unit = deck.units.find((u) => u.id === activeUnitId) || deck.units[0];
  const unitItems = getUnitItems(deck, unit);
  const deckScore = computeDeckScore(deck, answersMap);
  const unitScore = computeUnitScore(deck, unit, answersMap);
  const tier = tierInfo(deckScore.tier, t);

  // Compute global totals across all practice decks
  const allUnitsCount = decks.reduce((acc, d) => acc + d.units.length, 0);
  let totalEarnedAll = 0;
  let totalPointsAll = 0;
  let masteredUnits = 0;
  decks.forEach((d) => {
    const ds = computeDeckScore(d, answersMap);
    totalEarnedAll += ds.earned;
    totalPointsAll += ds.total;
    d.units.forEach((u) => {
      const us = computeUnitScore(d, u, answersMap);
      if (us.attempted === us.itemCount && us.pct >= 90) masteredUnits += 1;
    });
  });
  const globalPct = totalPointsAll > 0 ? Math.round((totalEarnedAll / totalPointsAll) * 100) : 0;

  // Build Left Sidebar Tree (mirrors Course Outline)
  const treeHtml = decks
    .map((d) => {
      const ds = computeDeckScore(d, answersMap);
      const unitsHtml = d.units
        .map((u) => {
          const us = computeUnitScore(d, u, answersMap);
          const isActive = d.id === deck.id && u.id === unit.id;
          const isMastered = us.attempted === us.itemCount && us.pct >= 90;
          const statusIcon = isMastered ? "✓" : us.attempted > 0 ? "●" : "";
          return `
            <button
              type="button"
              class="p-tree-unit${isActive ? " active" : ""}${isMastered ? " mastered" : ""}"
              data-select-deck="${escHtml(d.id)}"
              data-select-unit="${escHtml(u.id)}"
            >
              <span class="p-tree-code">${escHtml(u.code)}</span>
              <span class="p-tree-title">${escHtml(pick(u.title, lang))}</span>
              <span class="p-tree-meta">${statusIcon ? `<span class="p-tree-status">${statusIcon}</span>` : ""}${us.earned}/${us.total}</span>
            </button>`;
        })
        .join("");

      return `
        <div class="p-tree-group">
          <div class="p-tree-group-head">
            <div>
              <div class="p-tree-deck-badge">${escHtml(pick(d.badge, lang))} · ${escHtml(d.folder)}</div>
              <div class="p-tree-deck-title">${escHtml(pick(d.title, lang))}</div>
            </div>
            <span class="p-tree-deck-score">${ds.pct}%</span>
          </div>
          <div class="p-tree-units">${unitsHtml}</div>
        </div>`;
    })
    .join("");

  // Unit Stepper Bar inside current deck
  const stepperHtml = deck.units
    .map((u) => {
      const us = computeUnitScore(deck, u, answersMap);
      const isActive = u.id === unit.id;
      const isMastered = us.attempted === us.itemCount && us.pct >= 90;
      return `
        <button
          type="button"
          class="p-step-pill${isActive ? " active" : ""}${isMastered ? " mastered" : ""}"
          data-select-deck="${escHtml(deck.id)}"
          data-select-unit="${escHtml(u.id)}"
        >
          <span class="p-step-code">${escHtml(u.code)}</span>
          <span class="p-step-label">${escHtml(pick(u.title, lang))}</span>
        </button>`;
    })
    .join("");

  // Knowledge Chain Strip (Prereq -> Current -> Leads to)
  const prevChainHtml = unit.chain?.prev
    ? `<button type="button" class="chain-node chain-link" data-select-deck="${escHtml(unit.chain.prev.deckId)}" data-select-unit="${escHtml(unit.chain.prev.unitId)}">← ${escHtml(pick(unit.chain.prev.label, lang))}</button>`
    : `<span class="chain-node chain-muted">${t("Điểm bắt đầu lộ trình", "Roadmap start")}</span>`;

  const nextChainHtml = unit.chain?.next
    ? `<button type="button" class="chain-node chain-link" data-select-deck="${escHtml(unit.chain.next.deckId)}" data-select-unit="${escHtml(unit.chain.next.unitId)}">${escHtml(pick(unit.chain.next.label, lang))} →</button>`
    : `<span class="chain-node chain-muted">${t("Hoàn thành cụm Bài 01–02", "Completed Lessons 01–02")}</span>`;

  // Knowledge Connections Card (Right Sidebar)
  const connectionsHtml = (unit.connections || [])
    .map((conn) => {
      if (conn.kind === "practice") {
        return `
          <button
            type="button"
            class="related-link-btn p-conn-btn p-conn-practice"
            data-select-deck="${escHtml(conn.targetDeckId)}"
            data-select-unit="${escHtml(conn.targetUnitId)}"
          >
            <span class="related-link-top">
              <span class="related-link-badge">${escHtml(pick(conn.badge, lang))}</span>
              <span class="related-link-arrow" aria-hidden="true">⇄</span>
            </span>
            <span class="related-link-title">${escHtml(pick(conn.title, lang))}</span>
            <span class="related-link-why">${escHtml(pick(conn.why, lang))}</span>
          </button>`;
      }
      return `
        <button
          type="button"
          class="related-link-btn p-conn-btn"
          data-lesson-id="${escHtml(conn.lessonId)}"
          data-step-index="${conn.stepIndex}"
        >
          <span class="related-link-top">
            <span class="related-link-badge">${escHtml(pick(conn.badge, lang))}</span>
            <span class="related-link-arrow" aria-hidden="true">↗</span>
          </span>
          <span class="related-link-title">${escHtml(pick(conn.title, lang))}</span>
          <span class="related-link-why">${escHtml(pick(conn.why, lang))}</span>
        </button>`;
    })
    .join("");

  const weakHtml = deckScore.weakItems.length
    ? `
      <div class="practice-weak-box">
        <div class="practice-weak-title">${t("Lỗ hổng cần ôn lại:", "Weak spots to review:")}</div>
        <div class="practice-weak-list">
          ${deckScore.weakItems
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

  const exercisesHtml = unitItems
    .map((item, idx) => renderExerciseCard(item, idx, deck, answersMap, lang, t))
    .join("");

  containerEl.innerHTML = `
    <div class="practice-workspace">
      <!-- Left Sidebar: Practice Roadmap Tree -->
      <aside class="practice-sidebar-left" aria-label="${t("Lộ trình luyện tập", "Practice outline")}">
        <div class="sidebar-header">
          <div class="sidebar-title">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>
            <span>${t("Lộ trình luyện tập", "Practice outline")}</span>
          </div>
          <span class="sidebar-count">${allUnitsCount} ${t("bài", "units")}</span>
        </div>

        <div class="practice-tree">
          ${treeHtml}
        </div>

        <div class="practice-global-progress">
          <div class="p-prog-row">
            <span>${t("TỔNG TIẾN ĐỘ", "OVERALL MASTERY")}</span>
            <strong>${globalPct}% (${masteredUnits}/${allUnitsCount})</strong>
          </div>
          <div class="score-bar-track">
            <div class="score-bar-fill" style="width:${globalPct}%"></div>
          </div>
        </div>
      </aside>

      <!-- Center Stage: Focused Practice Unit -->
      <main class="practice-main">
        <header class="practice-unit-header">
          <div class="lesson-breadcrumb">${escHtml(pick(deck.badge, lang))} · ${escHtml(pick(deck.title, lang))} · <code>${escHtml(deck.folder)}</code></div>
          <div class="lesson-title-row">
            <h1 class="practice-title">${escHtml(unit.code)} — ${escHtml(pick(unit.title, lang))}</h1>
            <div class="lesson-pills">
              <span class="meta-pill pill-amber">${unitItems.length} ${t("bài tập", "exercises")}</span>
              <span class="meta-pill pill-green">${unitScore.earned}/${unitScore.total} ${t("điểm", "pts")}</span>
            </div>
          </div>
          <p class="practice-subtitle">${escHtml(pick(unit.goal, lang))}</p>
        </header>

        <!-- Unit Stepper Bar -->
        <nav class="p-stepper-track" aria-label="${t("Các bài luyện trong chương", "Units in this lesson")}">
          ${stepperHtml}
        </nav>

        <!-- Knowledge Chain Strip -->
        <div class="p-chain-strip" aria-label="${t("Chuỗi kết nối kiến thức", "Knowledge chain")}">
          <span class="chain-label">${t("MẠCH KIẾN THỨC:", "KNOWLEDGE FLOW:")}</span>
          ${prevChainHtml}
          <span class="chain-arrow" aria-hidden="true">→</span>
          <span class="chain-node chain-current">${escHtml(unit.code)} ${escHtml(pick(unit.title, lang))}</span>
          <span class="chain-arrow" aria-hidden="true">→</span>
          ${nextChainHtml}
        </div>

        <!-- Focused Unit Exercises -->
        <div class="practice-list">
          ${exercisesHtml}
        </div>

        <!-- Bottom Prev / Next Unit Navigation -->
        <div class="p-unit-nav">
          ${
            unit.chain?.prev
              ? `<button type="button" class="btn-secondary" data-select-deck="${escHtml(unit.chain.prev.deckId)}" data-select-unit="${escHtml(unit.chain.prev.unitId)}">← ${escHtml(pick(unit.chain.prev.label, lang))}</button>`
              : `<button type="button" class="btn-secondary" disabled>← ${t("Đầu lộ trình", "Start")}</button>`
          }
          ${
            unit.chain?.next
              ? `<button type="button" class="btn-primary" data-select-deck="${escHtml(unit.chain.next.deckId)}" data-select-unit="${escHtml(unit.chain.next.unitId)}">${escHtml(pick(unit.chain.next.label, lang))} →</button>`
              : `<button type="button" class="btn-primary" disabled>${t("Cuối lộ trình hiện tại", "End of current path")}</button>`
          }
        </div>
      </main>

      <!-- Right Sidebar: Mastery Assessment + Knowledge Connections -->
      <aside class="practice-sidebar-right" aria-label="${t("Đánh giá và kết nối kiến thức", "Mastery and knowledge connections")}">
        <section class="practice-score-card ${tier.cls}">
          <div class="learn-header">${t("ĐÁNH GIÁ ĐỘ CHẮC", "MASTERY SCORE")} · ${escHtml(pick(deck.badge, lang))}</div>
          <div class="score-kpi-row">
            <span class="score-big">${deckScore.pct}%</span>
            <div class="score-kpi-meta">
              <strong>${deckScore.earned} / ${deckScore.total} ${t("điểm", "pts")}</strong>
              <span>${deckScore.attempted}/${deckScore.itemCount} ${t("câu đã làm", "attempted")}</span>
            </div>
          </div>
          <div class="score-bar-track">
            <div class="score-bar-fill" style="width:${deckScore.pct}%"></div>
          </div>
          <div class="score-tier-title">${escHtml(tier.title)}</div>
          <div class="score-tier-desc">${escHtml(tier.desc)}</div>
          ${weakHtml}
          <div class="practice-side-actions">
            <button type="button" class="btn-secondary" id="btn-practice-copy">${t("Chép báo cáo (.md)", "Copy report (.md)")}</button>
            <button type="button" class="btn-secondary" id="btn-practice-reset-unit">${t("Làm lại bài", "Reset unit")}</button>
            <button type="button" class="btn-secondary" id="btn-practice-reset-deck">${t("Làm lại chương", "Reset deck")}</button>
          </div>
        </section>

        <section class="learn-card related-card">
          <div class="learn-header">${t("KẾT NỐI KIẾN THỨC", "KNOWLEDGE CONNECTIONS")}</div>
          <div class="related-list">
            ${connectionsHtml}
          </div>
        </section>
      </aside>
    </div>
  `;

  // Bind unit selection (left tree, stepper, chain strip, prev/next, practice cross-links)
  containerEl.querySelectorAll("[data-select-deck][data-select-unit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      onSelectUnit(btn.dataset.selectDeck, btn.dataset.selectUnit);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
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

  // Bind Lesson jump buttons (weak spots & theory connections)
  containerEl.querySelectorAll("[data-lesson-id][data-step-index]").forEach((btn) => {
    btn.addEventListener("click", () => {
      onJumpReview(btn.dataset.lessonId, Number(btn.dataset.stepIndex));
    });
  });

  // Bind Copy & Reset actions
  containerEl.querySelector("#btn-practice-copy")?.addEventListener("click", () => onCopyReport(deck));
  containerEl.querySelector("#btn-practice-reset-unit")?.addEventListener("click", () => onResetUnit(deck, unit));
  containerEl.querySelector("#btn-practice-reset-deck")?.addEventListener("click", () => onResetDeck(deck));
}
