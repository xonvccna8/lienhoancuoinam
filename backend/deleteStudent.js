const admin = require('firebase-admin');
const serviceAccount = require('./firebase-service-account.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function deleteStudent() {
  try {
    await db.collection('students_party_12d10').doc('25').delete();
    console.log('Đã xoá Trần Đức Hoàng Quân (ID: 25) khỏi cơ sở dữ liệu.');
    process.exit(0);
  } catch (error) {
    console.error('Lỗi khi xoá:', error);
    process.exit(1);
  }
}

deleteStudent();
