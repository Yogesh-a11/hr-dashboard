import admin from "../config/firebase.js";

export const sendPushNotification = async ({ token, title, body, data }) => {
  if (!token) return;

  const message = {
    token,
   notification: { title, body },
     data,
  };

  try {
    await admin.messaging().send(message);
  } catch (err) {
    console.error("FCM Error:", err.message);
  }
};
