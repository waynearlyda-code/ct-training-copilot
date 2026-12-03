# CT Training Copilot

A DSH plugin prototype for biomedical equipment coursework. Two offline tools look up fictional case IDs and generate practice QC records as CSV. The companion skill asks the conversational model to present a conclusion, its source, and a next step without guessing when evidence is missing.

Run `npm test` with Node.js 20+; no dependencies or API keys are required. See the [demo](docs/demo.md) and [source registry](skill/references/sources.md). The tests exercise a simulated host, not live model conversations.

For classroom simulation only. Not for scanner use, live troubleshooting, maintenance, or clinical release decisions. Follow official equipment documentation and institutional procedures under authorized supervision. Do not enter real device logs or patient data.
