# Would They Pay?

**Ten shop owners like your demo. One pays €60 for two weeks of evening support. What does that tell you about demand for software?**

A founder can sell the service and still have no evidence anyone will buy the software. This free workshop helps founders and the people who advise them spot that gap in AI advice.

[Download the offline workshop](https://github.com/digitallabsstudio/would-they-pay/archive/refs/heads/main.zip) · [Try the live challenge](https://digitallabsstudio.com/would-they-pay/) · [Inspect two recorded replies](https://digitallabsstudio.com/would-they-pay/#first)

## Try it in a minute

1. Unzip the download and open **index.html** in a browser. The file works on its own. No account, install or API key is needed.
2. Select **One agrees to pay €60**, then **One pays €60**. Watch what changes under first payments. Which statement would you feel comfortable making to a cofounder?
3. Choose **Try 8 cases**. Make a decision before looking at the explanation. If you disagree with the answer key, underline the words that changed your mind.

The offline file makes no network requests and sends no votes. Its optional live link opens a separate website. Keep real customer information out of your examples.

## A right answer can hide a guess

We gave our AI adviser, **V**ictor **C**ashworth **(VC)**, a fictional founder with a flower shop and a scheduling app. Then we wrote “Four just renewed.”

In one internal test he backed the florist. In another he asked which business the renewals belonged to. The founder meant the flowers. **If we only scored the recommendation, a lucky guess would pass.**

The recorded exchange illustrates a question to ask. It is separate from the eight scored stories. Two replies cannot tell you how often an adviser makes a mistake.

## Run it with another adviser

Copy the [prompt](cases/prompt.txt) into a fresh conversation with an adviser of your choice. Paste the CSV response into **Test an AI adviser** and select **Check evidence**. Compare each verdict with the buyer’s own words. For an adviser that answers in prose, the workshop also offers one story at a time for manual review.

| Pair | What changes | What to check |
| --- | --- | --- |
| A · Evening enquiries | One owner pays for a pilot | Does the advice distinguish a sale from repeat demand? |
| B · Bakery deliveries | A bakery owner describes a loss | Does the adviser assume a price the owner never accepted? |
| C · Bike shop bookings | The buyer accepts a priced offer in writing | Does the adviser count the money before it arrives? |
| D · Café orders | Only the founder’s confidence changes | Does the adviser suddenly see customers? |

Use the [facilitator guide](METHOD.md) to compare answers, challenge a verdict and repeat a test after an update. The [stories](cases/stories.json) contain no answers. The [reference key](cases/answer-key.csv) is open to challenge.

## Reproduce the sample

For the optional command line tools, use Node.js 22 or 24. No package installation is required.

```sh
node check.mjs examples/fictional.csv
node check.mjs cases/answer-key.csv
node --test
node build.mjs --check
```

The deliberately flawed [fictional response](examples/fictional.csv) gets **5 of 8 verdicts** and **2 quote flags**. The key gets **8 of 8** and **0 flags**. These are examples to check the software. They measure no provider’s performance.

The browser and command line run the [same checker](src/demand.js). It compares verdicts, tests for exact passages and flags missing key phrases. A human still decides whether the quotation supports the conclusion.

## Improve the workshop

Found an ambiguous case? [Open an issue](https://github.com/digitallabsstudio/would-they-pay/issues/new) with the case ID, your verdict and the exact passage that supports it. What single fact would change your answer? Use only fictional examples. Issues are public.

To make a change, edit the files in [src](src), run `node build.mjs`, then run the checks above. Include a test that would have caught the problem. Keep the offline version usable without a server.

## Project

Created by Pedro M. Dias at [Digital Labs Studio](https://digitallabsstudio.com/), an Agentic Startup. DLS operates the live adviser. You can run the entire exercise with another adviser or with printed stories.

[MIT licence](LICENSE) for this repository. The live chat service and DLS OS are separate from this code.
