const ICON_ON = "https://cdn.jsdelivr.net/npm/@tabler/icons/icons/bell.svg";
const ICON_OFF =
  "https://cdn.jsdelivr.net/npm/@tabler/icons/icons/bell-off.svg";

export function initPushToggle() {
  const btn = document.querySelector("#togglePush");
  const icon = document.querySelector("#pushIcon");

  if (!btn || !icon) return;

  function updateUI() {
    const enabled = localStorage.getItem("pushEnabled") === "true";
    icon.src = enabled ? ICON_ON : ICON_OFF;
    icon.alt = enabled ? "Notifikasi aktif" : "Notifikasi nonaktif";
  }

  btn.onclick = async () => {
    const enabled = localStorage.getItem("pushEnabled") === "true";

    try {
      if (!enabled) {
        const permission = await requestNotificationPermission();
        if (permission !== "granted") return;

        await subscribePushNotification();
        localStorage.setItem("pushEnabled", "true");
      } else {
        await unsubscribePushNotification();
        localStorage.setItem("pushEnabled", "false");
      }

      updateUI();
    } catch (e) {
      console.error(e);
      alert("Gagal mengubah notifikasi");
    }
  };

  updateUI();
}

const VAPID_PUBLIC_KEY =
  "BCCs2eonMI-6H2ctvFaWg-UYdDv387Vno_bzUzALpB442r2lCnsHmtrx8biyPi_E-1fSGABK_Qs_GlvPoJJqxbk";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");

  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
}

export async function requestNotificationPermission() {
  const result = await Notification.requestPermission();
  if (result !== "granted") {
    throw new Error("Notification permission not granted");
  }
  return result;
}

export async function subscribePushNotification() {
  const registration = await navigator.serviceWorker.ready;

  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
  });

  const token = localStorage.getItem("token");

  const response = await fetch(
    "https://story-api.dicoding.dev/v1/notifications/subscribe",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.toJSON().keys.p256dh,
          auth: subscription.toJSON().keys.auth,
        },
      }),
    }
  );

  if (!response.ok) {
    const err = await response.json();
    console.error("❌ Subscribe gagal:", err);
    return;
  }

  console.log("✅ BERHASIL SUBSCRIBE PUSH");
}

export async function unsubscribePushNotification() {
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.getSubscription();

  if (!subscription) return;

  const token = localStorage.getItem("token");

  await fetch("https://story-api.dicoding.dev/v1/notifications/subscribe", {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      endpoint: subscription.endpoint,
    }),
  });

  await subscription.unsubscribe();
}
