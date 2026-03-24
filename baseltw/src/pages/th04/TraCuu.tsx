import { Button, Form, Input, DatePicker, Card, Table, Descriptions, Modal, message } from 'antd';
import { useModel } from 'umi';
import { useState, useEffect } from 'react';
import { SearchOutlined, EyeOutlined } from '@ant-design/icons';
import moment from 'moment';

const TraCuuComponent = () => {
  const { vanBangs, quyetDinhs, saveQuyetDinhs, truongThongTins, getData } = useModel('th04' as any);
  const [form] = Form.useForm();
  const [results, setResults] = useState<TH04.ThongTinVanBang[]>([]);
  const [selectedVB, setSelectedVB] = useState<TH04.ThongTinVanBang | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  useEffect(() => {
    getData();
  }, []);

  interface ISearchInput {
    soHieuVanBang?: string;
    soVaoSo?: string;
    maSinhVien?: string;
    hoTen?: string;
    ngaySinh?: string;
  }

  const handleSearch = (values: any) => {
    // 1. Chuẩn hóa dữ liệu đầu vào từ Form
    const searchInput: ISearchInput = {
      soHieuVanBang: values.soHieuVanBang?.toString().trim(),
      soVaoSo: values.soVaoSo?.toString().trim(),
      maSinhVien: values.maSinhVien?.trim(),
      hoTen: values.hoTen?.trim().toLowerCase(),
      // Chuyển Moment object sang string "YYYY-MM-DD" để khớp với DB
      ngaySinh: values.ngaySinh ? values.ngaySinh.format('YYYY-MM-DD') : undefined,
    };

    // 2. Lấy danh sách các trường có nhập dữ liệu (Fix lỗi TypeScript index)
    const activeFields = (Object.keys(searchInput) as Array<keyof ISearchInput>).filter(
      (key) => searchInput[key] !== undefined && searchInput[key] !== '',
    );

    // Yêu cầu nhập ít nhất 2 tham số
    if (activeFields.length < 2) {
      message.warning('Vui lòng nhập ít nhất 2 tham số để tìm kiếm!');
      return;
    }

    // 3. Thực hiện lọc dữ liệu từ danh sách văn bằng
    const filtered = vanBangs.filter((vb: TH04.ThongTinVanBang) => {
      if (searchInput.soHieuVanBang && String(vb.soHieuVanBang).trim() !== searchInput.soHieuVanBang) {
        return false;
      }
      if (searchInput.soVaoSo && String(vb.soVaoSo).trim() !== searchInput.soVaoSo) {
        return false;
      }
      if (searchInput.maSinhVien && vb.maSinhVien !== searchInput.maSinhVien) {
        return false;
      }
      if (searchInput.hoTen && !vb.hoTen.toLowerCase().includes(searchInput.hoTen)) {
        return false;
      }
      if (searchInput.ngaySinh && vb.ngaySinh !== searchInput.ngaySinh) {
        return false;
      }
      return true;
    });

    setResults(filtered);
    if (filtered.length === 0) {
      message.info('Không tìm thấy văn bằng phù hợp.');
    } else {
      message.success(`Tìm thấy ${filtered.length} kết quả.`);
    }
  };

  const viewDetail = (record: TH04.ThongTinVanBang) => {
    setSelectedVB(record);
    setShowDetail(true);

    const newQuyetDinhs = quyetDinhs.map((q: TH04.QuyetDinh) => {
      if (q.id === record.quyetDinhId) {
        return { ...q, luotTraCuu: (q.luotTraCuu || 0) + 1 };
      }
      return q;
    });
    saveQuyetDinhs(newQuyetDinhs);
  };

  const columns = [
    { title: 'Số hiệu VB', dataIndex: 'soHieuVanBang', key: 'soHieuVanBang' },
    { title: 'Số vào sổ', dataIndex: 'soVaoSo', key: 'soVaoSo' },
    { title: 'Mã SV', dataIndex: 'maSinhVien', key: 'maSinhVien' },
    { title: 'Họ tên', dataIndex: 'hoTen', key: 'hoTen' },
    { 
      title: 'Ngày sinh', 
      dataIndex: 'ngaySinh', 
      key: 'ngaySinh',
      render: (text: string) => text ? moment(text).format('DD/MM/YYYY') : ''
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: TH04.ThongTinVanBang) => (
        <Button type="link" icon={<EyeOutlined />} onClick={() => viewDetail(record)}>
          Chi tiết
        </Button>
      ),
    },
  ];

  const getQuyetDinhInfo = (id: string) => quyetDinhs.find((q: TH04.QuyetDinh) => q.id === id);

  return (
    <div style={{ padding: '10px' }}>
      <Card title="Tra cứu văn bằng" style={{ marginBottom: 20 }}>
        <Form form={form} layout="inline" onFinish={handleSearch} style={{ rowGap: '16px' }}>
          <Form.Item name="soHieuVanBang" label="Số hiệu VB">
            <Input placeholder="Số hiệu" allowClear style={{ width: 150 }} />
          </Form.Item>
          <Form.Item name="soVaoSo" label="Số vào sổ">
            <Input placeholder="Số vào sổ" allowClear style={{ width: 150 }} />
          </Form.Item>
          <Form.Item name="maSinhVien" label="Mã SV">
            <Input placeholder="Mã sinh viên" allowClear style={{ width: 150 }} />
          </Form.Item>
          <Form.Item name="hoTen" label="Họ tên">
            <Input placeholder="Họ và tên" allowClear style={{ width: 180 }} />
          </Form.Item>
          <Form.Item name="ngaySinh" label="Ngày sinh">
            <DatePicker format="DD/MM/YYYY" placeholder="Chọn ngày sinh" style={{ width: 150 }} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" icon={<SearchOutlined />} htmlType="submit">
              Tìm kiếm
            </Button>
          </Form.Item>
        </Form>
        <p style={{ marginTop: 10, color: '#faad14', fontSize: '12px' }}>
          * Nhập ít nhất 2 tham số để tìm kiếm chính xác.
        </p>
      </Card>

      <Table 
        dataSource={results} 
        columns={columns} 
        rowKey="id" 
        bordered 
        pagination={{ pageSize: 5 }}
      />

      <Modal
        title="THÔNG TIN CHI TIẾT VĂN BẰNG"
        visible={showDetail}
        onCancel={() => setShowDetail(false)}
        footer={[<Button key="close" onClick={() => setShowDetail(false)}>Đóng</Button>]}
        width={800}
      >
        {selectedVB && (
          <div>
            <Descriptions title="1. Thông tin cá nhân & Văn bằng" bordered column={2}>
              <Descriptions.Item label="Họ và tên" span={2}>{selectedVB.hoTen}</Descriptions.Item>
              <Descriptions.Item label="Mã sinh viên">{selectedVB.maSinhVien}</Descriptions.Item>
              <Descriptions.Item label="Ngày sinh">{moment(selectedVB.ngaySinh).format('DD/MM/YYYY')}</Descriptions.Item>
              <Descriptions.Item label="Số hiệu văn bằng">{selectedVB.soHieuVanBang}</Descriptions.Item>
              <Descriptions.Item label="Số vào sổ">{selectedVB.soVaoSo}</Descriptions.Item>
            </Descriptions>

            <Descriptions title="2. Thông tin phụ lục" bordered column={2} style={{ marginTop: 20 }}>
              {truongThongTins.map((field: TH04.TruongThongTin) => (
                <Descriptions.Item key={field.id} label={field.ten}>
                  {field.kieuDuLieu === 'Date' && selectedVB.duLieuPhuLuc[field.id] 
                    ? moment(selectedVB.duLieuPhuLuc[field.id]).format('DD/MM/YYYY')
                    : (selectedVB.duLieuPhuLuc[field.id] || '---')}
                </Descriptions.Item>
              ))}
            </Descriptions>

            <Descriptions title="3. Quyết định tốt nghiệp liên quan" bordered column={1} style={{ marginTop: 20 }}>
              {(() => {
                const qd = getQuyetDinhInfo(selectedVB.quyetDinhId);
                if (!qd) return <Descriptions.Item label="Quyết định">Không tìm thấy dữ liệu gốc</Descriptions.Item>;
                return (
                  <>
                    <Descriptions.Item label="Số quyết định">{qd.soQD}</Descriptions.Item>
                    <Descriptions.Item label="Ngày ban hành">{moment(qd.ngayBanHanh).format('DD/MM/YYYY')}</Descriptions.Item>
                    <Descriptions.Item label="Trích yếu">{qd.trichYeu}</Descriptions.Item>
                  </>
                );
              })()}
            </Descriptions>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default TraCuuComponent;
