# Reflection — AI-Assisted Development of FuelEU Platform

## What I Learned Using AI Agents

Working with AI agents on a domain-specific compliance platform revealed a clear division: agents excel at structure and syntax, but domain accuracy requires human verification. The FuelEU regulation has precise mathematical definitions — the CB formula, the 41,000 MJ/t energy conversion factor, the pooling allocation rules — and no agent could be trusted to get these right without cross-checking against the actual regulation text.

The most valuable use of Claude was **thinking through architecture before writing code**. Describing the hexagonal pattern and asking it to scaffold the folder structure and port interfaces saved hours of boilerplate. Once the skeleton existed, Copilot's inline completions were fast for filling in repetitive adapter code (SQL queries, Express handlers, TypeScript interfaces).

## Efficiency Gains vs Manual Coding

| Task | Manual Estimate | With AI | Saved |
|---|---|---|---|
| Hexagonal folder + ports setup | 2h | 20min | 100min |
| 4 Express route files | 1.5h | 15min | 75min |
| React table + filter components | 2h | 30min | 90min |
| Unit test stubs | 1h | 10min | 50min |
| SQL migrations | 45min | 10min | 35min |
| **Total** | **~7.25h** | **~1.5h** | **~5.75h** |

The biggest efficiency gain was in avoiding the mental overhead of boilerplate. Instead of remembering Express middleware syntax or Tailwind class names, I could focus on the compliance logic itself.

## Improvements I'd Make Next Time

1. **Start with a specification document fed to the agent.** Pasting the exact FuelEU regulation clause into the prompt produced far more accurate formula implementations than describing it in my own words.

2. **Use agents for test generation earlier.** I wrote use-cases first and tests second. Running "generate tests for this use-case" immediately after writing each use-case would have caught the pool allocation bug sooner.

3. **Never trust agent math.** The CB formula and energy conversion must always be verified against official documentation. Both Copilot and Claude produced plausible-looking but subtly wrong versions on first attempt.

4. **Use Cursor's multi-file refactoring** for enforcing architectural rules — it's better than Claude at understanding cross-file relationships when renaming ports or restructuring adapters.

The experience reinforced that AI agents are powerful **accelerators**, not replacements. The judgment — what the regulation means, whether the allocation is fair, whether the tests cover the right edge cases — remains firmly human.
