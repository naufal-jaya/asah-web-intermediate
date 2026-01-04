const DB_NAME = "story-db";
const DB_VERSION = 1;

export function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains("favorites")) {
        db.createObjectStore("favorites", { keyPath: "id" });
      }

      if (!db.objectStoreNames.contains("syncQueue")) {
        db.createObjectStore("syncQueue", {
          keyPath: "queueId",
          autoIncrement: true,
        });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function addFavorite(story) {
  const db = await openDB();
  const tx = db.transaction("favorites", "readwrite");
  tx.objectStore("favorites").put({
    ...story,
    isSynced: navigator.onLine,
  });

  console.log("favorite added");
  await new Promise((res, rej) => {
    tx.oncomplete = res;
    tx.onerror = rej;
  });
}

export async function getAllFavorites() {
  const db = await openDB();
  const tx = db.transaction("favorites", "readonly");
  const store = tx.objectStore("favorites");

  return new Promise((resolve) => {
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result);
  });
}

export async function deleteFavorite(id) {
  const db = await openDB();
  const tx = db.transaction("favorites", "readwrite");
  tx.objectStore("favorites").delete(id);

  console.log("favorite deleted");
  await new Promise((res, rej) => {
    tx.oncomplete = res;
    tx.onerror = rej;
  });
}
