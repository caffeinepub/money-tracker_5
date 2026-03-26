# Money Tracker

## Current State
New project with empty backend and no frontend UI.

## Requested Changes (Diff)

### Add
- Dual wallet system: Cash and Online, each with a separate running balance
- Starting balance setup: input fields to enter initial Cash and Online amounts (stored as a special transaction)
- Transaction form: amount (positive/negative), category/reason text, wallet type toggle (Cash / Online)
- Real-time balance calculation: sum of all transactions per wallet type
- Total balance display: sum of Cash + Online balances
- Transaction history list: scrollable, each entry shows timestamp, amount (green/red), category, wallet type, and a Delete button
- All data persisted to localStorage (100% offline, no backend calls needed)

### Modify
- Nothing to modify

### Remove
- Nothing to remove

## Implementation Plan
1. Backend: minimal Motoko actor (no backend calls needed; all logic is frontend/localStorage)
2. Frontend:
   - State: transactions array stored in localStorage, loaded on mount
   - Starting balance modal/section shown on first launch (no transactions)
   - Wallet balance cards (Cash, Online, Total) side by side at top
   - Transaction form: amount input, category input, Cash/Online toggle, Add button
   - Transaction history: sorted newest-first, color-coded amounts, delete per entry
   - Mobile-first responsive design, large tap targets
