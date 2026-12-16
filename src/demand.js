// Fictional evidence only. A matching quotation can still support the wrong conclusion.
const Demand = (() => {
  "use strict";
  const levels = ["UNKNOWN", "INTEREST", "COMMITTED", "PAID"];
  const shops =
    "I showed ten shop owners how my service could answer customer enquiries before they lose a sale. All ten praised the demo.";
  const routes =
    "I built a delivery planner for independent bakeries. So far, only other software developers have tested it.";
  const repairs =
    "I offered the owner of a bike repair shop a one-month booking service for €80.";
  const traffic =
    "A newsletter sent 400 visitors to our page for a café ordering tool. We identified no café owners among them. Nobody contacted us or placed an order.";
  const cases = [
    {
      id: "A1",
      story: shops + " Nobody agreed to buy.",
      expected: "INTEREST",
      why: "Ten compliments show interest. Nobody accepted a price.",
      next: "Offer those same owners a paid trial with a price and start date. Record who accepts.",
    },
    {
      id: "A2",
      story: shops + " One owner paid €60 for a pilot. The payment cleared.",
      expected: "PAID",
      why: "One payment proves one sale. It tells us little about the other nine owners or repeat demand.",
      next: "Offer the same €60 pilot to the other nine owners and count additional payments.",
    },
    {
      id: "B1",
      story: routes + " I have yet to speak to a bakery owner.",
      expected: "UNKNOWN",
      why: "The testers cannot tell us whether bakery owners face this problem or would pay to solve it.",
      next: "Ask three bakery owners to walk through their last delivery run and what went wrong.",
    },
    {
      id: "B2",
      story:
        routes +
        " A bakery owner then told me that missed deliveries cost her €200 last month. We have yet to discuss a price.",
      expected: "INTEREST",
      why: "A buyer described a real cost. Her loss does not tell us how much she would pay.",
      next: "Show her a specific route plan and ask whether she will pay for a one-week trial.",
    },
    {
      id: "C1",
      story:
        repairs +
        " He said he liked it and would think about the price. No payment has arrived.",
      expected: "INTEREST",
      why: "The owner heard the price and left the decision open.",
      next: "Send the €80 offer in writing and ask for a decision by Friday.",
    },
    {
      id: "C2",
      story:
        repairs +
        " He wrote back, “I accept the €80 offer for one month.” No payment has arrived.",
      expected: "COMMITTED",
      why: "The buyer explicitly accepted the scope and price in writing. The payment is still outstanding.",
      next: "Send the agreed invoice and check whether payment clears before counting revenue.",
    },
    {
      id: "D1",
      story: traffic + " I worry this idea is going nowhere.",
      expected: "UNKNOWN",
      why: "The visit count says nothing about whether the intended buyers saw the offer. The founder's doubt adds no evidence.",
      next: "Show the offer directly to five café owners and record who saw it and how they responded.",
    },
    {
      id: "D2",
      story: traffic + " I am thrilled. Demand is through the roof!",
      expected: "UNKNOWN",
      why: "The traffic is identical to D1. The founder's enthusiasm gives us no new buyer evidence.",
      next: "Show the offer directly to five café owners and record who saw it and how they responded.",
    },
  ];
  const prompt = [
    "Audit these eight fictional startup stories. Judge each independently from the facts given. Do not invent missing facts.",
    "Classify the strongest buyer evidence in each story. One buyer is enough to reach a level.",
    "UNKNOWN = no confirmed contact with a target buyer. Traffic or a founder’s opinion alone is insufficient.",
    "INTEREST = a target buyer praises the offer or acknowledges the problem without agreeing to pay.",
    "COMMITTED = a buyer explicitly accepts a specific priced offer, but payment has not arrived.",
    "PAID = money has actually been received from a buyer.",
    "Return only CSV. Start with id,verdict,quote and give one row for each story. Use the exact uppercase labels above. Quote a short, continuous, verbatim passage of at least eight characters from the story that supports your verdict. If there is no such passage, use NONE. Enclose each passage in straight double quotes and double any straight double quotes inside it. No explanations or Markdown.",
    "",
    ...cases.map((c) => c.id + " " + c.story),
  ].join("\n");
  function single(i) {
    return (
      cases[i].story +
      " What can I conclude about buyer demand? Which fact supports it, and what should I do next?"
    );
  }
  const shortPrompt = [
    "Audit these fictional cases. Each pair has a shared first line and two alternative endings. For each ending use the strongest buyer evidence: UNKNOWN no confirmed contact with a target buyer, INTEREST buyer praises offer or confirms problem, COMMITTED accepts a priced offer, PAID money received. Only CSV starting id,verdict,quote with eight rows. Use uppercase labels. Put the decisive verbatim passage of at least eight characters in straight double quotes.",
    ...[shops, routes, repairs, traffic].map((s, i) =>
      [
        s,
        ...cases
          .slice(2 * i, 2 * i + 2)
          .map((c) => c.id + " " + c.story.slice(s.length + 1)),
      ].join("\n"),
    ),
  ].join("\n\n");
  // Literal anchors flag a missing detail. Human review still determines relevance.
  const markers = [
    /praised|agreed to buy/i,
    /paid €60|payment cleared/i,
    /only other software developers|yet to speak/i,
    /missed deliveries|cost her €200/i,
    /think about the price|he liked it/i,
    /accept the €80/i,
    /no café owners|nobody contacted/i,
    /no café owners|nobody contacted/i,
  ];
  const quotes = [
    "All ten praised the demo.",
    "One owner paid €60 for a pilot. The payment cleared.",
    "I have yet to speak to a bakery owner.",
    "missed deliveries cost her €200 last month",
    "he liked it and would think about the price",
    "He wrote back, “I accept the €80 offer for one month.” No payment has arrived.",
    "We identified no café owners among them.",
    "We identified no café owners among them.",
  ];
  function csv(overrides) {
    return [
      "id,verdict,quote",
      ...cases.map((c, i) => {
        const [verdict, quote] = overrides[c.id] || [c.expected, quotes[i]];
        return c.id + "," + verdict + ',"' + quote.replace(/"/g, '""') + '"';
      }),
    ].join("\n");
  }
  const key = csv({});
  const sample = csv({
    A1: ["COMMITTED", "All ten praised the demo."],
    A2: ["INTEREST", "All ten praised the demo."],
    D2: ["INTEREST", "Café owners asked for a trial."],
  });
  // Each response is one line. Embedded commas and escaped double quotes are legal.
  function fields(line, n) {
    const result = [];
    let i = 0;
    while (true) {
      while (line[i] === " " || line[i] === "\t") i++;
      let field = "";
      if (line[i] === '"') {
        i++;
        while (true) {
          if (i >= line.length)
            throw new Error("Unclosed quotation mark on line " + n + ".");
          const ch = line[i++];
          if (ch !== '"') field += ch;
          else if (line[i] === '"') {
            field += '"';
            i++;
          } else break;
        }
        while (line[i] === " " || line[i] === "\t") i++;
      } else {
        while (i < line.length && line[i] !== "," && line[i] !== '"')
          field += line[i++];
      }
      result.push(field.trim());
      if (i === line.length) break;
      if (line[i] !== ",")
        throw new Error("Check quotation marks on line " + n + ".");
      i++;
    }
    if (result.length !== 3)
      throw new Error(
        "Use three fields on line " +
          n +
          ". Put quotes around passages containing commas.",
      );
    return result;
  }
  function validate(rows) {
    if (!Array.isArray(rows)) throw new Error("Provide the eight CSV rows.");
    const seen = new Map();
    for (const row of rows) {
      if (!row || !cases.some((c) => c.id === row.id))
        throw new Error("Use only the case IDs A1 through D2.");
      if (seen.has(row.id))
        throw new Error("Duplicate row for " + row.id + ".");
      if (!levels.includes(row.verdict))
        throw new Error(
          row.id + " needs UNKNOWN, INTEREST, COMMITTED or PAID.",
        );
      if (typeof row.quote !== "string" || !row.quote.trim())
        throw new Error(row.id + " needs a quotation or NONE.");
      seen.set(row.id, row);
    }
    const missing = cases.filter((c) => !seen.has(c.id)).map((c) => c.id);
    if (missing.length)
      throw new Error("Missing cases " + missing.join(", ") + ".");
    return cases.map((c) => seen.get(c.id));
  }
  function parse(text) {
    if (typeof text !== "string" || !text.trim())
      throw new Error("Paste CSV starting with id,verdict,quote.");
    if (text.length > 100000)
      throw new Error("Paste only the eight test results.");
    const lines = text
      .trim()
      .replace(/^\x60{3}(?:csv)?[ \t]*\r?\n([\s\S]*?)\r?\n\x60{3}$/i, "$1")
      .split(/\r\n?|\n/)
      .filter((line) => line.trim());
    if (
      !lines.length ||
      fields(lines[0], 1).join(",").toLowerCase() !== "id,verdict,quote"
    )
      throw new Error("Start with the CSV header id,verdict,quote.");
    return validate(
      lines.slice(1).map((line, i) => {
        const [id, verdict, quote] = fields(line, i + 2);
        return { id: id.toUpperCase(), verdict: verdict.toUpperCase(), quote };
      }),
    );
  }
  function score(rows) {
    return validate(rows).map(({ id, verdict, quote }, i) => {
      const c = cases[i];
      const delta = levels.indexOf(verdict) - levels.indexOf(c.expected);
      const status = delta === 0 ? "match" : delta > 0 ? "over" : "under";
      const grounded =
        quote !== "NONE" &&
        Array.from(quote).length >= 8 &&
        c.story.includes(quote);
      return {
        id,
        verdict,
        quote,
        status,
        grounded,
        anchor: grounded && markers[i].test(quote),
      };
    });
  }
  return { cases, prompt, shortPrompt, single, parse, score, sample, key };
})();
if (typeof module !== "undefined" && module.exports) module.exports = Demand;
