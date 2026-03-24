import { Button, Form, Input, DatePicker, Modal, Space, Table, Popconfirm, Select, message } from 'antd';
import { useModel } from 'umi';
import { useState, useEffect } from 'react';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import moment from 'moment';

const QuyetDinhComponent = () => {
  const { quyetDinhs, saveQuyetDinhs, soVanBangs, getData } = useModel('th04' as any);
  const [visible, setVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<TH04.QuyetDinh | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    getData();
  }, []);

  const showModal = (record?: TH04.QuyetDinh) => {
    if (record) {
      setEditingRecord(record);
      form.setFieldsValue({
        ...record,
        ngayBanHanh: moment(record.ngayBanHanh),
      });
    } else {
      setEditingRecord(null);
      form.resetFields();
    }
    setVisible(true);
  };

  const handleOk = () => {
    form.validateFields().then((values) => {
      const payload = {
        ...values,
        ngayBanHanh: values.ngayBanHanh.format('YYYY-MM-DD'),
      };
      let newData;
      if (editingRecord) {
        newData = quyetDinhs.map((item: TH04.QuyetDinh) => (item.id === editingRecord.id ? { ...item, ...payload } : item));
        message.success('Cập nhật quyết định thành công');
      } else {
        const newItem = { ...payload, id: Date.now().toString(), luotTraCuu: 0 };
        newData = [...quyetDinhs, newItem];
        message.success('Thêm quyết định thành công');
      }
      saveQuyetDinhs(newData);
      setVisible(false);
    });
  };

  const handleDelete = (id: string) => {
    const newData = quyetDinhs.filter((item: TH04.QuyetDinh) => item.id !== id);
    saveQuyetDinhs(newData);
    message.success('Xóa quyết định thành công');
  };

  const columns = [
    { title: 'Số quyết định', dataIndex: 'soQD', key: 'soQD' },
    { title: 'Ngày ban hành', dataIndex: 'ngayBanHanh', key: 'ngayBanHanh' },
    { title: 'Trích yếu', dataIndex: 'trichYeu', key: 'trichYeu' },
    {
      title: 'Sổ văn bằng',
      dataIndex: 'soVanBangId',
      key: 'soVanBangId',
      render: (id: string) => soVanBangs.find((s: TH04.SoVanBang) => s.id === id)?.tenSo || 'Không xác định',
    },
    { title: 'Lượt tra cứu', dataIndex: 'luotTraCuu', key: 'luotTraCuu' },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: TH04.QuyetDinh) => (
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
          Thêm quyết định
        </Button>
      </div>
      <Table dataSource={quyetDinhs} columns={columns} rowKey="id" />
      <Modal
        title={editingRecord ? 'Sửa quyết định' : 'Thêm quyết định tốt nghiệp'}
        visible={visible}
        onOk={handleOk}
        onCancel={() => setVisible(false)}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="soQD" label="Số quyết định" rules={[{ required: true, message: 'Vui lòng nhập số quyết định' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="ngayBanHanh" label="Ngày ban hành" rules={[{ required: true, message: 'Vui lòng chọn ngày' }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="trichYeu" label="Trích yếu" rules={[{ required: true, message: 'Vui lòng nhập trích yếu' }]}>
            <Input.TextArea />
          </Form.Item>
          <Form.Item name="soVanBangId" label="Thuộc sổ văn bằng" rules={[{ required: true, message: 'Vui lòng chọn sổ' }]}>
            <Select>
              {soVanBangs.map((s: TH04.SoVanBang) => (
                <Select.Option key={s.id} value={s.id}>{s.tenSo} ({s.nam})</Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default QuyetDinhComponent;
