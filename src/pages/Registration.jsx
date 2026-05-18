import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = '/api';

export default function Registration() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await axios.get(`${API_URL}/students`);
      setStudents(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu:", error);
      setLoading(false);
    }
  };

  const handleCheckboxChange = async (id, field, currentValue) => {
    const newValue = !currentValue;
    // Cập nhật UI ngay lập tức để cảm giác mượt mà (Optimistic Update)
    setStudents(prev => prev.map(student => 
      student.id === id ? { ...student, [field]: newValue } : student
    ));

    // Gọi API lưu vào DB
    try {
      await axios.post(`${API_URL}/students/update-participation`, {
        id,
        field,
        value: newValue
      });
    } catch (error) {
      console.error("Lỗi cập nhật:", error);
      // Revert lại nếu lỗi
      setStudents(prev => prev.map(student => 
        student.id === id ? { ...student, [field]: currentValue } : student
      ));
      alert("Có lỗi xảy ra khi lưu dữ liệu. Vui lòng thử lại!");
    }
  };

  if (loading) return <div className="loader"></div>;

  return (
    <div>
      <h1 className="title">12D10 LIÊN HOAN CUỐI NĂM</h1>
      
      <div className="glass-table-container">
        <table>
          <thead>
            <tr>
              <th>STT</th>
              <th>Họ và tên</th>
              <th style={{textAlign: 'center'}}>Học sinh tham gia</th>
              <th style={{textAlign: 'center'}}>Phụ huynh tham gia</th>
              <th style={{textAlign: 'center', color: '#ffdf00'}}>Phụ huynh cam kết</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student, index) => (
              <tr key={student.id}>
                <td>{index + 1}</td>
                <td style={{fontWeight: '600'}}>{student.name}</td>
                <td>
                  <div className="checkbox-container">
                    <input 
                      type="checkbox" 
                      className="custom-checkbox"
                      checked={student.studentParticipating}
                      onChange={() => handleCheckboxChange(student.id, 'studentParticipating', student.studentParticipating)}
                    />
                  </div>
                </td>
                <td>
                  <div className="checkbox-container">
                    <input 
                      type="checkbox" 
                      className="custom-checkbox"
                      checked={student.parentParticipating}
                      onChange={() => handleCheckboxChange(student.id, 'parentParticipating', student.parentParticipating)}
                    />
                  </div>
                </td>
                <td>
                  <div className="checkbox-container">
                    <input 
                      type="checkbox" 
                      className="custom-checkbox"
                      checked={student.parentCommitted || false}
                      onChange={() => handleCheckboxChange(student.id, 'parentCommitted', student.parentCommitted || false)}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
