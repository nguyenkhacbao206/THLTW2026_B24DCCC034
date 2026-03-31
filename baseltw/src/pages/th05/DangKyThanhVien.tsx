import {
  Button,
  Form,
  Input,
  Modal,
  Space,
  Table,
  Popconfirm,
  message,
  Select,
  Tag,
  Tooltip,
  Radio,
  Descriptions,
  Timeline,
  Badge,
  Alert,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckOutlined,
  CloseOutlined,
  HistoryOutlined,
  EyeOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { useModel } from 'umi';
import { useState, useEffect } from 'react';
import { TH05 } from '../../models/th05';
import moment from 'moment';

const { Option } = Select;

const statusTag = (status: string) => {
  if (status === 'approved') return <Tag color="success">Đã duyệt</Tag>;
  if (status === 'rejected') return <Tag color="error">Từ chối</Tag>;
  return <Tag color="processing">Chờ duyệt</Tag>;
};

const DangKyThanhVienComponent = () => {
  const { clubs, registrations, saveRegistrations, history, addHistory, getData } = useModel(
    'th05' as any,
  );

  const [formVisible, setFormVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState<TH05.Registration | null>(null);
  const [historyVisible, setHistoryVisible] = useState<TH05.Registration | null>(null);
  const [rejectModal, setRejectModal] = useState<{ ids: string[]; visible: boolean }>({
    ids: [],
    visible: false,
  });
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);
  const [editingRecord, setEditingRecord] = useState<TH05.Registration | null>(null);
  const [searchText, setSearchText] = useState('');
  const [rejectForm] = Form.useForm();
  const [form] = Form.useForm();

  useEffect(() => {
    getData();
  }, []);

  const filtered = (registrations as TH05.Registration[]).filter(
    (r) =>
      r.fullName?.toLowerCase().includes(searchText.toLowerCase()) ||
      r.email?.toLowerCase().includes(searchText.toLowerCase()),
  );

  const getClubName = (clubId: string) =>
    (clubs as TH05.Club[]).find((c) => c.id === clubId)?.name || clubId;

  const showForm = (record?: TH05.Registration) => {
    if (record) {
      setEditingRecord(record);
      form.setFieldsValue(record);
    } else {
      setEditingRecord(null);
      form.resetFields();
      form.setFieldsValue({ status: 'pending', gender: 'male' });
    }
    setFormVisible(true);
  };

  const handleOk = () => {
    form.validateFields().then((values) => {
      let newData;
      if (editingRecord) {
        newData = (registrations as TH05.Registration[]).map((item) =>
          item.id === editingRecord.id ? { ...item, ...values } : item,
        );
        message.success('Cập nhật đơn đăng ký thành công!');
      } else {
        const newItem: TH05.Registration = {
          ...values,
          id: Date.now().toString(),
          status: 'pending',
          note: '',
          createdAt: moment().toISOString(),
        };
        newData = [...registrations, newItem];
        message.success('Thêm đơn đăng ký thành công!');
      }
      saveRegistrations(newData);
      setFormVisible(false);
    });
  };

  const handleDelete = (id: string) => {
    saveRegistrations((registrations as TH05.Registration[]).filter((r) => r.id !== id));
    message.success('Xóa đơn đăng ký thành công!');
  };

  // Approve one or many
  const handleApprove = (ids: string[]) => {
    const newData = (registrations as TH05.Registration[]).map((r) =>
      ids.includes(r.id) ? { ...r, status: 'approved' as const, note: '' } : r,
    );
    saveRegistrations(newData);
    ids.forEach((id) =>
      addHistory({
        registrationId: id,
        action: 'approved',
        actor: 'Admin',
        timestamp: moment().format('HH:mm DD/MM/YYYY'),
        reason: '',
      }),
    );
    message.success(`Đã duyệt ${ids.length} đơn!`);
    setSelectedRowKeys([]);
  };

  // Open reject modal
  const openRejectModal = (ids: string[]) => {
    rejectForm.resetFields();
    setRejectModal({ ids, visible: true });
  };

  const handleReject = () => {
    rejectForm.validateFields().then((values) => {
      const { reason } = values;
      const newData = (registrations as TH05.Registration[]).map((r) =>
        rejectModal.ids.includes(r.id)
          ? { ...r, status: 'rejected' as const, note: reason }
          : r,
      );
      saveRegistrations(newData);
      rejectModal.ids.forEach((id) =>
        addHistory({
          registrationId: id,
          action: 'rejected',
          actor: 'Admin',
          timestamp: moment().format('HH:mm DD/MM/YYYY'),
          reason,
        }),
      );
      message.success(`Đã từ chối ${rejectModal.ids.length} đơn!`);
      setRejectModal({ ids: [], visible: false });
      setSelectedRowKeys([]);
    });
  };

  const getHistoryForRegistration = (id: string) =>
    (history as TH05.ActionHistory[]).filter((h) => h.registrationId === id);

  const columns = [
    {
      title: 'Họ tên',
      dataIndex: 'fullName',
      key: 'fullName',
      sorter: (a: TH05.Registration, b: TH05.Registration) =>
        a.fullName.localeCompare(b.fullName),
    },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'SĐT', dataIndex: 'phone', key: 'phone' },
    {
      title: 'Giới tính',
      dataIndex: 'gender',
      key: 'gender',
      render: (g: string) => (g === 'male' ? 'Nam' : g === 'female' ? 'Nữ' : 'Khác'),
    },
    {
      title: 'Câu lạc bộ',
      dataIndex: 'clubId',
      key: 'clubId',
      render: (id: string) => getClubName(id),
      sorter: (a: TH05.Registration, b: TH05.Registration) =>
        getClubName(a.clubId).localeCompare(getClubName(b.clubId)),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      sorter: (a: TH05.Registration, b: TH05.Registration) => a.status.localeCompare(b.status),
      render: (s: string) => statusTag(s),
    },
    {
      title: 'Ngày đăng ký',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (d: string) => (d ? moment(d).format('DD/MM/YYYY HH:mm') : '—'),
      sorter: (a: TH05.Registration, b: TH05.Registration) =>
        (a.createdAt || '').localeCompare(b.createdAt || ''),
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: TH05.Registration) => {
        const histCount = getHistoryForRegistration(record.id).length;
        return (
          <Space size="small">
            <Tooltip title="Xem chi tiết">
              <Button size="small" icon={<EyeOutlined />} onClick={() => setDetailVisible(record)} />
            </Tooltip>
            <Tooltip title="Chỉnh sửa">
              <Button size="small" icon={<EditOutlined />} onClick={() => showForm(record)} />
            </Tooltip>
            <Tooltip title="Duyệt">
              <Button
                size="small"
                icon={<CheckOutlined />}
                type="primary"
                ghost
                onClick={() => handleApprove([record.id])}
                disabled={record.status === 'approved'}
              />
            </Tooltip>
            <Tooltip title="Từ chối">
              <Button
                size="small"
                icon={<CloseOutlined />}
                danger
                ghost
                onClick={() => openRejectModal([record.id])}
                disabled={record.status === 'rejected'}
              />
            </Tooltip>
            <Tooltip title={`Lịch sử (${histCount})`}>
              <Badge count={histCount} size="small">
                <Button
                  size="small"
                  icon={<HistoryOutlined />}
                  onClick={() => setHistoryVisible(record)}
                />
              </Badge>
            </Tooltip>
            <Popconfirm
              title="Xác nhận xóa đơn đăng ký này?"
              onConfirm={() => handleDelete(record.id)}
              okText="Xóa"
              cancelText="Hủy"
            >
              <Button size="small" icon={<DeleteOutlined />} danger />
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  return (
    <>
      {/* Search + Add + Bulk actions */}
      <div style={{ marginBottom: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <Input
          placeholder="Tìm kiếm theo họ tên, email..."
          prefix={<SearchOutlined />}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ maxWidth: 320 }}
          allowClear
        />
        <Button type="primary" icon={<PlusOutlined />} onClick={() => showForm()}>
          Thêm đơn đăng ký
        </Button>
        {selectedRowKeys.length > 0 && (
          <>
            <Button
              type="primary"
              icon={<CheckOutlined />}
              onClick={() => handleApprove(selectedRowKeys)}
            >
              Duyệt {selectedRowKeys.length} đơn đã chọn
            </Button>
            <Button
              danger
              icon={<CloseOutlined />}
              onClick={() => openRejectModal(selectedRowKeys)}
            >
              Từ chối {selectedRowKeys.length} đơn đã chọn
            </Button>
          </>
        )}
      </div>

      <Table
        dataSource={filtered}
        columns={columns}
        rowKey="id"
        pagination={{ pageSize: 10 }}
        rowSelection={{
          selectedRowKeys,
          onChange: (keys) => setSelectedRowKeys(keys as string[]),
        }}
      />

      {/* Add/Edit Form Modal */}
      <Modal
        title={editingRecord ? 'Chỉnh sửa đơn đăng ký' : 'Thêm đơn đăng ký mới'}
        visible={formVisible}
        onOk={handleOk}
        onCancel={() => setFormVisible(false)}
        width={700}
        destroyOnClose
        okText={editingRecord ? 'Cập nhật' : 'Thêm mới'}
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="fullName"
            label="Họ tên"
            rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Vui lòng nhập email' },
              { type: 'email', message: 'Email không hợp lệ' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="Số điện thoại">
            <Input />
          </Form.Item>
          <Form.Item name="gender" label="Giới tính">
            <Radio.Group>
              <Radio value="male">Nam</Radio>
              <Radio value="female">Nữ</Radio>
              <Radio value="other">Khác</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item name="address" label="Địa chỉ">
            <Input />
          </Form.Item>
          <Form.Item name="skills" label="Sở trường">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item
            name="clubId"
            label="Câu lạc bộ"
            rules={[{ required: true, message: 'Vui lòng chọn câu lạc bộ' }]}
          >
            <Select placeholder="Chọn câu lạc bộ">
              {(clubs as TH05.Club[]).map((c) => (
                <Option key={c.id} value={c.id}>
                  {c.name}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="reason" label="Lý do đăng ký">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Detail Modal */}
      <Modal
        title="Chi tiết đơn đăng ký"
        visible={!!detailVisible}
        onCancel={() => setDetailVisible(null)}
        footer={null}
        width={650}
      >
        {detailVisible && (
          <Descriptions bordered column={2} size="small">
            <Descriptions.Item label="Họ tên" span={2}>
              {detailVisible.fullName}
            </Descriptions.Item>
            <Descriptions.Item label="Email">{detailVisible.email}</Descriptions.Item>
            <Descriptions.Item label="SĐT">{detailVisible.phone}</Descriptions.Item>
            <Descriptions.Item label="Giới tính">
              {detailVisible.gender === 'male'
                ? 'Nam'
                : detailVisible.gender === 'female'
                ? 'Nữ'
                : 'Khác'}
            </Descriptions.Item>
            <Descriptions.Item label="Địa chỉ">{detailVisible.address}</Descriptions.Item>
            <Descriptions.Item label="Sở trường" span={2}>
              {detailVisible.skills}
            </Descriptions.Item>
            <Descriptions.Item label="Câu lạc bộ" span={2}>
              {getClubName(detailVisible.clubId)}
            </Descriptions.Item>
            <Descriptions.Item label="Lý do đăng ký" span={2}>
              {detailVisible.reason}
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái">{statusTag(detailVisible.status)}</Descriptions.Item>
            <Descriptions.Item label="Ngày đăng ký">
              {detailVisible.createdAt ? moment(detailVisible.createdAt).format('DD/MM/YYYY HH:mm') : '—'}
            </Descriptions.Item>
            {detailVisible.note && (
              <Descriptions.Item label="Ghi chú từ chối" span={2}>
                <Alert message={detailVisible.note} type="error" showIcon />
              </Descriptions.Item>
            )}
          </Descriptions>
        )}
      </Modal>

      {/* Reject Modal */}
      <Modal
        title={`Từ chối ${rejectModal.ids.length} đơn đăng ký`}
        visible={rejectModal.visible}
        onOk={handleReject}
        onCancel={() => setRejectModal({ ids: [], visible: false })}
        okText="Xác nhận từ chối"
        okButtonProps={{ danger: true }}
        cancelText="Hủy"
        destroyOnClose
      >
        <Form form={rejectForm} layout="vertical">
          <Form.Item
            name="reason"
            label="Lý do từ chối"
            rules={[{ required: true, message: 'Bắt buộc nhập lý do từ chối' }]}
          >
            <Input.TextArea rows={4} placeholder="Nhập lý do từ chối..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* History Modal */}
      <Modal
        title={`Lịch sử thao tác: ${historyVisible?.fullName}`}
        visible={!!historyVisible}
        onCancel={() => setHistoryVisible(null)}
        footer={null}
        width={600}
      >
        {historyVisible && (
          <>
            {getHistoryForRegistration(historyVisible.id).length === 0 ? (
              <Alert message="Chưa có lịch sử thao tác" type="info" showIcon />
            ) : (
              <Timeline>
                {getHistoryForRegistration(historyVisible.id).map((h) => (
                  <Timeline.Item
                    key={h.id}
                    color={h.action === 'approved' ? 'green' : 'red'}
                  >
                    <strong>Admin</strong> đã{' '}
                    <Tag color={h.action === 'approved' ? 'success' : 'error'}>
                      {h.action === 'approved' ? 'Duyệt' : 'Từ chối'}
                    </Tag>{' '}
                    vào lúc <strong>{h.timestamp}</strong>
                    {h.reason && (
                      <>
                        {' '}
                        với lý do: <em>{h.reason}</em>
                      </>
                    )}
                  </Timeline.Item>
                ))}
              </Timeline>
            )}
          </>
        )}
      </Modal>
    </>
  );
};

export default DangKyThanhVienComponent;
