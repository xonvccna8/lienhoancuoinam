import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = '/api';

export default function Registration() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [studentsRes, configRes] = await Promise.all([
        axios.get(`${API_URL}/students`),
        axios.get(`${API_URL}/config`)
      ]);
      setStudents(studentsRes.data);
      setIsLocked(configRes.data.isLocked || false);
      setLoading(false);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu:", error);
      setLoading(false);
    }
  };

  const handleCheckboxChange = async (id, field, currentValue) => {
    if (isLocked) {
      alert("Danh sách đã được giáo viên chốt. Không thể thay đổi!");
      return;
    }

    if (currentValue === true) {
      alert("Bạn không thể tự hủy đăng ký/cam kết. Vui lòng liên hệ giáo viên chủ nhiệm nếu muốn thay đổi!");
      return;
    }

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

      {isLocked && (
        <div style={{ backgroundColor: 'rgba(255, 77, 79, 0.2)', border: '2px solid #ff4d4f', padding: '15px', borderRadius: '12px', textAlign: 'center', marginBottom: '20px' }}>
          <h2 style={{ color: '#ff4d4f', margin: 0, textTransform: 'uppercase' }}>⚠️ Danh sách đã được giáo viên chốt ⚠️</h2>
          <p style={{ margin: '10px 0 0 0', color: '#fff' }}>Bạn không thể chỉnh sửa thêm. Vui lòng liên hệ giáo viên chủ nhiệm nếu có sai sót.</p>
        </div>
      )}

      {/* Bản Xác Nhận Đồng Hành */}
      <div className="glass-panel" style={{ padding: '25px', marginBottom: '30px', textAlign: 'left', background: 'rgba(255, 255, 255, 0.05)' }}>
        <div style={{ textAlign: 'center', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: '15px', fontSize: '0.95rem' }}>
            <div style={{ textAlign: 'center', flex: 1, minWidth: '250px' }}>
              <strong style={{ display: 'block' }}>BAN ĐẠI DIỆN HỘI CMHS TRƯỜNG THPT CON CUÔNG</strong>
              <strong style={{ display: 'block', textDecoration: 'underline' }}>BAN ĐẠI DIỆN HỘI CMHS LỚP 12 D9</strong>
            </div>
            <div style={{ textAlign: 'center', flex: 1, minWidth: '250px' }}>
              <strong style={{ display: 'block' }}>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</strong>
              <strong style={{ display: 'block', textDecoration: 'underline' }}>Độc Lập – Tự Do – Hạnh Phúc</strong>
            </div>
          </div>
          <h2 style={{ fontSize: '1.8rem', margin: '20px 0 5px 0' }}>BẢN XÁC NHẬN ĐỒNG HÀNH</h2>
          <p style={{ fontStyle: 'italic', margin: 0 }}>(V/v đảm bảo an toàn cho học sinh tham gia Lễ chia tay, ra trường Khối 12)</p>
        </div>

        <div style={{ lineHeight: '1.6', fontSize: '1.05rem', padding: '0 10px', maxHeight: '400px', overflowY: 'auto' }}>
          <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
            <strong>Kính gửi:</strong>
            <div>
              <div>Ban đại diện Cha mẹ học sinh Trường THPT Con Cuông</div>
              <div>Ban đại diện Cha mẹ học sinh Lớp 12 D9</div>
            </div>
          </div>
          <p>
            Chúng tôi là phụ huynh của học sinh Lớp 12 D9 có con tham gia Lễ chia tay, ra trường Khối 12 do Ban đại diện CMHS trường THPT Con Cuông tổ chức. Để buổi Lễ của các con diễn ra trọn vẹn, ý nghĩa và an toàn tuyệt đối, tôi xin cam kết và chịu trách nhiệm về các nội dung sau:
          </p>
          <p><strong>1. Về việc sử dụng rượu, bia, chất kích thích</strong></p>
          <ul>
            <li><strong>Nhắc nhở con:</strong> Quán triệt tuyệt đối con không sử dụng rượu, bia, thức uống có cồn hoặc chất kích thích trước, trong và sau khi diễn ra buổi lễ.</li>
            <li><strong>Quản lý sau lễ:</strong> Chủ động quản lý con em mình sau khi chương trình chính thức kết thúc, không để xảy ra tình trạng tụ tập uống rượu bia tự phát.</li>
          </ul>
          <p><strong>2. Về việc tham gia giao thông</strong></p>
          <ul>
            <li><strong>Phương tiện di chuyển:</strong> Đảm bảo con di chuyển đến buổi lễ và về nhà bằng phương tiện an toàn.</li>
            <li><strong>Tuân thủ luật:</strong> Không giao xe máy dung tích xi-lanh trên 50cm³ cho con nếu con chưa có giấy phép lái xe theo quy định.</li>
          </ul>
          <p><strong>3. Về trách nhiệm dân sự</strong></p>
          <p style={{ textIndent: '20px' }}>
            Gia đình hoàn toàn chịu trách nhiệm trước pháp luật nếu để xảy ra các sự việc đáng tiếc liên quan đến vi phạm giao thông hoặc sử dụng chất cấm do lỗi chủ quan của học sinh và gia đình ngoài phạm vi quản lý của ban tổ chức.
          </p>
          <p style={{ textIndent: '20px', fontWeight: 'bold' }}>
            Chúng tôi đã đọc, hiểu rõ và hoàn toàn nhất trí với các nội dung trên.
          </p>
        </div>
      </div>
      
      <h2 style={{ textAlign: 'center', marginBottom: '15px', color: '#ffdf00' }}>DANH SÁCH ĐĂNG KÝ VÀ XÁC NHẬN</h2>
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
                  <div className={`checkbox-container ${student.studentParticipating || isLocked ? 'disabled-checkbox' : ''}`}>
                    <input 
                      type="checkbox" 
                      className="custom-checkbox"
                      checked={student.studentParticipating}
                      onChange={() => handleCheckboxChange(student.id, 'studentParticipating', student.studentParticipating)}
                      disabled={student.studentParticipating || isLocked}
                    />
                  </div>
                </td>
                <td>
                  <div className={`checkbox-container ${student.parentParticipating || isLocked ? 'disabled-checkbox' : ''}`}>
                    <input 
                      type="checkbox" 
                      className="custom-checkbox"
                      checked={student.parentParticipating}
                      onChange={() => handleCheckboxChange(student.id, 'parentParticipating', student.parentParticipating)}
                      disabled={student.parentParticipating || isLocked}
                    />
                  </div>
                </td>
                <td>
                  <div className={`checkbox-container ${student.parentCommitted || isLocked ? 'disabled-checkbox' : ''}`}>
                    <input 
                      type="checkbox" 
                      className="custom-checkbox"
                      checked={student.parentCommitted || false}
                      onChange={() => handleCheckboxChange(student.id, 'parentCommitted', student.parentCommitted || false)}
                      disabled={student.parentCommitted || isLocked}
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
