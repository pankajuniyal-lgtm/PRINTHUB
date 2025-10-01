// App.jsx
import React, { useState } from "react";
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// ✅ Firebase Config (yours)
const firebaseConfig = {
  apiKey: "AIzaSyDfH_o-8llhipKEnVl0-W9MdXorDlzRx24",
  authDomain: "adfitya.firebaseapp.com",
  projectId: "adfitya",
  storageBucket: "adfitya.firebasestorage.app",
  messagingSenderId: "1039760407457",
  appId: "1:1039760407457:web:906340eca04a69383d29e0",
  measurementId: "G-N05H5E9RRP",
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
if (typeof window !== "undefined") {
  getAnalytics(app); // Analytics only works in browser
}

export default function App() {
  const [mainOption, setMainOption] = useState("");
  const [subOptions, setSubOptions] = useState([]);

  // ✅ Only Paeonia & Carnesia with C1–C16
  const data = {
    Paeonia: Array.from({ length: 16 }, (_, i) => `C${i + 1}`),
    Carnesia: Array.from({ length: 16 }, (_, i) => `C${i + 1}`),
  };

  const handleMainChange = (e) => {
    const selected = e.target.value;
    setMainOption(selected);
    setSubOptions(data[selected] || []);
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h2>Firebase Dropdown Example</h2>

      {/* Main Dropdown */}
      <label>Main Option: </label>
      <select value={mainOption} onChange={handleMainChange}>
        <option value="">-- Select --</option>
        {Object.keys(data).map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

      <br />
      <br />

      {/* Sub Dropdown */}
      <label>Sub Option: </label>
      <select disabled={!mainOption}>
        <option value="">-- Select --</option>
        {subOptions.map((sub) => (
          <option key={sub} value={sub}>
            {sub}
          </option>
        ))}
      </select>
    </div>
  );
}
