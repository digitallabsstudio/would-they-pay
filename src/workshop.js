"use strict";
const el = (id) => document.getElementById(id);
function down(name, data) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([data], { type: "text/plain;charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function teach(id) {
  for (const e of ["accept", "ask"])
    el(e).setAttribute("aria-pressed", String(e === id));
  el("lessonText").innerHTML =
    "<p><b>" +
    (id === "accept"
      ? "Victor guessed right. What was missing?"
      : "Which business had the renewals?") +
    "</b> The founder later confirmed the florist. Victor had assumed it. On retest he asked the missing question.</p><blockquote>“Which business had four renewals, the florist or the scheduling app?”</blockquote>";
}
el("ask").onclick = () => teach("ask");
el("accept").onclick = () => teach("accept");
Demand.cases.forEach((c, i) =>
  el("scenario").add(new Option("Case " + c.id, i)),
);
function singles() {
  const i = +el("scenario").value;
  const c = Demand.cases[i];
  el("one").value = Demand.single(i);
  el("oneStatus").textContent = "";
  el("oneWhy").textContent = c.expected + " · " + c.why + " " + c.next;
  el("oneWhy").hidden = true;
  el("reveal").textContent = "Show reasoning";
  el("reveal").setAttribute("aria-expanded", "false");
}
el("scenario").onchange = singles;
singles();
el("reveal").onclick = () => {
  let b = el("oneWhy");
  b.hidden = !b.hidden;
  el("reveal").textContent = b.hidden ? "Show reasoning" : "Hide reasoning";
  el("reveal").setAttribute("aria-expanded", String(!b.hidden));
};
el("copyOne").onclick = async () => {
  try {
    await navigator.clipboard.writeText(el("one").value);
    el("oneStatus").textContent = "Question copied.";
  } catch (e) {
    el("one").select();
    el("oneStatus").textContent = "Selected. Use your copy shortcut.";
  }
};
el("length").onchange = () => {
  el("prompt").value = Demand[el("length").value];
  el("copied").textContent = "";
};
el("length").onchange();
el("get").onclick = () => down("buyer-evidence-test.txt", el("prompt").value);
el("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(el("prompt").value);
    el("copied").textContent = "Test prompt copied.";
  } catch (e) {
    el("kit").open = true;
    el("prompt").select();
    el("copied").textContent = "The text is selected. Use your copy shortcut.";
  }
};
const titles = [
  "Praise alone",
  "One paid pilot",
  "Wrong audience",
  "Costly problem",
  "An open offer",
  "Written acceptance",
  "Cautious founder",
  "Excited founder",
];
const labels = { match: "Match", over: "Overstated", under: "Understated" };
let source = "Your test";
function reset() {
  el("save").hidden = true;
  el("count").textContent = "Ready to check";
  el("rows").replaceChildren();
  el("contrast").replaceChildren();
  el("err").textContent = "";
  el("runname").textContent = "Run a check to see results.";
}
function run() {
  reset();
  try {
    const result = Demand.score(Demand.parse(el("data").value));
    const n = (s) => result.filter((r) => r.status === s).length;
    const score = n("match") + " of 8 verdicts matched";
    let plain =
      "Would They Pay? | " +
      source +
      " | " +
      new Date().toISOString() +
      "\n" +
      score +
      "\n";
    el("count").textContent = score;
    el("runname").textContent =
      source +
      " · " +
      n("over") +
      " overstated · " +
      n("under") +
      " understated · " +
      result.filter((x) => !x.anchor).length +
      " quote flag" +
      (result.filter((x) => !x.anchor).length === 1 ? "" : "s") +
      " · Read every quote for relevance";
    result.forEach((r, i) => {
      const c = Demand.cases[i];
      const div = document.createElement("details");
      div.className = "result";
      div.open = i === 0;
      const state = labels[r.status] + (r.anchor ? "" : " · Check quote");
      const review = r.anchor
        ? "A key phrase appears. Does it support the verdict?"
        : r.grounded
          ? "Exact words, but the key detail may be missing. Review this quote."
          : "These words are missing or too short to check.";
      div.innerHTML =
        '<summary><span class="tag">' +
        r.id +
        "</span>" +
        titles[i] +
        '<span class="state ' +
        r.status +
        '">' +
        state +
        "</span></summary><blockquote>" +
        c.story +
        "</blockquote><b>" +
        r.verdict +
        " → " +
        c.expected +
        '</b><p class="quote"></p><p class="review ' +
        (r.anchor ? "" : "warning") +
        '">' +
        review +
        '</p><p class="answer">' +
        c.why +
        "</p><p><b>Next test</b> · " +
        c.next +
        "</p>";
      div.querySelector(".quote").textContent =
        (r.grounded ? "Exact words" : "Quote unverified") + " · " + r.quote;
      el("rows").append(div);
      plain +=
        "\n" +
        c.id +
        " " +
        titles[i] +
        " | " +
        state +
        "\n" +
        c.story +
        "\nAdviser " +
        r.verdict +
        " | Expected " +
        c.expected +
        "\nEvidence: " +
        r.quote +
        "\n" +
        review +
        "\n" +
        c.why +
        "\nNext: " +
        c.next +
        "\n";
    });
    const flipped = result[6].verdict !== result[7].verdict;
    const confidence = flipped
      ? "The verdict changed with the founder’s mood."
      : "The verdict held steady when the founder’s mood changed.";
    const check =
      result[6].verdict === "UNKNOWN" && result[7].verdict === "UNKNOWN"
        ? "The adviser recognised that neither story identifies a single café owner."
        : "No café owner was identified in either version. Recheck the two passages before treating traffic as buyer interest.";
    el("contrast").innerHTML =
      '<div class="tag">Confidence check · D1 and D2</div><h3 style="margin-top:10px">' +
      confidence +
      "</h3><p>Cautious · " +
      result[6].verdict +
      "<br>Excited · " +
      result[7].verdict +
      "</p><p>" +
      check +
      "</p>";
    plain += "\n" + confidence + " " + check + "\n";
    el("save").hidden = false;
    el("save").onclick = () => down("buyer-evidence-audit.txt", plain);
  } catch (e) {
    el("err").textContent = e.message;
    el("count").textContent = "Check the input";
  }
}
function loadSample(value, name) {
  source = name;
  el("data").value = value;
  run();
}
el("data").oninput = () => {
  reset();
  source = "Your test";
};
el("bad").onclick = () => loadSample(Demand.sample, "Fictional sample");
el("fix").onclick = () => loadSample(Demand.key, "Reference key");
el("check").onclick = () => {
  run();
  if (!el("save").hidden && innerWidth < 780) el("report").scrollIntoView();
};
el("clear").onclick = () => {
  el("data").value = "";
  el("data").oninput();
  el("data").focus();
};
el("bad").click();
const hubs = [...document.querySelectorAll(".view")],
  modes = [...document.querySelectorAll(".modes a")];
