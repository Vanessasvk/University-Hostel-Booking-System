// Late penalty rule (SRS FR-EVO-05.4)
// After the grace period, charge `ratePerWeek` of the overdue amount for each FULL week late,
// up to `cap` of the amount.
//   penalty = amount × min(ratePerWeek × floor((daysLate − graceDays) ÷ 7), cap)
// Example: GH₵ 2,080, 36 days late → 29 chargeable days → 4 weeks → 8% → GH₵ 166.40

export const DEFAULT_POLICY = {
  graceDays: 7,
  ratePerWeek: 0.02,
  cap: 0.1,
};

const DAY_MS = 24 * 60 * 60 * 1000;

function daysBetween(from, to) {
  const a = new Date(from);
  const b = new Date(to);
  a.setHours(0, 0, 0, 0);
  b.setHours(0, 0, 0, 0);
  return Math.round((b - a) / DAY_MS);
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

export function calculatePenalty({ amount, dueDate, today = new Date(), policy = DEFAULT_POLICY }) {
  const daysLate = Math.max(0, daysBetween(dueDate, today));
  const chargeableDays = Math.max(0, daysLate - policy.graceDays);
  const weeks = Math.floor(chargeableDays / 7);
  const rate = Math.min(weeks * policy.ratePerWeek, policy.cap);
  const penalty = round2(amount * rate);
  const maxPenalty = round2(amount * policy.cap);
  const capReached = rate >= policy.cap;

  // Date the penalty next goes up (null when the cap is already reached)
  let nextIncrease = null;
  if (!capReached) {
    const nextWeek = weeks + 1;
    const date = new Date(dueDate);
    date.setDate(date.getDate() + policy.graceDays + nextWeek * 7);
    nextIncrease = {
      date,
      rate: Math.min(nextWeek * policy.ratePerWeek, policy.cap),
      penalty: round2(amount * Math.min(nextWeek * policy.ratePerWeek, policy.cap)),
    };
  }

  return { daysLate, chargeableDays, weeks, rate, penalty, maxPenalty, capReached, nextIncrease };
}
