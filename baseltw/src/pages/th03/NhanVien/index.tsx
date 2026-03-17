import { Button, Card, Form, Input, InputNumber, Modal, Space, Table, Popconfirm, message, Select, Checkbox, Row, Col, TimePicker } from 'antd';
import { useModel } from 'umi';
import { useEffect, useState } from 'react';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import moment from 'moment';

const { Option } = Select;

const daysOfWeek = [
    { label: 'Thứ 2', value: 1 },
    { label: 'Thứ 3', value: 2 },
    { label: 'Thứ 4', value: 3 },
    { label: 'Thứ 5', value: 4 },
    { label: 'Thứ 6', value: 5 },
    { label: 'Thứ 7', value: 6 },
    { label: 'Chủ nhật', value: 0 },
];

const StaffManagement = () => {
    const { nhanVien, dichVu, getData, saveNhanVien } = useModel('lichHen');
    const [visible, setVisible] = useState(false);
    const [editingRecord, setEditingRecord] = useState<LichHen.NhanVien | null>(null);
    const [form] = Form.useForm();

    useEffect(() => {
        getData();
    }, []);

    const showModal = (record?: LichHen.NhanVien) => {
        if (record) {
            setEditingRecord(record);
            // Transform schedule for form
            const formValues = {
                ...record,
                lichLamViec: Object.keys(record.lichLamViec).map(Number),
                timeRange: record.lichLamViec[Object.keys(record.lichLamViec)[0] as any]
                    ? [moment(record.lichLamViec[Object.keys(record.lichLamViec)[0] as any][0], 'HH:mm'),
                       moment(record.lichLamViec[Object.keys(record.lichLamViec)[0] as any][1], 'HH:mm')]
                    : [moment('09:00', 'HH:mm'), moment('17:00', 'HH:mm')]
            };
            form.setFieldsValue(formValues);
        } else {
            setEditingRecord(null);
            form.resetFields();
            form.setFieldsValue({
                timeRange: [moment('09:00', 'HH:mm'), moment('17:00', 'HH:mm')]
            });
        }
        setVisible(true);
    };

    const handleOk = () => {
        form.validateFields().then((values) => {
            const { lichLamViec, timeRange, ...rest } = values;
            const scheduleObj: { [key: number]: string[] } = {};
            const timeStrings = [timeRange[0].format('HH:mm'), timeRange[1].format('HH:mm')];

            lichLamViec.forEach((day: number) => {
                scheduleObj[day] = timeStrings;
            });

            const finalPayload = { ...rest, lichLamViec: scheduleObj };

            let newData;
            if (editingRecord) {
                newData = nhanVien.map((item) => (item.id === editingRecord.id ? { ...item, ...finalPayload } : item));
                message.success('Cập nhật nhân viên thành công');
            } else {
                const newItem = { ...finalPayload, id: Date.now().toString() };
                newData = [...nhanVien, newItem];
                message.success('Thêm nhân viên thành công');
            }
            saveNhanVien(newData);
            setVisible(false);
        });
    };

    const handleDelete = (id: string) => {
        const newData = nhanVien.filter((item) => item.id !== id);
        saveNhanVien(newData);
        message.success('Xóa nhân viên thành công');
    };

    const columns = [
        { title: 'Họ tên', dataIndex: 'hoTen', key: 'hoTen' },
        { title: 'Giới hạn khách/ngày', dataIndex: 'gioiHanKhach', key: 'gioiHanKhach' },
        {
            title: 'Dịch vụ',
            dataIndex: 'danhSachDichVu',
            key: 'danhSachDichVu',
            render: (ids: string[]) => ids.map(id => dichVu.find(d => d.id === id)?.tenDichVu).join(', ')
        },
        {
            title: 'Lịch làm việc',
            dataIndex: 'lichLamViec',
            key: 'lichLamViec',
            render: (lich: any) => {
                const days = Object.keys(lich).map(d => daysOfWeek.find(dow => dow.value === Number(d))?.label);
                const times = lich[Object.keys(lich)[0]] ? lich[Object.keys(lich)[0]].join(' - ') : '';
                return `${days.join(', ')} (${times})`;
            }
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_: any, record: LichHen.NhanVien) => (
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
        <Card title="Quản lý nhân viên" extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => showModal()}>Thêm mới</Button>}>
            <Table dataSource={nhanVien} columns={columns} rowKey="id" />
            <Modal
                title={editingRecord ? 'Sửa nhân viên' : 'Thêm nhân viên'}
                visible={visible}
                onOk={handleOk}
                onCancel={() => setVisible(false)}
                destroyOnClose
                width={700}
            >
                <Form form={form} layout="vertical">
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="hoTen" label="Họ tên" rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}>
                                <Input />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="gioiHanKhach" label="Giới hạn khách/ngày" rules={[{ required: true }]}>
                                <InputNumber min={1} style={{ width: '100%' }} />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item name="danhSachDichVu" label="Dịch vụ phụ trách" rules={[{ required: true }]}>
                        <Select mode="multiple" placeholder="Chọn dịch vụ">
                            {dichVu.map(dv => (
                                <Option key={dv.id} value={dv.id}>{dv.tenDichVu}</Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Form.Item name="lichLamViec" label="Ngày làm việc trong tuần" rules={[{ required: true }]}>
                        <Checkbox.Group options={daysOfWeek} />
                    </Form.Item>
                    <Form.Item name="timeRange" label="Giờ làm việc" rules={[{ required: true }]}>
                        <TimePicker.RangePicker format="HH:mm" />
                    </Form.Item>
                </Form>
            </Modal>
        </Card>
    );
};

export default StaffManagement;