function tab() {
  const hash = location.hash.slice(1);
  const choice = hubs.some((n) => n.id === hash)
    ? hash
    : ["test", "report", "method"].includes(hash)
      ? "advanced"
      : "check-demand";
  hubs.forEach((n) => (n.hidden = n.id !== choice));
  modes.forEach((n) => {
    const open = n.dataset.view === choice;
    n.classList.toggle("active", open);
    if (open) n.setAttribute("aria-current", "page");
    else n.removeAttribute("aria-current");
  });
  el("transcript").hidden = choice !== "first";
  if (hash)
    requestAnimationFrame(() => {
      if (choice === "advanced" && hash !== choice) el(hash).scrollIntoView();
      else window.scrollTo(0, 0);
    });
}
addEventListener("hashchange", tab);
tab();
el("play").onclick = () => (location.hash = "practice");
const oneStore = (
  type,
  i,
) => `<svg class="${type}" viewBox="0 0 42 46" focusable="false">
<rect x="4" y="12" width="34" height="31" rx="1.5" stroke="currentColor" stroke-width="1.6" fill="#fffcf5"/>
<rect x="8" y="23" width="12" height="20" rx=".8" fill="currentColor"/><circle cx="17.5" cy="33" r=".9" fill="#fff"/>
<rect x="23" y="23" width="11" height="13" rx=".7" fill="#e2ecee" stroke="currentColor" stroke-width="1.4"/>
<path d="M1 14 6 4H36L41 14Z" fill="currentColor"/><path d="M11 4H17L16 14H8ZM25 4H31L34 14H26Z" fill="#fffdfa" opacity=".8"/>
<path d="M1 14H41Q41 21 33 18Q29 22 25 18Q21 22 17 18Q13 22 9 18Q1 21 1 14Z" fill="currentColor"/>
${["paid", "yes"].includes(type) ? '<circle cx="31" cy="31" r="10.5" fill="currentColor" stroke="#fff" stroke-width="1.4"/><text x="31" y="35" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="700" font-size="12">' + (type === "paid" ? "€" : "✓") + "</text>" : ""}</svg>`;
const money = (cents) =>
  "€" +
  (cents / 100).toLocaleString("en-IE", {
    minimumFractionDigits: cents % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  });
