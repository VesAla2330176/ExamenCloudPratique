/**
 * Billet 22 - Configuration Firebase. Console Firebase > Parametres du projet >
 * Vos applications > Web (</>) : coller ici les valeurs affichees.
 */
export const firebaseConfig = {
  apiKey:            "AIzaSyAKGhZJHKEOzFiG0a9bMiqnPxQn-AkHPdE",
  authDomain:        "cloudexamenpratique.firebaseapp.com",
  projectId:         "cloudexamenpratique",
  storageBucket:     "cloudexamenpratique.firebasestorage.app",
  messagingSenderId: "477279577501",
  appId:             "1:477279577501:web:2457314af114fe137f7b74"
};

/** Faux tant que la configuration est vide : l'application reste alors 100 % locale. */
export function isFirebaseConfigured(): boolean {
  return firebaseConfig.apiKey !== "";
}
