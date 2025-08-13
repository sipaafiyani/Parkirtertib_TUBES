// Use web Firebase for all platforms (simpler for prototype)
const { initializeApp } = require('firebase/app');
const { getFirestore } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyBxvDxQhfsJ4U0VaTITeI4Gphr9DmJyjgg",
  authDomain: "parkirtertib-a381e.firebaseapp.com",
  projectId: "parkirtertib-a381e",
  storageBucket: "parkirtertib-a381e.firebasestorage.app",
  messagingSenderId: "141148617022",
  appId: "1:141148617022:ios:ab0665234d13890d91146f"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };
export default { db };