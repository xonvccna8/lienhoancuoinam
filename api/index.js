const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
const studentsList = require('./studentsData');

const app = express();
app.use(cors());
app.use(express.json());

// Firebase Admin khởi tạo qua Environment Variables trên Vercel
let serviceAccount;

try {
  // Ưu tiên đọc từ biến môi trường (Vercel)
  if (process.env.FIREBASE_PRIVATE_KEY) {
    serviceAccount = {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'), // Xử lý xuống dòng
    };
  } else {
    // Chạy cục bộ
    serviceAccount = require('./firebase-service-account.json');
  }

  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
  }
} catch (error) {
  console.error("Lỗi cấu hình Firebase:", error);
}

const db = admin.firestore();
const studentsCollection = db.collection('students_party_12d10');
const configCollection = db.collection('system_config');

// API Khởi tạo dữ liệu gốc
app.get('/api/init', async (req, res) => {
  try {
    const snapshot = await studentsCollection.limit(1).get();
    if (snapshot.empty) {
      const batch = db.batch();
      studentsList.forEach(student => {
        const docRef = studentsCollection.doc(student.id.toString());
        batch.set(docRef, {
          id: student.id,
          name: student.name,
          studentParticipating: false,
          parentParticipating: false,
          hasPaid: false
        });
      });
      await batch.commit();
      return res.json({ success: true, message: "Khởi tạo dữ liệu thành công!" });
    }
    res.json({ success: true, message: "Dữ liệu đã tồn tại." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// API Lấy danh sách học sinh
app.get('/api/students', async (req, res) => {
  try {
    const snapshot = await studentsCollection.orderBy('id').get();
    const students = [];
    snapshot.forEach(doc => {
      students.push({ id_doc: doc.id, ...doc.data() });
    });
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: 'Lỗi khi lấy dữ liệu' });
  }
});

// API Cấu hình trạng thái (Khóa danh sách)
app.get('/api/config', async (req, res) => {
  try {
    const doc = await configCollection.doc('status').get();
    if (!doc.exists) {
      return res.json({ isLocked: false });
    }
    res.json(doc.data());
  } catch (error) {
    res.status(500).json({ error: 'Lỗi lấy cấu hình' });
  }
});

app.post('/api/config/toggle-lock', async (req, res) => {
  const { password, isLocked } = req.body;
  if (password !== '12d10@2025') return res.status(403).json({ error: 'Sai mật khẩu!' });
  try {
    await configCollection.doc('status').set({ isLocked });
    res.json({ success: true, isLocked });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi cập nhật cấu hình' });
  }
});

// API Cập nhật trạng thái tham gia
app.post('/api/students/update-participation', async (req, res) => {
  const { id, field, value, password } = req.body;
  const isAdmin = password === '12d10@2025';

  try {
    const configDoc = await configCollection.doc('status').get();
    const isLocked = configDoc.exists ? configDoc.data().isLocked : false;

    if (isLocked && !isAdmin) {
      return res.status(403).json({ error: 'Danh sách đã bị giáo viên chốt. Không thể thay đổi.' });
    }

    if (value === false && !isAdmin) {
      return res.status(403).json({ error: 'Không thể tự hủy đăng ký. Vui lòng liên hệ giáo viên!' });
    }

    const docRef = studentsCollection.doc(id.toString());
    await docRef.update({
      [field]: value
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi cập nhật dữ liệu' });
  }
});

// API Cập nhật trạng thái đóng tiền (Dành cho giáo viên)
app.post('/api/students/update-payment', async (req, res) => {
  const { id, hasPaid, password } = req.body;
  
  if (password !== '12d10@2025') {
    return res.status(403).json({ error: 'Sai mật khẩu!' });
  }

  try {
    const docRef = studentsCollection.doc(id.toString());
    await docRef.update({ hasPaid });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi cập nhật trạng thái đóng tiền' });
  }
});

// API Cập nhật tên học sinh (Dành cho giáo viên)
app.post('/api/students/update-name', async (req, res) => {
  const { id, name, password } = req.body;
  
  if (password !== '12d10@2025') {
    return res.status(403).json({ error: 'Sai mật khẩu!' });
  }

  try {
    const docRef = studentsCollection.doc(id.toString());
    await docRef.update({ name });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi cập nhật tên học sinh' });
  }
});

// Export cho Vercel Serverless
module.exports = app;
