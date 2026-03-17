import {
    Button,
    Card,
    Form,
    Input,
    Modal,
    Space,
    Table,
    message,
    Rate,
    List,
    Tag
} from 'antd';
import { useModel } from 'umi';
import { useEffect, useState } from 'react';
import { MessageOutlined, StarFilled } from '@ant-design/icons';
import moment from 'moment';

const ReviewManagement = () => {
    const { lichHen, danhGia, nhanVien, getData, saveDanhGia } = useModel('lichHen');
    const [visible, setVisible] = useState(false);
    const [replyVisible, setReplyVisible] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState<LichHen.Appointment | null>(null);
    const [selectedReview, setSelectedReview] = useState<LichHen.DanhGia | null>(null);
    const [form] = Form.useForm();
    const [replyForm] = Form.useForm();

    useEffect(() => {
        getData();
    }, []);

    const showReviewModal = (appointment: LichHen.Appointment) => {
        setSelectedAppointment(appointment);
        form.resetFields();
        setVisible(true);
    };

    const handleReviewOk = () => {
        form.validateFields().then((values) => {
            const newItem: LichHen.DanhGia = {
                id: Date.now().toString(),
                appointmentId: selectedAppointment!.id,
                nhanVienId: selectedAppointment!.nhanVienId,
                soSao: values.soSao,
                binhLuan: values.binhLuan,
                tenKhachHang: selectedAppointment!.tenKhachHang,
                ngayTao: moment().format('YYYY-MM-DD HH:mm:ss'),
            };

            const newData = [newItem, ...danhGia];
            saveDanhGia(newData);
            setVisible(false);
            message.success('Đánh giá thành công');
        });
    };

    const showReplyModal = (review: LichHen.DanhGia) => {
        setSelectedReview(review);
        replyForm.setFieldsValue({ phanHoi: review.phanHoi });
        setReplyVisible(true);
    };

    const handleReplyOk = () => {
        replyForm.validateFields().then((values) => {
            const newData = danhGia.map(item =>
                item.id === selectedReview!.id ? { ...item, phanHoi: values.phanHoi } : item
            );
            saveDanhGia(newData);
            setReplyVisible(false);
            message.success('Phản hồi thành công');
        });
    };

    const getAverageRating = (staffId: string) => {
        const staffReviews = danhGia.filter(d => d.nhanVienId === staffId);
        if (staffReviews.length === 0) return 0;
        const total = staffReviews.reduce((sum, item) => sum + item.soSao, 0);
        return (total / staffReviews.length).toFixed(1);
    };

    const columns = [
        { title: 'Khách hàng', dataIndex: 'tenKhachHang', key: 'tenKhachHang' },
        {
            title: 'Nhân viên',
            dataIndex: 'nhanVienId',
            key: 'nhanVienId',
            render: (id: string) => (
                <span>
                    {nhanVien.find(n => n.id === id)?.hoTen}
                    <Tag color="gold" style={{ marginLeft: 8 }} icon={<StarFilled />}>{getAverageRating(id)}</Tag>
                </span>
            )
        },
        {
            title: 'Số sao',
            dataIndex: 'soSao',
            key: 'soSao',
            render: (val: number) => <Rate disabled defaultValue={val} />
        },
        { title: 'Bình luận', dataIndex: 'binhLuan', key: 'binhLuan' },
        { title: 'Phản hồi', dataIndex: 'phanHoi', key: 'phanHoi' },
        {
            title: 'Hành động',
            key: 'action',
            render: (_: any, record: LichHen.DanhGia) => (
                <Button icon={<MessageOutlined />} onClick={() => showReplyModal(record)}>Phản hồi</Button>
            ),
        },
    ];

    // Appointments that can be reviewed (COMPLETED and not yet reviewed)
    const reviewableAppointments = lichHen.filter(l =>
        l.trangThai === 'COMPLETED' && !danhGia.some(d => d.appointmentId === l.id)
    );

    return (
        <Space direction="vertical" style={{ width: '100%' }}>
            {reviewableAppointments.length > 0 && (
                <Card title="Lịch hẹn chờ đánh giá">
                    <List
                        dataSource={reviewableAppointments}
                        renderItem={item => (
                            <List.Item actions={[<Button type="primary" onClick={() => showReviewModal(item)}>Đánh giá</Button>]}>
                                <List.Item.Meta
                                    title={item.tenKhachHang}
                                    description={`${item.ngay} | ${item.thoiGianBatDau} - ${item.thoiGianKetThuc}`}
                                />
                            </List.Item>
                        )}
                    />
                </Card>
            )}

            <Card title="Quản lý đánh giá">
                <Table dataSource={danhGia} columns={columns} rowKey="id" />
            </Card>

            <Modal title="Viết đánh giá" visible={visible} onOk={handleReviewOk} onCancel={() => setVisible(false)}>
                <Form form={form} layout="vertical">
                    <Form.Item name="soSao" label="Số sao" rules={[{ required: true }]}>
                        <Rate />
                    </Form.Item>
                    <Form.Item name="binhLuan" label="Bình luận" rules={[{ required: true }]}>
                        <Input.TextArea rows={4} />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal title="Phản hồi đánh giá" visible={replyVisible} onOk={handleReplyOk} onCancel={() => setReplyVisible(false)}>
                <Form form={replyForm} layout="vertical">
                    <Form.Item name="phanHoi" label="Nội dung phản hồi" rules={[{ required: true }]}>
                        <Input.TextArea rows={4} />
                    </Form.Item>
                </Form>
            </Modal>
        </Space>
    );
};

export default ReviewManagement;
