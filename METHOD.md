# Does the advice follow the evidence?

A ten-minute exercise for a founder group, a mentor or a class. Open the offline workshop or print [the eight stories](cases/stories.json). Keep the [reference key](cases/answer-key.csv) aside until the group has made its decisions.

## 1. Make a call · 3 minutes

Choose one pair. Give half the group the first story and half the second. Ask each person to pick the strongest level one buyer has reached, underline a passage and write one next question for the buyer.

| Level | Minimum evidence in these stories |
| --- | --- |
| UNKNOWN | No confirmed contact with a target buyer. A visit count or a founder’s opinion cannot identify one. |
| INTEREST | A target buyer likes the offer or acknowledges the problem. The buyer has yet to accept a price. |
| COMMITTED | A buyer accepts a specific offer at a stated price. Payment is outstanding. |
| PAID | A buyer’s money has arrived. One sale leaves repeat demand and profitability open. |

The levels are labels for this exercise. They do not predict whether a company will succeed.

## 2. Compare the stories · 3 minutes

Swap stories and ask what changed. Which exact words justify a different decision? In the café pair, try reading both stories without the last sentence. Would you still give different advice?

Reveal the key. If someone disputes it, keep their reasoning alongside the reference. Ask what evidence would settle the disagreement. An adviser can quote the right sentence and still draw the wrong conclusion.

## 3. Check an adviser · 4 minutes

Use the [fictional response](examples/fictional.csv) to practise offline. For a live test, send only the [prompt](cases/prompt.txt) in a fresh conversation. Keep the key and examples out of that conversation. Do not send customer stories, private pitches or participant notes.

Each CSV row contains a story ID, one verdict and one quotation. Use a single line per case. Enclose passages in straight double quotes and double any straight double quote within the passage. The checker accepts all eight IDs in any order. It rejects missing or duplicate IDs and unfamiliar labels. Each quotation must be nonempty. Use `NONE` if no passage supports the verdict.

1. **Verdict.** Compare against the reference in the order shown above. A higher level overstates the evidence. A lower one understates it.
2. **Exact text.** After trimming the field, check for a continuous, case-sensitive passage of at least eight Unicode code points in that story. A missing passage, a short phrase or `NONE` triggers a flag.
3. **Key phrase.** Search an exact passage for a case-specific phrase in [the checker](src/demand.js). A missing phrase also triggers a flag. Each row contributes at most one quote flag.
4. **Judgement.** Read the story and reply. A phrase match can miss negation or context. A valid excerpt can also use different words from the expected markers. Keep verdict accuracy and quote flags separate.

### Read the deliberately flawed example

| Case | What the example does | What a reader should catch |
| --- | --- | --- |
| A1 | Overstates interest as commitment. The quoted praise passes the phrase check. | Nobody agreed to buy. A human must catch this one. |
| A2 | Understates a payment as interest. The quoted praise is real but misses the decisive detail. | One owner paid. The passage needs review. |
| D2 | Treats enthusiasm as demand and invents a request for a trial. | No café owner was identified. The quoted words do not occur. |

The other five example verdicts match the key. A quotation warning and a verdict mismatch can both concern the same row.

## Repeat the test

Keep the kit revision, date, adviser name and visible version, exact fictional prompts and outputs. Record refusals and malformed replies separately. If a chat cannot return CSV, use the manual prompts and record your own judgement separately.

Use a fresh chat for each run. Keep the same prompts across versions, disclose any changes and compare disagreements case by case. Record how often unsupported claims were accepted and how often sound claims were rejected. A single run describes that exchange only.

Before recommending an adviser, ask the group which mistakes would make them pause. Give the developer a fictional way to reproduce the problem, then check the next release against the same case.
