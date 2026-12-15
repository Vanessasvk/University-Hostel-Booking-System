// Bibi's "brain": turns what the student says into an answer and, where useful,
// a page to open. Rule-based for now; could later be swapped for an AI service.
import {
  getInstalmentPlan,
  getPayments,
  getRoomChange,
  getStudyRoomNow,
  outstandingFor,
  unreadCount,
} from '../services/hostelService';
import { contacts } from '../services/mockData';
import { formatDate, formatGHS } from './format';

const has = (text, re) => re.test(text);
const money = (n) => formatGHS(n, { decimals: n % 1 ? 2 : 0 }).replace('GH₵', 'GH₵');

export async function answer(raw, { firstName } = {}) {
  const text = raw.toLowerCase().trim();

  if (!text) return { text: 'I didn’t hear anything. Try again?' };

  if (has(text, /\b(thank|thanks|cheers|medaase)\b/)) return { text: `You’re welcome${firstName ? `, ${firstName}` : ''}! Anything else?` };

  if (has(text, /(who are you|your name|what can you do|help me|^help$)/)) {
    return {
      text: 'I’m Bibi, your Bani Hall assistant. I can check what you owe, help you pay, book a room, report a problem, find food or a study seat, and read your notifications.',
    };
  }

  if (has(text, /\b(penalt|late fee|fine)/)) {
    const plan = await getInstalmentPlan();
    if (!plan) return { text: 'You don’t have a payment plan yet, so there are no penalties.' };
    const { items } = outstandingFor(plan);
    const late = items.filter((i) => i.penalty > 0);
    if (!late.length) return { text: 'Good news: you have no late penalties. Paying within 7 days of a due date keeps it that way.', to: '/payments/instalments', label: 'See schedule' };
    const sum = late.reduce((s, i) => s + i.penalty, 0);
    return { text: `You have ${money(sum)} in late penalties. Pay now to stop them going up.`, to: `/payments/penalty/${late[0].no}`, label: 'See breakdown' };
  }

  if (has(text, /\b(owe|balance|how much|outstanding|fees?|debt|remaining)\b/)) {
    const { booking, plan } = await getPayments();
    if (!booking) return { text: 'You haven’t booked a room yet, so you don’t owe anything. Shall we find you a room?', to: '/rooms?onboarding=1', label: 'Find a room' };
    if (!plan) return { text: `Your room costs ${money(booking.totalFee)} for the year. Pick a payment plan first.`, to: '/payments/plan?onboarding=1', label: 'Choose a plan' };
    const { next, total } = outstandingFor(plan);
    if (!next) return { text: 'You’re fully paid. Nothing to pay right now!' };
    return {
      text: `You owe ${money(total)} in total. Your next payment is ${money(next.due)}, due ${formatDate(next.dueDate)}.`,
      to: '/payments/pay',
      label: 'Pay now',
    };
  }

  if (has(text, /\b(pay|payment|momo|mobile money|card|visa|mastercard|transfer)\b/)) {
    const { booking, plan } = await getPayments();
    if (!booking) return { text: 'Book a room first, then you can pay.', to: '/rooms?onboarding=1', label: 'Find a room', go: true };
    if (!plan) return { text: 'Choose a payment plan first.', to: '/payments/plan?onboarding=1', label: 'Choose a plan', go: true };
    return { text: 'Opening payments. You can use MTN MoMo, Telecel Cash, AirtelTigo Money, Visa, Mastercard or a bank transfer.', to: '/payments/pay', label: 'Open payments', go: true };
  }

  if (has(text, /\b(change|move|switch|transfer)\b.*\b(room|block)\b|\broom change\b/)) {
    const rc = await getRoomChange();
    if (rc && rc.status !== 'Cancelled') return { text: `Your request ${rc.id} is ${rc.status.toLowerCase()}.`, to: '/rooms/change/status', label: 'Track it', go: true };
    return { text: 'Okay, let’s request a room change.', to: '/rooms/change', label: 'Request change', go: true };
  }

  if (has(text, /\b(book|room|bed|hostel space|accommodation)\b/)) {
    return { text: 'Here are the rooms with free beds. You can filter by block and room size.', to: '/rooms', label: 'Find a room', go: true };
  }

  if (has(text, /\b(complain|complaint|report|broken|leak|leaking|fault|not working|repair|fix|tap|light|fan|toilet)\b/)) {
    return { text: 'Sorry about that. Tell us what’s wrong and add a photo if you can. We usually reply within 24 hours.', to: '/support#report', label: 'Report it', go: true };
  }

  if (has(text, /\b(study|seat|seats|library|read|quiet)\b/)) {
    const room = getStudyRoomNow();
    return {
      text: room.freeSeats ? `The study room has ${room.freeSeats} free seats right now.` : 'The study room is full at the moment. Check again in a few minutes.',
      to: '/around',
      label: 'Reserve a seat',
    };
  }

  if (has(text, /\b(food|eat|hungry|canteen|jollof|waakye|restaurant|drink|juice|grill|chop)\b/)) {
    return { text: 'The main canteen in Facility Block and the grill in the Liberation courtyard are open now.', to: '/around', label: 'See places', go: true };
  }

  if (has(text, /\b(salon|hair|barber|braid|laundry|wash|shop|mart|buy)\b/)) {
    return { text: 'Here are the salons, barbers and shops in Bani. You can call, WhatsApp or text them.', to: '/around', label: 'See places', go: true };
  }

  if (has(text, /\b(notification|notifications|alert|alerts|news|update|updates)\b/)) {
    const n = unreadCount();
    return { text: n ? `You have ${n} unread notification${n > 1 ? 's' : ''}.` : 'You’re all caught up. No new notifications.', to: '/notifications', label: 'Open', go: n > 0 };
  }

  if (has(text, /\b(emergency|security|thief|danger|fire)\b/)) {
    return { text: `For an emergency, call the porters’ lodge now on ${contacts.porterLodge}. It’s open 24 hours.`, to: `tel:${contacts.porterLodge.replace(/\s/g, '')}`, label: 'Call now' };
  }

  if (has(text, /\b(contact|call|whatsapp|office|phone|number|email)\b/)) {
    return { text: `You can call the hall office on ${contacts.phone} or WhatsApp ${contacts.whatsapp}.`, to: '/support', label: 'Contact options' };
  }

  if (has(text, /\b(rate|review|rating|feedback)\b/)) return { text: 'Thanks for sharing! You can rate Bani anonymously.', to: '/reviews', label: 'Rate Bani', go: true };
  if (has(text, /\b(profile|account|password|details|my info)\b/)) return { text: 'Opening your profile.', to: '/profile', label: 'Profile', go: true };
  if (has(text, /\b(home|dashboard|main page)\b/)) return { text: 'Taking you home.', to: '/home', label: 'Home', go: true };

  if (has(text, /^(hi|hello|hey|good (morning|afternoon|evening)|yo|chale)\b/)) {
    return { text: `Hi${firstName ? ` ${firstName}` : ''}! How can I help? You can ask things like “How much do I owe?” or “Book a room”.` };
  }

  return { text: 'Sorry, I didn’t get that. Try “How much do I owe?”, “Book a room”, “Study room seats” or “Report a problem”.' };
}

// Finds the wake word in speech and returns what came after it (or null if Bibi wasn't called).
export function afterWakeWord(transcript) {
  const m = transcript.toLowerCase().match(/\b(?:hey |hi |ok |okay )?(?:bibi|bebe|beebee|bb|bibby|bebi)\b[,.!]?\s*(.*)$/);
  return m ? m[1] : null;
}
