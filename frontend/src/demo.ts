/** Offline stand-in for POST /chat. Mirrors flow.py: cuisine -> restaurant -> date -> party -> availability. */
import type { Question, State } from "./schemas";

const RESTAURANTS: Record<string, Array<[string, number, string]>> = {
  indian: [["Spice Palace", 4.5, "₹₹"], ["Curry House", 4.3, "₹₹"], ["Taj Flavors", 4.7, "₹₹₹"]],
  italian: [["Pizza Bella", 4.4, "₹₹"], ["Pasta Dreams", 4.6, "₹₹₹"], ["Roma Kitchen", 4.2, "₹₹"]],
  chinese: [["Dragon House", 4.5, "₹₹"], ["Ming's Kitchen", 4.3, "₹₹"], ["Golden Wok", 4.8, "₹₹₹"]],
  mexican: [["Taco Fiesta", 4.4, "₹₹"], ["Salsa Nights", 4.6, "₹₹₹"], ["Burrito House", 4.2, "₹₹"]],
};

const SLOTS: Record<string, Record<string, boolean>> = {
  "Spice Palace": { "2024-11-15": true, "2024-11-16": false, "2024-11-17": true },
  "Pizza Bella": { "2024-11-15": false, "2024-11-16": true, "2024-11-17": true },
  "Dragon House": { "2024-11-15": true, "2024-11-16": true, "2024-11-17": false },
  "Taco Fiesta": { "2024-11-15": true, "2024-11-16": true, "2024-11-17": true },
  "Curry House": { "2024-11-15": true, "2024-11-16": false, "2024-11-17": true },
  "Taj Flavors": { "2024-11-15": false, "2024-11-16": true, "2024-11-17": true },
};

// ---- mirrors flow.py ----
export const CUISINES = ["Indian", "Italian", "Chinese", "Mexican"];
const DATES: Array<[string, string]> = [["15 Nov 2024", "2024-11-15"], ["16 Nov 2024", "2024-11-16"], ["17 Nov 2024", "2024-11-17"]];
const PARTY_SIZES = [2, 4, 6];
const RESTART_LABEL = "None of these - start over";

type Choice = Question["choices"][number];
const choice = (key: string, label: string, description: string): Choice => ({ key, label, description, message: label });
const question = (id: string, text: string, choices: Choice[], restartable = true): Question => ({
  id, type: "choice", text,
  choices: [
    ...choices,
    choice("speciality_all", "Show all special dishes", "The user wants to see the special dishes of all cuisines"),
    ...(restartable ? [choice("restart", RESTART_LABEL, "The user wants to start over")] : []),
  ],
});

export function questionFor(state: State): Question {
  const asking = (state.asking as string | undefined) ?? "cuisine";
  if (asking === "restaurant") {
    const cuisine = state.cuisine as string;
    return question("restaurant", `Which ${cuisine} restaurant would you like?`,
      (RESTAURANTS[cuisine.toLowerCase()] ?? []).map(([n]) => choice(n, n, `The restaurant ${n}`)));
  }
  if (asking === "date") {
    return question("date", `When would you like to book ${state.restaurant as string}?`,
      DATES.map(([label, iso]) => choice(iso, label, `The date ${label}`)));
  }
  if (asking === "party") {
    return question("party", "How many people?", PARTY_SIZES.map((n) => choice(String(n), `${n} people`, `A party of ${n}`)));
  }
  return question("cuisine", "What cuisine would you like?", CUISINES.map((c) => choice(c.toLowerCase(), c, `${c} cuisine`)), false);
}

function matchLabel(q: Question, message: string): string | null {
  const t = message.trim().toLowerCase();
  return q.choices.find((c) => t === c.label.toLowerCase() || t === c.key.toLowerCase())?.key ?? null;
}

type Step = { state: State; reply: string; tool: unknown | null; notice: string | null };

function step(state: State, picked: string | null): Step {
  const asking = (state.asking as string | undefined) ?? "cuisine";
  const same: Step = {
    state, notice: null, tool: null,
    reply: "I can only help with restaurants here. Pick one of the options below, or ask about a cuisine, restaurant or booking.",
  };
  if (picked === null) return same;
  if (picked === "restart" && asking !== "cuisine") {
    return { state: { asking: "cuisine" }, reply: "No problem, let's begin again!", tool: null, notice: "Okay, let's start over." };
  }
  if (asking === "cuisine") {
    const cuisine = CUISINES.find((c) => c.toLowerCase() === picked);
    if (!cuisine) return same;
    const list = RESTAURANTS[picked]!.map(([name, rating, price]) => ({ name, rating, price }));
    return {
      state: { asking: "restaurant", cuisine }, notice: null,
      reply: `Here are some ${cuisine} restaurants you might like.`,
      tool: { name: "search_restaurants_by_cuisine", args: { cuisine_type: cuisine }, output: JSON.stringify(list) },
    };
  }
  if (asking === "restaurant") {
    return {
      state: { ...state, asking: "date", restaurant: picked }, notice: null,
      reply: `Great choice, ${picked}.`,
      tool: null,
    };
  }
  if (asking === "date") {
    return { state: { ...state, asking: "party", date: picked }, notice: null, tool: null, reply: `Great, ${picked} it is.` };
  }
  if (asking === "party") {
    const party = Number(picked);
    const name = state.restaurant as string;
    const date = state.date as string;
    const ok = !!SLOTS[name]?.[date];
    const output = ok ? `✓ ${name} has availability for ${party} people on ${date}` : `✗ ${name} is fully booked for ${date}`;
    return {
      state: { asking: "cuisine" },
      reply: ok ? `Good news, ${name} has a table for ${party} on ${date}.` : `Sorry, ${name} is fully booked on ${date}. We'll start over.`,
      tool: { name: "check_reservation_availability", args: { restaurant_name: name, date, party_size: party }, output },
      notice: ok ? "Good news, that table is available! Want to look for another?" : "Sorry, that table isn't available. Let's start over.",
    };
  }
  return same;
}

export function demoChat(message: string, state: State | null): unknown {
  const current: State = state ?? { asking: "cuisine" };
  const asked = questionFor(current);
  const picked = matchLabel(asked, message);
  const s = step(current, picked);
  const next = questionFor(s.state);
  if (s.notice) next.text = `${s.notice} ${next.text}`;
  return {
    jev: {
      source: "Jev",
      available: true,
      understood: { question_id: asked.id, choice: picked ?? "other", confidence: picked ? 0.95 : 0.5, method: "jev" },
      next_question: next,
    },
    state: s.state,
  };
}
