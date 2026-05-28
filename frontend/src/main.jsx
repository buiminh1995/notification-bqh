import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowUp, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://192.168.1.12:8001';

const emptyForm = {
  nhan_hieu: '',
  so_dang_ky: '',
  khach_hang: '',
  ngay_dang_ky: '',
  ngay_het_han: '',
  ngay_thong_bao: '',
};

const fields = [
  { key: 'nhan_hieu', label: 'Nhãn hiệu', type: 'text' },
  { key: 'so_dang_ky', label: 'Số đăng ký', type: 'text' },
  { key: 'khach_hang', label: 'Khách hàng', type: 'text' },
  { key: 'ngay_dang_ky', label: 'Ngày đăng ký', type: 'date' },
  { key: 'ngay_het_han', label: 'Ngày hết hạn', type: 'date' },
  { key: 'ngay_thong_bao', label: 'Ngày thông báo', type: 'date' },
];

const columns = [
  { key: 'nhan_hieu', label: 'Nhãn hiệu' },
  { key: 'so_dang_ky', label: 'Số đăng ký' },
  { key: 'khach_hang', label: 'Khách hàng' },
  { key: 'ngay_dang_ky', label: 'Ngày đăng ký' },
  { key: 'ngay_het_han', label: 'Ngày hết hạn' },
  { key: 'ngay_thong_bao', label: 'Ngày thông báo' },
];

function App() {
  const [activeTab, setActiveTab] = useState('create');
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState(emptyForm);
  const [sort, setSort] = useState({ key: 'ngay_thong_bao', direction: 'asc' });
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const sortedRows = useMemo(() => rows, [rows]);

  async function loadRows(nextSort = sort) {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        sort_by: nextSort.key,
        sort_dir: nextSort.direction,
      });
      const response = await fetch(`${API_URL}/notifications?${params}`);
      if (!response.ok) throw new Error('Không thể tải dữ liệu');
      setRows(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRows();
  }, []);

  function updateForm(key, value) {
    setForm((current) => {
      const updated = {
        ...current,
        [key]: value,
      };

      // Auto-fill ngay_thong_bao
      if (
        key === 'ngay_het_han' &&
        !current.ngay_thong_bao &&
        value
      ) {
        const expiryDate = new Date(value);

        expiryDate.setMonth(expiryDate.getMonth() - 6);

        updated.ngay_thong_bao =
          expiryDate.toISOString().split('T')[0];
      }

      return updated;
    });
  }

  function updateEditForm(key, value) {
    setEditForm((current) => ({ ...current, [key]: value }));
  }
   //Google Calendar section
  function createGoogleCalendarDates(dateString) {
    // Vietnam timezone UTC+7
    const start = new Date(`${dateString}T10:00:00+07:00`);
    const end = new Date(`${dateString}T11:00:00+07:00`);

    function formatGoogleDate(date) {
      return date
        .toISOString()
        .replace(/[-:]/g, "")
        .split(".")[0] + "Z";
    }

    return `${formatGoogleDate(start)}/${formatGoogleDate(end)}`;
  }

  function createGoogleCalendarLink(entry) {
    const baseUrl =
      "https://calendar.google.com/calendar/render?action=TEMPLATE";

    const params = new URLSearchParams({
      text: "Thông báo hết hạn nhãn hiệu: " + entry.nhan_hieu + " - " + entry.khach_hang,
      details: "Nhãn hiệu " + entry.nhan_hieu + " của " + entry.khach_hang + " sẽ hết hạn vào ngày " + entry.ngay_het_han,
      dates: `${createGoogleCalendarDates(entry.ngay_thong_bao)}`,
    });

    return `${baseUrl}&${params.toString()}`;
  }
  //End of Google Calendar section

