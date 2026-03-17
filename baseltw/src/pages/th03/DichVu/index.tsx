import { Button, Card, Form, Input, InputNumber, Modal, Space, Table, Popconfirm, message } from 'antd';
import { useModel } from 'umi';
import { useEffect, useState } from 'react';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';

const ServiceManagement = () => {
    const { dichVu, getData, saveDichVu } = useModel('lichHen');
    const [visible, setVisible] = useState(false);
    const [editingRecord, setEditingRecord] = useState<LichHen.DichVu | null>(null);
    const [form] = Form.useForm();

    useEffect(() => {
        getData();
    }, []);

    const showModal = (record?: LichHen.DichVu) => {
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
                newData = dichVu.map((item) => (item.id === editingRecord.id ? { ...item, ...values } : item));
                message.success('Cập nhật dịch vụ thành công');
            } else {
                const newItem = { ...values, id: Date.now().toString() };
                newData = [...dichVu, newItem];
                message.success('Thêm dịch vụ thành công');
            }
            saveDichVu(newData);
            setVisible(false);
        });
    };

    const handleDelete = (id: string) => {
        const newData = dichVu.filter((item) => item.id !== id);
        saveDichVu(newData);
        message.success('Xóa dịch vụ thành công');
    };

    const columns = [
        { title: 'Tên dịch vụ', dataIndex: 'tenDichVu', key: 'tenDichVu' },
        { title: 'Giá (VNĐ)', dataIndex: 'gia', key: 'gia', render: (val: number) => val.toLocaleString() },
        { title: 'Thời gian (phút)', dataIndex: 'thoiGianThucHien', key: 'thoiGianThucHien' },
        { title: 'Mô tả', dataIndex: 'moTa', key: 'moTa' },
        {
            title: 'Hành động',
            key: 'action',
            render: (_: any, record: LichHen.DichVu) => (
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
        <Card title="Quản lý dịch vụ" extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => showModal()}>Thêm mới</Button>}>
            <Table dataSource={dichVu} columns={columns} rowKey="id" />
            <Modal
                title={editingRecord ? 'Sửa dịch vụ' : 'Thêm dịch vụ'}
                visible={visible}
                onOk={handleOk}
                onCancel={() => setVisible(false)}
                destroyOnClose
            >
                <Form form={form} layout="vertical">
                    <Form.Item name="tenDichVu" label="Tên dịch vụ" rules={[{ required: true, message: 'Vui lòng nhập tên dịch vụ' }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="gia" label="Giá (VNĐ)" rules={[{ required: true, message: 'Vui lòng nhập giá' }]}>
                        <InputNumber min={0} style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item name="thoiGianThucHien" label="Thời gian thực hiện (phút)" rules={[{ required: true, message: 'Vui lòng nhập thời gian' }]}>
                        <InputNumber min={1} style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item name="moTa" label="Mô tả">
                        <Input.TextArea />
                    </Form.Item>
                </Form>
            </Modal>
        </Card>
    );
};

export default ServiceManagement;
