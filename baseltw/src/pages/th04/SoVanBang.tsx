import { Button, Form, Input, InputNumber, Modal, Space, Table, Popconfirm, message } from 'antd';
import { useModel } from 'umi';
import { useState, useEffect } from 'react';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';

const SoVanBangComponent = () => {
  const { soVanBangs, saveSoVanBangs, getData } = useModel('th04' as any);
  const [visible, setVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<TH04.SoVanBang | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    getData();
  }, []);

  const showModal = (record?: TH04.SoVanBang) => {
    if (record) {
      setEditingRecord(record);
      form.setFieldsValue(record);
    } else {
      setEditingRecord(null);
      form.resetFields();
      form.setFieldsValue({ nam: new Date().getFullYear(), soVaoSoHienTai: 0 });
    }
    setVisible(true);
  };

  const handleOk = () => {
    form.validateFields().then((values) => {
      let newData;
      if (editingRecord) {
        newData = soVanBangs.map((item: TH04.SoVanBang) => (item.id === editingRecord.id ? { ...item, ...values } : item));
        message.success('Cập nhật sổ văn bằng thành công');
      } else {
        const existing = soVanBangs.find((s: TH04.SoVanBang) => s.nam === values.nam);
        if (existing) {
          message.error(`Năm ${values.nam} đã có sổ văn bằng!`);
          return;
        }
        const newItem = { ...values, id: Date.now().toString(), soVaoSoHienTai: 0 };
        newData = [...soVanBangs, newItem];
        message.success('Mở sổ văn bằng mới thành công');
      }
      saveSoVanBangs(newData);
      setVisible(false);
    });
  };

  const handleDelete = (id: string) => {
    const newData = soVanBangs.filter((item: TH04.SoVanBang) => item.id !== id);
    saveSoVanBangs(newData);
    message.success('Xóa sổ văn bằng thành công');
  };

  const columns = [
    { title: 'Năm', dataIndex: 'nam', key: 'nam' },
    { title: 'Tên sổ', dataIndex: 'tenSo', key: 'tenSo' },
    { title: 'Số vào sổ hiện tại', dataIndex: 'soVaoSoHienTai', key: 'soVaoSoHienTai' },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: TH04.SoVanBang) => (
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
          Mở sổ mới
        </Button>
      </div>
      <Table dataSource={soVanBangs} columns={columns} rowKey="id" />
      <Modal
        title={editingRecord ? 'Sửa thông tin sổ' : 'Mở sổ văn bằng mới'}
        visible={visible}
        onOk={handleOk}
        onCancel={() => setVisible(false)}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="nam" label="Năm" rules={[{ required: true, message: 'Vui lòng nhập năm' }]}>
            <InputNumber min={2000} max={2100} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="tenSo" label="Tên sổ" rules={[{ required: true, message: 'Vui lòng nhập tên sổ' }]}>
            <Input placeholder="Ví dụ: Sổ văn bằng năm 2024" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default SoVanBangComponent;