async function submitForm(event) {
  event.preventDefault();

  setStatus('');
  setError('');

  try {
    const response = await fetch(`${API_URL}/notifications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    if (!response.ok) {
      throw new Error('Không thể lưu dữ liệu');
    }

    // Create Google Calendar link
    const calendarUrl = createGoogleCalendarLink(form);

    // Open Google Calendar
    window.open(calendarUrl, "_blank");

    setForm(emptyForm);
    setStatus('Đã thêm hồ sơ.');

    await loadRows();

    setActiveTab('list');
  } catch (err) {
    setError(err.message);
  }
}

  function changeSort(key) {
    const nextSort = {
      key,
      direction: sort.key === key && sort.direction === 'asc' ? 'desc' : 'asc',
    };
    setSort(nextSort);
    loadRows(nextSort);
  }

  function beginEdit(row) {
    setEditId(row.id);
    setEditForm({
      nhan_hieu: row.nhan_hieu,
      so_dang_ky: row.so_dang_ky,
      khach_hang: row.khach_hang,
      ngay_dang_ky: row.ngay_dang_ky,
      ngay_het_han: row.ngay_het_han,
      ngay_thong_bao: row.ngay_thong_bao,
    });
  }

  async function saveEdit(id) {
    setStatus('');
    setError('');
    try {
      const response = await fetch(`${API_URL}/notifications/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      if (!response.ok) throw new Error('Không thể cập nhật dữ liệu');
      setEditId(null);
      setStatus('Đã cập nhật hồ sơ.');
      await loadRows();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteRow(id) {
    if (!window.confirm('Xóa hồ sơ này?')) return;
    setStatus('');
    setError('');
    try {
      const response = await fetch(`${API_URL}/notifications/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Không thể xóa dữ liệu');
      setStatus('Đã xóa hồ sơ.');
      await loadRows();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <h1>BQH và Cộng sự</h1>
          <p>Quản lý thông báo gia hạn nhãn hiệu</p>
        </div>
        <nav className="tabs" aria-label="Main tabs">
          <button className={activeTab === 'create' ? 'active' : ''} onClick={() => setActiveTab('create')}>
            <Plus size={16} />
            Nhập dữ liệu
          </button>
          <button className={activeTab === 'list' ? 'active' : ''} onClick={() => setActiveTab('list')}>
            Danh sách
          </button>
        </nav>
      </header>

      {(status || error) && (
        <div className={`notice ${error ? 'error' : 'success'}`}>{error || status}</div>
      )}

      {activeTab === 'create' ? (
        <section className="panel">
          <form className="entry-form" onSubmit={submitForm}>
            {fields.map((field) => (
              <label key={field.key}>
                <span>{field.label}</span>
                <input
                  type={field.type}
                  value={form[field.key]}
                  onChange={(event) => updateForm(field.key, event.target.value)}
                  required
                />
              </label>
            ))}
            <div className="form-actions">
              <button className="primary" type="submit">
                <Save size={16} />
                Lưu hồ sơ
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="panel table-panel">
          <div className="table-header">
            <h2>Danh sách hồ sơ</h2>
            <button className="secondary" onClick={() => loadRows()} disabled={loading}>
              {loading ? 'Đang tải...' : 'Tải lại'}
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column.key}>
                      <button className="sort-button" onClick={() => changeSort(column.key)}>
                        {column.label}
                        {sort.key === column.key && (
                          sort.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
                        )}
                      </button>
                    </th>
                  ))}
                  <th className="actions-col">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {sortedRows.length === 0 ? (
                  <tr>
                    <td className="empty" colSpan={columns.length + 1}>
                      Chưa có dữ liệu
                    </td>
                  </tr>
                ) : (
                  sortedRows.map((row) => (
                    <tr key={row.id}>
                      {columns.map((column) => (
                        <td key={column.key}>
                          {editId === row.id ? (
                            <input
                              className="table-input"
                              type={column.key.startsWith('ngay_') ? 'date' : 'text'}
                              value={editForm[column.key]}
                              onChange={(event) => updateEditForm(column.key, event.target.value)}
                              required
                            />
                          ) : (
                            row[column.key]
                          )}
                        </td>
                      ))}
                      <td className="actions">
                        {editId === row.id ? (
                          <>
                            <button className="icon-button save" title="Lưu" onClick={() => saveEdit(row.id)}>
                              <Save size={16} />
                            </button>
                            <button className="icon-button" title="Hủy" onClick={() => setEditId(null)}>
                              <X size={16} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button className="icon-button" title="Sửa" onClick={() => beginEdit(row)}>
                              <Pencil size={16} />
                            </button>
                            <button className="icon-button danger" title="Xóa" onClick={() => deleteRow(row.id)}>
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