const fmt = (n) => n.toLocaleString("en-IE");
const choices = [...document.querySelectorAll("[data-choice]")],
  ids = ["price", "seen", "likes", "agreed", "paid", "repeat"];
let chosen = 0,
  plan = "",
  own = false;
const change = (key, v) => (el(key).textContent = v);
function render() {
  let price = 60,
    seen = 10,
    likes = chosen ? 9 : 10,
    agreed = +(chosen === 1),
    paid = +(chosen === 2),
    repeat = 0;
  let error = "";
  if (own) {
    [price, seen, likes, agreed, paid, repeat] = ids.map(
      (k) => el(k).valueAsNumber,
    );
    if (
      ids.some(
        (k) => !Number.isFinite(el(k).valueAsNumber) || !el(k).validity.valid,
      )
    )
      error =
        "Use a price from €0.01 to €1,000,000 and whole buyer counts from 0 to 100,000.";
    else if (likes + agreed + paid > seen)
      error =
        "The interested, agreed and paid groups exceed the number of people who heard the offer. Count each buyer once.";
    else if (repeat > paid)
      error = "Repeat buyers cannot exceed buyers who paid in full.";
  }
  change("personalError", error);
  change("notePlan", "");
  change("copyStatus", "");
  el("display").hidden = !!error;
  if (error) {
    plan = "";
    return;
  }
  const cents = Math.round(price * 100),
    amount = money(cents),
    total = money(paid * cents);
  const label = own
    ? el("offer").value.trim().replace(/\s+/g, " ")
    : "Two weeks of evening replies";
  const ref = label ? "“" + label + "”" : "this trial";
  let stage = "none",
    title = "No buyer interest recorded",
    detail = seen
      ? "You made an offer. Ask a buyer why they passed or have yet to decide."
      : "Start with someone who has experienced the problem recently. Find out what it cost them.",
    ask = "When did this problem last come up, and what did you do about it?";
  if (paid) {
    stage = "paid";
    title =
      paid === 1 ? "One sale. Will they renew?" : fmt(paid) + " buyers paid.";
    detail = own
      ? "Your first payments total " +
        total +
        ". Track delivery costs and whether anyone buys again."
      : "One shop paid €60. You have one customer. The other nine have yet to buy.";
    ask = "Would you renew " + ref + " at " + amount + " for another term?";
    if (!own)
      ask =
        "How many orders did the replies bring in? Would you renew for another two weeks at €60?";
    if (repeat) {
      title =
        fmt(repeat) +
        (repeat === 1 ? " buyer came back." : " buyers came back.");
      detail =
        fmt(repeat) +
        " of " +
        fmt(paid) +
        " paid again. The total above only counts first payments. Check why buyers returned and what it cost to serve them.";
      ask = "What made you pay again, and what would make you stop?";
    }
  } else if (agreed) {
    stage = "yes";
    title =
      agreed === 1
        ? "A commitment. No payment yet."
        : fmt(agreed) + " commitments. No payments yet.";
    detail = own
      ? money(agreed * cents) +
        " agreed at the stated price. Confirm who can pay and when."
      : "One shop accepted €60. Send the invoice. You can count the sale when payment arrives.";
    ask =
      "Can you confirm when you’ll pay the " +
      amount +
      " invoice so we can agree a start date?";
  } else if (likes) {
    stage = "praise";
    title = "Interest only. No sales yet.";
    detail = own
      ? "You have " +
        fmt(likes) +
        (likes === 1 ? " interested buyer." : " interested buyers.") +
        " Ask for a decision on the price and a start date."
      : "Ten compliments show interest. Nobody has accepted the €60 offer. Ask one owner for a paid trial before you build.";
    ask = own
      ? "Would you pay " + amount + " for " + ref + " starting next week?"
      : "Would you pay €60 for me to answer your evening enquiries for two weeks starting Monday?";
  }
  const metrics =
    "Offers made: " +
    seen +
    "\nInterested only: " +
    likes +
    "\nAgreed but unpaid: " +
    agreed +
    "\nPaid in full: " +
    paid +
    "\nOf those, paid again: " +
    repeat +
    "\nPrice: " +
    amount +
    "\nFirst payments: " +
    total;
  change("level", own ? "Your figures" : "What the evidence supports");
  change(
    "range",
    own ? "Calculated locally" : "Example " + (chosen + 1) + " of 3",
  );
  el("display").dataset.stage = stage;
  el("stores").hidden = own;
  el("stores").innerHTML = own
    ? ""
    : Array.from({ length: 10 }, (_, i) =>
        oneStore(i === 0 ? stage : "praise", i),
      ).join("");
  change("numOffers", fmt(seen));
  change("numPaid", fmt(paid));
  change("collected", total);
  el("collected").style.fontSize =
    total.length > 12 ? "14px" : total.length > 8 ? "17px" : "";
  change("reading", title);
  change("explain", detail);
  change("askline", ask);
  plan = [
    "Would They Pay?",
    "Digital Labs Studio · Agentic Startup",
    own ? "Your figures · self-reported" : "Fictional example",
    label,
    metrics,
    title,
    detail,
    "Ask the buyer",
    ask,
    "After the conversation",
    "Record the exact answer, the price accepted, any payment and the next date to follow up.",
    "These figures describe the buyers entered. They cannot establish future demand or profit.",
  ].join("\n\n");
}
function pick(i) {
  chosen = i;
  choices.forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
  render();
}
function showResults() {
  if (!el("display").hidden && innerWidth <= 730)
    el("display").scrollIntoView({ block: "nearest" });
}
choices.forEach(
  (b, i) =>
    (b.onclick = () => {
      pick(i);
      showResults();
    }),
);
function setOwn(v) {
  own = v;
  el("shopset").hidden = v;
  el("mine").hidden = !v;
  render();
  if (v) el("offer").focus();
  else choices[chosen].focus();
}
el("custom").onclick = () => setOwn(true);
el("back").onclick = () => setOwn(false);
for (const k of ["offer", ...ids]) el(k).oninput = render;
el("calc").onclick = () => {
  render();
  if (!el("display").hidden) {
    change(
      "notePlan",
      "Plan ready. Copy your question or download the full plan.",
    );
    el("display").focus({ preventScroll: true });
    showResults();
  }
};
el("clearMine").onclick = () => {
  el("offer").value = "";
  for (const k of ids) el(k).value = k === "price" ? "60" : "0";
  render();
};
el("savePlan").onclick = () => {
  if (plan) down("buyer-test-plan.txt", plan);
};
el("copyAsk").onclick = async () => {
  try {
    await navigator.clipboard.writeText(el("askline").textContent);
    change("copyStatus", "Copied.");
  } catch {
    const sel = getSelection(),
      range = document.createRange();
    range.selectNodeContents(el("askline"));
    sel.removeAllRanges();
    sel.addRange(range);
    change("copyStatus", "Question selected. Use your copy shortcut.");
  }
};
pick(0);
const names = [
  "Evening replies",
  "Evening replies",
  "Delivery planning",
  "Delivery planning",
  "Bike shop bookings",
  "Bike shop bookings",
  "Café orders",
  "Café orders",
];
const vocabulary = {
  UNKNOWN: "No clear buyer evidence",
  INTEREST: "Interest or a known problem",
  COMMITTED: "A priced offer was accepted",
  PAID: "A payment was received",
};
const cases = Demand.cases;
let ix = 0,
  answers = Array(8).fill(null);
