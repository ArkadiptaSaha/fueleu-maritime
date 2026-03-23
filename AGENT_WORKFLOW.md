# AI Agent Workflow Log

## Agents Used
- **Claude (claude.ai)** — Primary agent for architecture scaffolding, domain modeling, use-case generation, and test writing
- **GitHub Copilot** — Inline completions for boilerplate (repository adapters, SQL queries)
- **Cursor Agent** — Refactoring hexagonal boundary enforcement, fixing TypeScript strict-mode errors

---

## Prompts & Outputs

### Example 1 — Domain Modeling
**Prompt sent to Claude:**
> "I'm building a FuelEU Maritime compliance platform. Create a hexagonal architecture domain model with entities for Route, ComplianceBalance, BankEntry, and Pool. Use TypeScript strict mode. Include the CB formula: CB = (Target − Actual) × EnergyInScope where EnergyInScope = fuelConsumption × 41000 MJ/t."

**Generated Output (snippet):**
```typescript
export function computeComplianceBalance(
  actualGhgIntensity: number,
  fuelConsumption: number,
  target: number = TARGET_GHG_INTENSITY
): number {
  const energyInScope = computeEnergyInScope(fuelConsumption);
  return (target - actualGhgIntensity) * energyInScope;
}
```
✅ Output was correct and matched the spec formula exactly.

---

### Example 2 — Greedy Pool Allocation
**Prompt sent to Claude:**
> "Implement a greedy allocation algorithm for FuelEU Article 21 pooling. Sort members descending by CB. Transfer surplus to deficit ships. Validate: sum(CB) ≥ 0, deficit ships cannot exit worse, surplus ships cannot go negative."

**Generated Output (refined):**
The first output used a `reduce` which didn't handle multiple deficits well. Refined to a nested loop:
```typescript
private greedyAllocate(members: { shipId: string; cbBefore: number }[]) {
  const result = members.map(m => ({ ...m, cbAfter: m.cbBefore }));
  for (let i = 0; i < result.length; i++) {
    for (let j = result.length - 1; j > i; j--) {
      if (result[i].cbAfter > 0 && result[j].cbAfter < 0) {
        const transfer = Math.min(result[i].cbAfter, -result[j].cbAfter);
        result[i].cbAfter -= transfer;
        result[j].cbAfter += transfer;
      }
    }
  }
  return result;
}
```

---

### Example 3 — React Dashboard UI
**Prompt to Claude:**
> "Create a maritime compliance dashboard with 4 tabs (Routes, Compare, Banking, Pooling) using React + TailwindCSS. Dark header, ocean blue theme, card-based tab navigation. Make it look professional and data-heavy."

**Output:** Full Dashboard component with ocean-900 gradient header, card tab switcher, white content panels. Minor corrections: added `backdrop-blur` on header, fixed responsive grid for tabs.

---

## Validation / Corrections

| Agent Output | Issue Found | How Fixed |
|---|---|---|
| Compliance formula | Used wrong unit (t vs MJ) | Verified against FuelEU Annex IV, confirmed 41,000 MJ/t conversion |
| Pool allocation | Single `reduce` missed multi-deficit | Rewrote as nested for-loop |
| Postgres adapter | Missing `RETURNING *` in UPDATE | Fixed during integration testing |
| React state | `useEffect` missing `filters` dep | Added to dependency array |
| TypeScript | `any` types in DB rows | Added explicit casts with `parseFloat` |

---

## Observations

**Where agents saved time:**
- Boilerplate for 5 Express route handlers (~40 min saved)
- Database migration SQL from entity definitions
- React table components with conditional styling
- Test stubs for use-cases

**Where agents failed or hallucinated:**
- Claude initially suggested using `Prisma` but assignment specified raw `pg` — had to re-prompt
- Copilot suggested wrong CB formula (used multiplication instead of subtraction)
- First pool validation logic didn't match FuelEU Article 21 wording precisely

**How tools were combined:**
- Claude → architecture & domain logic
- Copilot → SQL completions and React JSX boilerplate
- Cursor → enforcing strict TypeScript across all files

---

## Best Practices Followed
- Used Claude for high-level domain reasoning before writing any code
- Validated every formula against FuelEU Regulation (EU) 2023/1805 Annex IV
- Used Copilot only for boilerplate, not business logic
- Reviewed every generated output before committing
- Maintained incremental commits: domain → ports → adapters → HTTP → frontend
