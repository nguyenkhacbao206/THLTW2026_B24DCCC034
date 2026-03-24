import { Button, Form, Input, DatePicker, Modal, Space, Table, Popconfirm, Select, InputNumber, message } from 'antd';
import { useModel } from 'umi';
import { useState, useEffect } from 'react';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import moment from 'moment';

const ThongTinVanBangComponent = () => {
  const { vanBangs, saveVanBangs, quyetDinhs, soVanBangs, saveSoVanBangs, truongThongTins, getData } = useModel('th04' as any);
  const [visible, setVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<TH04.ThongTinVanBang | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    getData();
  }, []);

  const showModal = (record?: TH04.ThongTinVanBang) => {
    if (record) {
      setEditingRecord(record);
      const dynamicData: Record<string, any> = {};
      truongThongTins.forEach((field: TH04.TruongThongTin) => {
        if (field.kieuDuLieu === 'Date' && record.duLieuPhuLuc[field.id]) {
          dynamicData[field.id] = moment(record.duLieuPhuLuc[field.id]);
        } else {
          dynamicData[field.id] = record.duLieuPhuLuc[field.id];
        }
      });

      form.setFieldsValue({
        ...record,
        ngaySinh: moment(record.ngaySinh),
        ...dynamicData
      });
    } else {
      setEditingRecord(null);
      form.resetFields();
    }
    setVisible(true);
  };

  const handleOk = () => {
    form.validateFields().then((values) => {
      const { soVaoSo, soHieuVanBang, maSinhVien, hoTen, ngaySinh, quyetDinhId, ...rest } = values;
      
      const duLieuPhuLuc: Record<string, any> = {};
      truongThongTins.forEach((field: TH04.TruongThongTin) => {
        if (field.kieuDuLieu === 'Date' && rest[field.id]) {
          duLieuPhuLuc[field.id] = rest[field.id].format('YYYY-MM-DD');
        } else {
          duLieuPhuLuc[field.id] = rest[field.id];
        }
      });

      const payload = {
        soVaoSo,
        soHieuVanBang,
        maSinhVien,
        hoTen,
        ngaySinh: ngaySinh.format('YYYY-MM-DD'),
        quyetDinhId,
        duLieuPhuLuc,
      };

      let newData;
      if (editingRecord) {
        newData = vanBangs.map((item: TH04.ThongTinVanBang) => (item.id === editingRecord.id ? { ...item, ...payload } : item));
        message.success('Cập nhật thông tin văn bằng thành công');
      } else {
        const newItem = { ...payload, id: Date.now().toString() };
        newData = [...vanBangs, newItem];
        
        const qd = quyetDinhs.find((q: TH04.QuyetDinh) => q.id === quyetDinhId);
        if (qd) {
          const newSoVanBangs = soVanBangs.map((s: TH04.SoVanBang) => {
            if (s.id === qd.soVanBangId) {
              return { ...s, soVaoSoHienTai: payload.soVaoSo };
            }
            return s;
          });
          saveSoVanBangs(newSoVanBangs);
        }
        
        message.success('Thêm thông tin văn bằng thành công');
      }
      saveVanBangs(newData);
      setVisible(false);
    });
  };

  const handleDelete = (id: string) => {
    const newData = vanBangs.filter((item: TH04.ThongTinVanBang) => item.id !== id);
    saveVanBangs(newData);
    message.success('Xóa thông tin văn bằng thành công');
  };

  const onQuyetDinhChange = (qdId: string) => {
    if (!editingRecord) {
      const qd = quyetDinhs.find((q: TH04.QuyetDinh) => q.id === qdId);
      if (qd) {
        const svb = soVanBangs.find((s: TH04.SoVanBang) => s.id === qd.soVanBangId);
        if (svb) {
          form.setFieldsValue({ soVaoSo: svb.soVaoSoHienTai + 1 });
        }
      }
    }
  };

  const renderDynamicFields = () => {
    return truongThongTins.map((field: TH04.TruongThongTin) => {
      let inputNode = <Input />;
      if (field.kieuDuLieu === 'Number') inputNode = <InputNumber style={{ width: '100%' }} />;
      if (field.kieuDuLieu === 'Date') inputNode = <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />;

      return (
        <Form.Item key={field.id} name={field.id} label={field.ten}>
          {inputNode}
        </Form.Item>
      );
    });
  };

  const columns = [
    { title: 'Số vào sổ', dataIndex: 'soVaoSo', key: 'soVaoSo' },
    { title: 'Số hiệu VB', dataIndex: 'soHieuVanBang', key: 'soHieuVanBang' },
    { title: 'Mã SV', dataIndex: 'maSinhVien', key: 'maSinhVien' },
    { title: 'Họ tên', dataIndex: 'hoTen', key: 'hoTen' },
    { title: 'Ngày sinh', dataIndex: 'ngaySinh', key: 'ngaySinh' },
    {
      title: 'Quyết định',
      dataIndex: 'quyetDinhId',
      key: 'quyetDinhId',
      render: (id: string) => quyetDinhs.find((q: TH04.QuyetDinh) => q.id === id)?.soQD || 'Không xác định',
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: TH04.ThongTinVanBang) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => showModal(record)} />
          <Popconfirm title="Bạn có chắc chắn muốn xóa?" onConfirm={() => handleDelete(record.id)}>
            <Button icon={<DeleteOutlined />} danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => showModal()}>
          Thêm thông tin văn bằng
        </Button>
      </div>
      <Table dataSource={vanBangs} columns={columns} rowKey="id" />
      <Modal
        title={editingRecord ? 'Sửa thông tin văn bằng' : 'Thêm mới thông tin văn bằng'}
        visible={visible}
        onOk={handleOk}
        onCancel={() => setVisible(false)}
        destroyOnClose
        width={800}
      >
        <Form form={form} layout="vertical">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Form.Item name="quyetDinhId" label="Quyết định tốt nghiệp" rules={[{ required: true, message: 'Vui lòng chọn quyết định' }]}>
              <Select onChange={onQuyetDinhChange}>
                {quyetDinhs.map((q: TH04.QuyetDinh) => (
                  <Select.Option key={q.id} value={q.id}>{q.soQD} ({q.trichYeu})</Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item name="soVaoSo" label="Số vào sổ" tooltip="Tự động tăng theo sổ văn bằng">
              <InputNumber disabled style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="soHieuVanBang" label="Số hiệu văn bằng" rules={[{ required: true, message: 'Vui lòng nhập số hiệu' }]}>
              <Input />
            </Form.Item>
            <Form.Item name="maSinhVien" label="Mã sinh viên" rules={[{ required: true, message: 'Vui lòng nhập MSV' }]}>
              <Input />
            </Form.Item>
            <Form.Item name="hoTen" label="Họ tên" rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}>
              <Input />
            </Form.Item>
            <Form.Item name="ngaySinh" label="Ngày sinh" rules={[{ required: true, message: 'Vui lòng chọn ngày sinh' }]}>
              <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
            </Form.Item>
          </div>
          <hr />
          <h4>Thông tin phụ lục (Cấu hình)</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {renderDynamicFields()}
          </div>
        </Form>
      </Modal>
    </>
  );
};

export default ThongTinVanBangComponent;
