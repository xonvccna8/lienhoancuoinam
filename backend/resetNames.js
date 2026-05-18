const admin = require('firebase-admin');
const serviceAccount = require('./firebase-service-account.json');
const studentsList = require('./studentsData');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function resetNames() {
  try {
    console.log("Đang tiến hành khôi phục toàn bộ tên đầy đủ của học sinh...");
    const batch = db.batch();
    
    studentsList.forEach(student => {
      const docRef = db.collection('students_party_12d10').doc(student.id.toString());
      // Chỉ cập nhật lại field name
      batch.update(docRef, { name: student.name });
    });

    await batch.commit();
    console.log("Đã khôi phục thành công toàn bộ họ tên đầy đủ!");
    process.exit(0);
  } catch (error) {
    console.error("Lỗi khi khôi phục tên:", error);
    process.exit(1);
  }
}

resetNames();
