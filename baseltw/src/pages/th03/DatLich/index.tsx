import { Button, Card, Form, Input, Modal, Space, Table, Popconfirm, message, Select, DatePicker, TimePicker, Tag } from 'antd';
import { useModel } from 'umi';
import { useEffect, useState } from 'react';
import { PlusOutlined, CheckCircleOutlined, CloseCircleOutlined, SyncOutlined } from '@ant-design/icons';
import moment from 'moment';

const { Option } = Select;

const BookingManagement = () => {
    const { lichHen, nhanVien, dichVu, getData, saveLichHen } = useModel('lichHen');
    const [visible, setVisible] = useState(false);
    const [form] = Form.useForm();

    useEffect(() => {
        getData();
    }, []);

    const showModal = () => {
        form.resetFields();
        setVisible(true);
    };

    const checkConflict = (values: any) => {
        const { nhanVienId, ngay, thoiGianBatDau, dichVuId } = values;
        const dateStr = ngay.format('YYYY-MM-DD');
        const startTimeStr = thoiGianBatDau.format('HH:mm');

        const service = dichVu.find(d => d.id === dichVuId);
        if (!service) return 'Dịch vụ không tồn tại';

        const endTime = moment(thoiGianBatDau).add(service.thoiGianThucHien, 'minutes');
        const endTimeStr = endTime.format('HH:mm');

        const staff = nhanVien.find(n => n.id === nhanVienId);
        if (!staff) return 'Nhân viên không tồn tại';

        // 1. Check if staff works on that day
        const dayOfWeek = ngay.day();
        const schedule = staff.lichLamViec[dayOfWeek];
        if (!schedule) return 'Nhân viên không làm việc vào ngày này';

        // 2. Check if time is within working hours
        const [workStart, workEnd] = schedule;
        if (startTimeStr < workStart || endTimeStr > workEnd) {
            return `Thời gian làm việc của nhân viên là ${workStart} - ${workEnd}`;
        }

        // 3. Check daily limit
        const dailyAppointments = lichHen.filter(l => l.nhanVienId === nhanVienId && l.ngay === dateStr && l.trangThai !== 'CANCELLED');
        if (dailyAppointments.length >= staff.gioiHanKhach) {
            return 'Nhân viên đã đạt giới hạn khách trong ngày';
        }

        // 4. Check overlap
        const hasOverlap = dailyAppointments.some(l => {
            return (startTimeStr >= l.thoiGianBatDau && startTimeStr < l.thoiGianKetThuc) ||
                   (endTimeStr > l.thoiGianBatDau && endTimeStr <= l.thoiGianKetThuc) ||
                   (startTimeStr <= l.thoiGianBatDau && endTimeStr >= l.thoiGianKetThuc);
        });

        if (hasOverlap) return 'Nhân viên đã có lịch hẹn trùng vào thời gian này';

        return null;
    };

    const handleOk = () => {
        form.validateFields().then((values) => {
            const conflictError = checkConflict(values);
            if (conflictError) {
                message.error(conflictError);
                return;
            }

            const service = dichVu.find(d => d.id === values.dichVuId);
            const endTime = moment(values.thoiGianBatDau).add(service!.thoiGianThucHien, 'minutes');

            const newItem: LichHen.Appointment = {
                id: Date.now().toString(),
                khachHangId: 'GUEST_' + Date.now(),
                tenKhachHang: values.tenKhachHang,
                nhanVienId: values.nhanVienId,
                dichVuId: values.dichVuId,
                ngay: values.ngay.format('YYYY-MM-DD'),
                thoiGianBatDau: values.thoiGianBatDau.format('HH:mm'),
                thoiGianKetThuc: endTime.format('HH:mm'),
                trangThai: 'PENDING',
                ngayTao: moment().format('YYYY-MM-DD HH:mm:ss'),
            };

            const newData = [newItem, ...lichHen];
            saveLichHen(newData);
            setVisible(false);
            message.success('Đặt lịch thành công');
        });
    };

    const updateStatus = (id: string, status: LichHen.Appointment['trangThai']) => {
        const newData = lichHen.map(item => item.id === id ? { ...item, trangThai: status } : item);
        saveLichHen(newData);
        message.success('Cập nhật trạng thái thành công');
    };

    const columns = [
        { title: 'Khách hàng', dataIndex: 'tenKhachHang', key: 'tenKhachHang' },
        {
            title: 'Dịch vụ',
            dataIndex: 'dichVuId',
            key: 'dichVuId',
            render: (id: string) => dichVu.find(d => d.id === id)?.tenDichVu
        },
        {
            title: 'Nhân viên',
            dataIndex: 'nhanVienId',
            key: 'nhanVienId',
            render: (id: string) => nhanVien.find(n => n.id === id)?.hoTen
        },
        { title: 'Ngày', dataIndex: 'ngay', key: 'ngay' },
        {
            title: 'Thời gian',
            key: 'thoiGian',
            render: (_: any, record: LichHen.Appointment) => `${record.thoiGianBatDau} - ${record.thoiGianKetThuc}`
        },
        {
            title: 'Trạng thái',
            dataIndex: 'trangThai',
            key: 'trangThai',
            render: (status: string) => {
                const colors = { PENDING: 'blue', CONFIRMED: 'orange', COMPLETED: 'green', CANCELLED: 'red' };
                return <Tag color={(colors as any)[status]}>{status}</Tag>;
            }
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_: any, record: LichHen.Appointment) => (
                <Space>
                    {record.trangThai === 'PENDING' && (
                        <Button size="small" icon={<CheckCircleOutlined />} onClick={() => updateStatus(record.id, 'CONFIRMED')}>Xác nhận</Button>
                    )}
                    {record.trangThai === 'CONFIRMED' && (
                        <Button size="small" type="primary" icon={<SyncOutlined />} onClick={() => updateStatus(record.id, 'COMPLETED')}>Hoàn thành</Button>
                    )}
                    {(record.trangThai === 'PENDING' || record.trangThai === 'CONFIRMED') && (
                        <Popconfirm title="Bạn có chắc muốn hủy lịch này?" onConfirm={() => updateStatus(record.id, 'CANCELLED')}>
                            <Button size="small" danger icon={<CloseCircleOutlined />}>Hủy</Button>
                        </Popconfirm>
                    )}
                </Space>
            ),
        },
    ];

    return (
        <Card title="Quản lý lịch hẹn" extra={<Button type="primary" icon={<PlusOutlined />} onClick={showModal}>Đặt lịch mới</Button>}>
            <Table dataSource={lichHen} columns={columns} rowKey="id" />
            <Modal
                title="Đặt lịch hẹn mới"
                visible={visible}
                onOk={handleOk}
                onCancel={() => setVisible(false)}
                destroyOnClose
            >
                <Form form={form} layout="vertical">
                    <Form.Item name="tenKhachHang" label="Tên khách hàng" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="dichVuId" label="Dịch vụ" rules={[{ required: true }]}>
                        <Select placeholder="Chọn dịch vụ">
                            {dichVu.map(dv => <Option key={dv.id} value={dv.id}>{dv.tenDichVu} ({dv.thoiGianThucHien} phút)</Option>)}
                        </Select>
                    </Form.Item>
                    <Form.Item
                        noStyle
                        shouldUpdate={(prev, curr) => prev.dichVuId !== curr.dichVuId}
                    >
                        {({ getFieldValue }) => {
                            const dvId = getFieldValue('dichVuId');
                            const filteredStaff = nhanVien.filter(n => n.danhSachDichVu.includes(dvId));
                            return (
                                <Form.Item name="nhanVienId" label="Nhân viên" rules={[{ required: true }]}>
                                    <Select placeholder="Chọn nhân viên">
                                        {filteredStaff.map(nv => <Option key={nv.id} value={nv.id}>{nv.hoTen}</Option>)}
                                    </Select>
                                </Form.Item>
                            );
                        }}
                    </Form.Item>
                    <Form.Item name="ngay" label="Ngày" rules={[{ required: true }]}>
                        <DatePicker style={{ width: '100%' }} disabledDate={(current) => current && current < moment().startOf('day')} />
                    </Form.Item>
                    <Form.Item name="thoiGianBatDau" label="Giờ bắt đầu" rules={[{ required: true }]}>
                        <TimePicker format="HH:mm" style={{ width: '100%' }} minuteStep={15} />
                    </Form.Item>
                </Form>
            </Modal>
        </Card>
    );
};

export default BookingManagement;
