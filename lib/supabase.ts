const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

const headers = {
  "Content-Type": "application/json",
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  Prefer: "return=representation",
};

export type Priority = "high" | "medium" | "low";
export type ColumnType = "backlog" | "todo" | "doing" | "done";

export type Card = {
  id: string;
  title: string;
  description: string | null;
  status: ColumnType;
  priority: Priority;
  due_date: string | null;
  project: string | null;
  order_index: number;
  created_at: string;
};

export async function fetchCards(): Promise<Card[]> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/cards?select=*&order=order_index.asc,created_at.asc`,
    { headers }
  );
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function createCard(
  card: Omit<Card, "id" | "created_at">
): Promise<Card> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/cards`, {
    method: "POST",
    headers,
    body: JSON.stringify(card),
  });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data[0] : data;
}

export async function updateCard(
  id: string,
  updates: Partial<Omit<Card, "id" | "created_at">>
): Promise<Card> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/cards?id=eq.${id}`,
    {
      method: "PATCH",
      headers,
      body: JSON.stringify(updates),
    }
  );
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data[0] : data;
}

export async function deleteCard(id: string): Promise<void> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/cards?id=eq.${id}`,
    { method: "DELETE", headers }
  );
  if (!res.ok) throw new Error(await res.text());
}
