import { openDB } from "./db";

export async function syncFavorites() {
  if (!navigator.onLine) return;

  const db = await openDB();
  const tx = db.transaction("syncQueue", "readwrite");
  const store = tx.objectStore("syncQueue");

  const items = await new Promise((resolve) => {
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result);
  });

  for (const item of items) {
    console.log("SYNC:", item.action, item.storyId);

    store.delete(item.queueId);
  }
}
