import { Button, Form, Input, Modal, Space, Table, Popconfirm, Select, message } from 'antd';
import { useModel } from 'umi';
import { useState, useEffect } from 'react';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';

const CauHinhPhuLucComponent = () => {
  const { truongThongTins, saveTruongThongTins, getData } = useModel('th04' as any);
  const [visible, setVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<TH04.TruongThongTin | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    getData();
  }, []);

  const showModal = (record?: TH04.TruongThongTin) => {
    if (record) {
      setEditingRecord(record);
      form.setFieldsValue(record);
    } else {
      setEditingRecord(null);
      form.resetFields();
    }
    setVisible(true);
  };

  const handleOk = () => {
    form.validateFields().then((values) => {
      let newData;
      if (editingRecord) {
        newData = truongThongTins.map((item: TH04.TruongThongTin) => (item.id === editingRecord.id ? { ...item, ...values } : item));
        message.success('Cập nhật trường thông tin thành công');
      } else {
        const newItem = { ...values, id: Date.now().toString() };
        newData = [...truongThongTins, newItem];
        message.success('Thêm trường thông tin thành công');
      }
      saveTruongThongTins(newData);
      setVisible(false);
    });
  };

  const handleDelete = (id: string) => {
    const newData = truongThongTins.filter((item: TH04.TruongThongTin) => item.id !== id);
    saveTruongThongTins(newData);
    message.success('Xóa trường thông tin thành công');
  };

  const columns = [
    { title: 'Tên trường thông tin', dataIndex: 'ten', key: 'ten' },
    { title: 'Kiểu dữ liệu', dataIndex: 'kieuDuLieu', key: 'kieuDuLieu' },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: TH04.TruongThongTin) => (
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
          Thêm trường thông tin
        </Button>
      </div>
      <Table dataSource={truongThongTins} columns={columns} rowKey="id" />
      <Modal
        title={editingRecord ? 'Sửa trường thông tin' : 'Thêm trường thông tin mới'}
        visible={visible}
        onOk={handleOk}
        onCancel={() => setVisible(false)}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="ten" label="Tên trường thông tin" rules={[{ required: true, message: 'Vui lòng nhập tên' }]}>
            <Input placeholder="Ví dụ: Nơi sinh, Dân tộc, Điểm TB..." />
          </Form.Item>
          <Form.Item name="kieuDuLieu" label="Kiểu dữ liệu" rules={[{ required: true, message: 'Vui lòng chọn kiểu dữ liệu' }]}>
            <Select>
              <Select.Option value="String">String (Chuỗi)</Select.Option>
              <Select.Option value="Number">Number (Số)</Select.Option>
              <Select.Option value="Date">Date (Ngày)</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default CauHinhPhuLucComponent;
