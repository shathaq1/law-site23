import React, { useState, useEffect } from 'react';
import { auth, db } from './firebaseConfig'; 
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "firebase/auth";
import { collection, query, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc } from "firebase/firestore";

const LawyerApp = () => {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  // حقول إضافة قضية جديدة
  const [caseTitle, setCaseTitle] = useState("");
  const [caseDate, setCaseDate] = useState("");
  const [caseNotes, setCaseNotes] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      const q = query(collection(db, "cases"));
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const casesData = [];
        querySnapshot.forEach((doc) => {
          casesData.push({ ...doc.data(), id: doc.id });
        });
        setCases(casesData);
      });
      return () => unsubscribe();
    }
  }, [user]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      alert("خطأ في الدخول: تأكدي من البيانات");
    }
  };

  // دالة إضافة قضية جديدة للقاعدة
  const handleAddCase = async (e) => {
    e.preventDefault();
    if (!caseTitle || !caseDate) return alert("يرجى ملء البيانات الأساسية");
    
    try {
      await addDoc(collection(db, "cases"), {
        title: caseTitle,
        deadline: caseDate,
        notes: caseNotes,
        createdAt: serverTimestamp(),
        userId: user.uid
      });
      setCaseTitle(""); setCaseDate(""); setCaseNotes("");
      alert("تمت إضافة القضية بنجاح");
    } catch (error) {
      alert("خطأ في الإضافة: " + error.message);
    }
  };

  const deleteCase = async (id) => {
    if(window.confirm("هل أنتِ متأكدة من حذف هذه القضية؟")) {
      await deleteDoc(doc(db, "cases", id));
    }
  };

  if (loading) return <div style={styles.loading}>جاري تحميل نظام معراج...</div>;

  if (!user) {
    return (
      <div style={styles.authContainer}>
        <div style={styles.authCard}>
          <h1 style={styles.logoText}>Lawyer</h1>
          <form onSubmit={handleLogin}>
            <input type="email" placeholder="البريد الإلكتروني" style={styles.input} onChange={(e) => setEmail(e.target.value)} required />
            <input type="password" placeholder="كلمة المرور" style={styles.input} onChange={(e) => setPassword(e.target.value)} required />
            <button type="submit" style={styles.primaryButton}>دخول</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.dashboardContainer}>
      <header style={styles.header}>
        <h2>لوحة تحكم معراج ⚖️</h2>
        <button onClick={() => signOut(auth)} style={styles.logoutButton}>خروج</button>
      </header>

      <div style={styles.mainGrid}>
        {/* قسم إضافة قضية جديدة */}
        <section style={styles.card}>
          <h3>➕ إضافة قضية / موعد جديد</h3>
          <form onSubmit={handleAddCase} style={styles.form}>
            <input value={caseTitle} onChange={(e) => setCaseTitle(e.target.value)} placeholder="اسم القضية / رقمها" style={styles.inputField} />
            <input type="date" value={caseDate} onChange={(e) => setCaseDate(e.target.value)} style={styles.inputField} />
            <textarea value={caseNotes} onChange={(e) => setCaseNotes(e.target.value)} placeholder="ملاحظات الجلسة أو الاعتراض..." style={styles.textArea} />
            <button type="submit" style={styles.addButton}>حفظ القضية</button>
          </form>
        </section>

        {/* قسم عرض القضايا والمواعيد */}
        <section style={styles.card}>
          <h3>📅 المواعيد والاعتراضات القادمة</h3>
          <div style={styles.caseList}>
{cases.length === 0 ? <p>لا توجد بيانات حالياً</p> : cases.map(item => {
              const daysLeft = Math.ceil((new Date(item.deadline) - new Date()) / (1000 * 60 * 60 * 24));
              return (
                <div key={item.id} style={{...styles.caseItem, borderRight: daysLeft <= 5 ? '5px solid #ff4d4d' : '5px solid #4CAF50'}}>
                  <div style={{display:'flex', justifyContent:'space-between'}}>
                    <strong>{item.title}</strong>
                    <button onClick={() => deleteCase(item.id)} style={styles.delBtn}>🗑️</button>
                  </div>
                  <p style={{fontSize: '13px', color: '#94a3b8'}}>التاريخ: {item.deadline}</p>
                  <p style={{fontSize: '12px', background: '#0f172a', padding: '5px', borderRadius: '5px'}}>{item.notes || "لا توجد ملاحظات"}</p>
                  <span style={{color: daysLeft <= 5 ? '#ff4d4d' : '#4CAF50', fontWeight: 'bold'}}>
                    {daysLeft > 0 ? `باقي ${daysLeft} يوم` : "انتهى الموعد"}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

const styles = {
  loading: { color: 'white', textAlign: 'center', marginTop: '100px', fontSize: '20px' },
  authContainer: { height: '100vh', backgroundColor: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl' },
  authCard: { backgroundColor: '#1e293b', padding: '40px', borderRadius: '20px', width: '350px', textAlign: 'center' },
  logoText: { color: '#60a5fa', marginBottom: '20px' },
  input: { width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '8px', border: '1px solid #334155', backgroundColor: '#0f172a', color: 'white' },
  primaryButton: { width: '100%', padding: '12px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  dashboardContainer: { minHeight: '100vh', backgroundColor: '#0f172a', color: 'white', padding: '20px', direction: 'rtl' },
  header: { display: 'flex', justifyContent: 'space-between', marginBottom: '30px', padding: '15px', backgroundColor: '#1e293b', borderRadius: '12px' },
  logoutButton: { backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 20px', borderRadius: '8px', cursor: 'pointer' },
  mainGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' },
  card: { backgroundColor: '#1e293b', padding: '20px', borderRadius: '15px', border: '1px solid #334155' },
  form: { display: 'flex', flexDirection: 'column', gap: '10px' },
  inputField: { padding: '12px', borderRadius: '8px', border: '1px solid #334155', backgroundColor: '#0f172a', color: 'white' },
  textArea: { padding: '12px', borderRadius: '8px', border: '1px solid #334155', backgroundColor: '#0f172a', color: 'white', minHeight: '80px' },
  addButton: { padding: '12px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  caseList: { marginTop: '15px' },
  caseItem: { backgroundColor: '#0f172a', padding: '15px', borderRadius: '8px', marginBottom: '10px' },
  delBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px' }
};

export default LawyerApp;