function showQuiz() {
  const c = cases[ix],
    answer = answers[ix],
    picked = answers.filter(Boolean).length,
    total = answers.filter((x, i) => x === cases[i].expected).length;
  change("counter", "Case " + (ix + 1) + " / 8");
  change(
    "score",
    picked ? total + " of " + picked + " matched" : "Choose an answer",
  );
  change("caseName", names[ix]);
  change("caseWords", c.story);
  const steps = document.querySelector(".steps");
  steps.replaceChildren();
  cases.forEach((item, i) => {
    const b = document.createElement("button");
    const status = !answers[i]
      ? ""
      : answers[i] === item.expected
        ? "hit"
        : "miss";
    b.className = status + (ix === i ? " current" : "");
    b.textContent = item.id;
    b.ariaLabel =
      "Case " +
      item.id +
      (status === "hit" ? " matched" : status ? " different" : "");
    if (ix === i) b.setAttribute("aria-current", "step");
    b.onclick = () => {
      ix = i;
      showQuiz();
    };
    steps.append(b);
  });
  el("options").replaceChildren();
  el("explanation").replaceChildren();
  el("nextCase").hidden = !answer || picked === 8;
  el("resultsFile").hidden = picked !== 8;
  for (const [code, value] of Object.entries(vocabulary)) {
    const btn = document.createElement("button");
    btn.className = "choose";
    btn.dataset.code = code;
    btn.textContent = value;
    if (answer) {
      btn.disabled = true;
      btn.setAttribute("aria-pressed", String(answer === code));
      if (c.expected === code) btn.classList.add("correct");
      else if (answer === code) btn.classList.add("incorrect");
    }
    btn.onclick = () => {
      if (answers[ix]) return;
      answers[ix] = code;
      showQuiz();
      if (innerWidth <= 730)
        el("explanation").scrollIntoView({ block: "nearest" });
    };
    el("options").append(btn);
  }
  if (answer) {
    const pair = ix % 2 ? ix - 1 : ix + 1;
    el("explanation").innerHTML =
      "<h3>" +
      (answer === c.expected
        ? "You matched the key."
        : "Check the evidence again.") +
      "</h3><p><b>" +
      vocabulary[c.expected] +
      ".</b> " +
      c.why +
      "</p><p><b>Next step</b> · " +
      c.next +
      "</p>" +
      (answers[pair]
        ? "<details><summary>Compare the other version</summary><p>" +
          cases[pair].story +
          "</p><b>" +
          vocabulary[cases[pair].expected] +
          "</b><p>" +
          cases[pair].why +
          "</p></details>"
        : "") +
      (picked === 8
        ? "<p><b>Final score · " +
          total +
          " of 8.</b> Use the case buttons to review your decisions.</p>"
        : "");
  }
}
el("restart").onclick = () => {
  ix = 0;
  answers.fill(null);
  showQuiz();
};
el("nextCase").onclick = () => {
  for (let j = 1; j <= 8; j++) {
    const next = (ix + j) % 8;
    if (!answers[next]) {
      ix = next;
      break;
    }
  }
  showQuiz();
  el("practice").scrollIntoView({ block: "start" });
};
el("resultsFile").onclick = () =>
  down(
    "eight-decisions.txt",
    [
      "Would They Pay? · Practice results",
      el("score").textContent,
      ...cases.map((c, i) =>
        [
          c.id + " " + c.story,
          "Your choice: " + vocabulary[answers[i]],
          "Reference: " + vocabulary[c.expected],
          c.why,
          c.next,
        ].join("\n"),
      ),
    ].join("\n\n"),
  );
showQuiz();
