const BASE = "/api";

async function handle(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function getItems() {
  const res = await fetch(`${BASE}/items`);
  const data = await handle(res);
  return data.items;
}

export async function createItem({ name, image }) {
  const res = await fetch(`${BASE}/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, image }),
  });
  const data = await handle(res);
  return data.item;
}

export async function deleteItem(id) {
  const res = await fetch(`${BASE}/items/${id}`, { method: "DELETE" });
  await handle(res);
}
