import { useState, useEffect } from 'react';
import axios from 'axios';
import { Edit2, Save, Download } from 'lucide-react';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, HeadingLevel, AlignmentType } from 'docx';
import { saveAs } from 'file-saver';

const API_URL = '/api';

export default function Admin() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('adminAuth') === 'true');
  const [password, setPassword] = useState(() => localStorage.getItem('adminPass') || '');
  const [error, setError] = useState('');
  
  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      fetchStudents();
    }
  }, [isAuthenticated]);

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

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === '12d10@2025') {
      setIsAuthenticated(true);
      setError('');
      localStorage.setItem('adminAuth', 'true');
      localStorage.setItem('adminPass', password);
    } else {
      setError('Mật khẩu không đúng!');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    localStorage.removeItem('adminPass');
    setIsAuthenticated(false);
    setPassword('');
  };

  const handlePaymentChange = async (id, currentValue) => {
    const newValue = !currentValue;
    setStudents(prev => prev.map(student => 
      student.id === id ? { ...student, hasPaid: newValue } : student
    ));

    try {
      await axios.post(`${API_URL}/students/update-payment`, {
        id,
        hasPaid: newValue,
        password: password
      });
    } catch (error) {
      console.error("Lỗi cập nhật đóng tiền:", error);
      setStudents(prev => prev.map(student => 
        student.id === id ? { ...student, hasPaid: currentValue } : student
      ));
      alert("Lỗi khi cập nhật trạng thái đóng tiền.");
    }
  };

  const handleCommitmentChange = async (id, currentValue) => {
    const newValue = !currentValue;
    setStudents(prev => prev.map(student => 
      student.id === id ? { ...student, parentCommitted: newValue } : student
    ));

    try {
      // Dùng chung api update-participation vì không cần bảo mật gắt gao như tiền bạc,
      // hoặc có thể dùng chung nếu không yêu cầu pass. Nhưng nếu trang admin đã có pass, 
      // ta có thể tái sử dụng update-participation (api public).
      await axios.post(`${API_URL}/students/update-participation`, {
        id,
        field: 'parentCommitted',
        value: newValue
      });
    } catch (error) {
      console.error("Lỗi cập nhật cam kết:", error);
      setStudents(prev => prev.map(student => 
        student.id === id ? { ...student, parentCommitted: currentValue } : student
      ));
      alert("Lỗi khi cập nhật trạng thái cam kết.");
    }
  };

  const handleEditClick = (student) => {
    setEditingId(student.id);
    setEditName(student.name);
  };

  const handleSaveName = async (id) => {
    if (!editName.trim()) {
      alert("Tên không được để trống");
      return;
    }
    
    const oldStudent = students.find(s => s.id === id);
    
    // Optimistic Update
    setStudents(prev => prev.map(student => 
      student.id === id ? { ...student, name: editName } : student
    ));
    setEditingId(null);

    try {
      await axios.post(`${API_URL}/students/update-name`, {
        id,
        name: editName,
        password: password
      });
    } catch (error) {
      console.error("Lỗi cập nhật tên:", error);
      // Revert lại
      setStudents(prev => prev.map(student => 
        student.id === id ? { ...student, name: oldStudent.name } : student
      ));
      alert("Lỗi khi cập nhật tên học sinh.");
    }
  };

  const exportToWord = async (filterType = 'all') => {
    let filteredStudents = students;
    let titlePrefix = "DANH SÁCH TỔNG HỢP";
    
    if (filterType === 'participating') {
      filteredStudents = students.filter(s => s.studentParticipating || s.parentParticipating);
      titlePrefix = "DANH SÁCH THAM GIA";
    } else if (filterType === 'not-participating') {
      filteredStudents = students.filter(s => !s.studentParticipating && !s.parentParticipating);
      titlePrefix = "DANH SÁCH KHÔNG THAM GIA";
    }

    const totalFiltered = filteredStudents.length;

    const tableRows = [
      new TableRow({
        children: [
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "STT", bold: true })] })], width: { size: 5, type: WidthType.PERCENTAGE } }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Họ và tên", bold: true })] })], width: { size: 25, type: WidthType.PERCENTAGE } }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "HS Tham gia", bold: true })] })], width: { size: 15, type: WidthType.PERCENTAGE } }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "PH Tham gia", bold: true })] })], width: { size: 15, type: WidthType.PERCENTAGE } }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "PH Cam kết", bold: true })] })], width: { size: 20, type: WidthType.PERCENTAGE } }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Đã đóng tiền", bold: true })] })], width: { size: 20, type: WidthType.PERCENTAGE } }),
        ],
      }),
      ...filteredStudents.map((student, index) => {
        return new TableRow({
          children: [
            new TableCell({ children: [new Paragraph(String(index + 1))] }),
            new TableCell({ children: [new Paragraph(student.name)] }),
            new TableCell({ children: [new Paragraph(student.studentParticipating ? "Có" : "Không")] }),
            new TableCell({ children: [new Paragraph(student.parentParticipating ? "Có" : "Không")] }),
            new TableCell({ children: [new Paragraph(student.parentCommitted ? "Đã cam kết" : "Chưa")] }),
            new TableCell({ children: [new Paragraph(student.hasPaid ? "Rồi" : "Chưa")] }),
          ],
        });
      })
    ];

    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          new Paragraph({
            text: `${titlePrefix} LIÊN HOAN LỚP 12D10`,
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),
          new Paragraph({
            children: [
              new TextRun({ text: `TỔNG SỐ: ${totalFiltered} NGƯỜI`, bold: true, size: 28 }),
            ],
            spacing: { after: 200 },
          }),
          new Paragraph({ text: filterType === 'all' ? `- Số người chưa đóng tiền: ${students.length - students.filter(s => s.hasPaid).length}` : "" }),
          new Paragraph({ text: "", spacing: { after: 400 } }),
          new Table({
            rows: tableRows,
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 },
              insideHorizontal: { style: BorderStyle.SINGLE, size: 1 },
              insideVertical: { style: BorderStyle.SINGLE, size: 1 },
            },
          }),
        ],
      }],
    });

    const fileName = filterType === 'all' 
      ? "Tong_Hop_Lien_Hoan_12D10.docx" 
      : (filterType === 'participating' ? "Tham_Gia_12D10.docx" : "Khong_Tham_Gia_12D10.docx");

    const blob = await Packer.toBlob(doc);
    saveAs(blob, fileName);
  };

  if (!isAuthenticated) {
    return (
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '70vh', gap: '20px'}}>
        <h2 className="title" style={{fontSize: '3rem', marginBottom: '10px'}}>TRANG GIÁO VIÊN</h2>
        <h3 style={{fontSize: '1.5rem', fontWeight: '500', color: '#ffdf00', marginBottom: '20px'}}>
          Giáo viên chủ nhiệm: Thầy Nguyễn Văn Xô
        </h3>
        <form onSubmit={handleLogin} style={{display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center', width: '100%', maxWidth: '400px'}}>
          <input 
            type="password" 
            placeholder="Nhập mật khẩu bảo vệ..." 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-glass"
            style={{padding: '15px 20px', fontSize: '1.2rem', width: '100%', maxWidth: '100%'}}
          />
          {error && <p style={{color: '#ff4d4f', margin: 0, fontSize: '1.1rem'}}>{error}</p>}
          <button type="submit" className="btn btn-primary" style={{padding: '12px 30px', fontSize: '1.2rem', width: '100%'}}>
            Xác nhận Đăng Nhập
          </button>
        </form>
      </div>
    );
  }

  if (loading) return <div className="loader"></div>;

  const totalStudents = students.filter(s => s.studentParticipating).length;
  const totalParents = students.filter(s => s.parentParticipating).length;
  const totalPaid = students.filter(s => s.hasPaid).length;
  const totalUnpaid = students.length - totalPaid;

  return (
    <div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '15px'}}>
        <h1 className="title" style={{fontSize: '2.5rem', margin: 0}}>QUẢN LÝ LIÊN HOAN</h1>
        <div style={{display: 'flex', gap: '10px', flexWrap: 'wrap'}}>
          <button onClick={handleLogout} className="btn" style={{backgroundColor: 'rgba(255, 77, 79, 0.2)', color: '#ff4d4f', border: '1px solid rgba(255, 77, 79, 0.5)', padding: '10px 20px', fontSize: '1.1rem', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center'}}>
            Đăng xuất
          </button>
        </div>
      </div>
      
      <div style={{marginBottom: '20px', textAlign: 'center'}}>
        <h3 style={{fontSize: '1.5rem', fontWeight: '500', color: '#ffdf00', margin: 0}}>
          Giáo viên chủ nhiệm: Thầy Nguyễn Văn Xô
        </h3>
      </div>

      {/* Nút xuất file Word */}
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '15px', marginBottom: '25px'}}>
        <button onClick={() => exportToWord('all')} className="btn btn-primary" style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 20px', fontSize: '1.1rem', backgroundColor: 'rgba(56, 189, 248, 0.2)', border: '1px solid rgba(56, 189, 248, 0.5)'}}>
          <Download size={20} /> Danh sách Tổng hợp
        </button>
        <button onClick={() => exportToWord('participating')} className="btn btn-primary" style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 20px', fontSize: '1.1rem', backgroundColor: 'rgba(74, 222, 128, 0.2)', border: '1px solid rgba(74, 222, 128, 0.5)', color: '#4ade80'}}>
          <Download size={20} /> Danh sách Tham Gia
        </button>
        <button onClick={() => exportToWord('not-participating')} className="btn btn-primary" style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 20px', fontSize: '1.1rem', backgroundColor: 'rgba(255, 77, 79, 0.2)', border: '1px solid rgba(255, 77, 79, 0.5)', color: '#ff4d4f'}}>
          <Download size={20} /> Danh sách Không Tham Gia
        </button>
      </div>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div>Học sinh tham gia</div>
          <div className="stat-value">{totalStudents}</div>
        </div>
        <div className="stat-card">
          <div>Phụ huynh tham gia</div>
          <div className="stat-value">{totalParents}</div>
        </div>
        <div className="stat-card" style={{borderColor: 'rgba(74, 222, 128, 0.5)'}}>
          <div>Đã đóng tiền</div>
          <div className="stat-value" style={{color: '#4ade80'}}>{totalPaid}</div>
        </div>
        <div className="stat-card" style={{borderColor: 'rgba(255, 77, 79, 0.5)'}}>
          <div>Chưa đóng tiền</div>
          <div className="stat-value" style={{color: '#ff4d4f'}}>{totalUnpaid}</div>
        </div>
      </div>

      <div className="glass-table-container">
        <table>
          <thead>
            <tr>
              <th>STT</th>
              <th>Họ và tên</th>
              <th style={{textAlign: 'center'}}>HS Tham gia</th>
              <th style={{textAlign: 'center'}}>PH Tham gia</th>
              <th style={{textAlign: 'center', color: '#ffdf00'}}>PH Cam kết</th>
              <th style={{textAlign: 'center', color: '#4ade80'}}>Đóng tiền</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student, index) => (
              <tr key={student.id}>
                <td>{index + 1}</td>
                <td style={{fontWeight: '600'}}>
                  {editingId === student.id ? (
                    <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                      <input 
                        type="text" 
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="input-glass"
                        style={{padding: '5px 10px', fontSize: '1rem', width: 'auto'}}
                        autoFocus
                      />
                      <button onClick={() => handleSaveName(student.id)} className="icon-btn" title="Lưu">
                        <Save size={18} color="#4ade80" />
                      </button>
                    </div>
                  ) : (
                    <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                      {student.name}
                      <button onClick={() => handleEditClick(student)} className="icon-btn" title="Sửa tên">
                        <Edit2 size={16} color="rgba(255, 255, 255, 0.6)" />
                      </button>
                    </div>
                  )}
                </td>
                <td style={{textAlign: 'center'}}>
                  {student.studentParticipating ? '✅' : '❌'}
                </td>
                <td style={{textAlign: 'center'}}>
                  {student.parentParticipating ? '✅' : '❌'}
                </td>
                <td>
                  <div className="checkbox-container">
                    <input 
                      type="checkbox" 
                      className="custom-checkbox"
                      checked={student.parentCommitted || false}
                      onChange={() => handleCommitmentChange(student.id, student.parentCommitted || false)}
                    />
                  </div>
                </td>
                <td>
                  <div className="checkbox-container">
                    <input 
                      type="checkbox" 
                      className="custom-checkbox"
                      checked={student.hasPaid}
                      onChange={() => handlePaymentChange(student.id, student.hasPaid)}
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
