import {
  Button,
  Form,
  Input,
  Modal,
  Space,
  Table,
  Popconfirm,
  message,
  Switch,
  DatePicker,
  Tag,
  Avatar,
  Tooltip,
  Drawer,
  Badge,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  TeamOutlined,
  SearchOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useModel } from 'umi';
import { useState, useEffect } from 'react';
import { TH05 } from '../../models/th05';
import moment from 'moment';

const CauLacBoComponent = () => {
  const { clubs, saveClubs, registrations, getData } = useModel('th05' as any);
  const [visible, setVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<TH05.Club | null>(null);
  const [memberDrawer, setMemberDrawer] = useState<TH05.Club | null>(null);
  const [searchText, setSearchText] = useState<string>('');
  const [form] = Form.useForm();

  useEffect(() => {
    getData();
  }, []);

  const filtered = clubs.filter(
    (c: TH05.Club) =>
      c.name?.toLowerCase().includes(searchText.toLowerCase()) ||
      c.director?.toLowerCase().includes(searchText.toLowerCase()),
  );

  const showModal = (record?: TH05.Club) => {
    if (record) {
      setEditingRecord(record);
      form.setFieldsValue({
        ...record,
        foundedDate: record.foundedDate ? moment(record.foundedDate) : undefined,
      });
    } else {
      setEditingRecord(null);
      form.resetFields();
      form.setFieldsValue({ active: true });
    }
    setVisible(true);
  };

  const handleOk = () => {
    form.validateFields().then((values) => {
      const data = {
        ...values,
        foundedDate: values.foundedDate ? values.foundedDate.format('YYYY-MM-DD') : '',
        avatar: values.avatar || '',
      };
      let newData;
      if (editingRecord) {
        newData = clubs.map((item: TH05.Club) =>
          item.id === editingRecord.id ? { ...item, ...data } : item,
        );
        message.success('Cập nhật câu lạc bộ thành công!');
      } else {
        newData = [...clubs, { ...data, id: Date.now().toString() }];
        message.success('Thêm câu lạc bộ thành công!');
      }
      saveClubs(newData);
      setVisible(false);
    });
  };

  const handleDelete = (id: string) => {
    const newData = clubs.filter((item: TH05.Club) => item.id !== id);
    saveClubs(newData);
    message.success('Xóa câu lạc bộ thành công!');
  };

  const getClubMembers = (clubId: string) =>
    (registrations as TH05.Registration[]).filter(
      (r) => r.clubId === clubId && r.status === 'approved',
    );

  const memberColumns = [
    { title: 'Họ tên', dataIndex: 'fullName', key: 'fullName' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'SĐT', dataIndex: 'phone', key: 'phone' },
    {
      title: 'Giới tính',
      dataIndex: 'gender',
      key: 'gender',
      render: (g: string) =>
        g === 'male' ? 'Nam' : g === 'female' ? 'Nữ' : 'Khác',
    },
    { title: 'Địa chỉ', dataIndex: 'address', key: 'address' },
  ];

  const columns = [
    {
      title: 'Ảnh đại diện',
      dataIndex: 'avatar',
      key: 'avatar',
      render: (avatar: string, record: TH05.Club) => (
        <Avatar
          src={avatar || undefined}
          icon={!avatar ? <UserOutlined /> : undefined}
          size={48}
          style={{ backgroundColor: '#1890ff' }}
        >
          {!avatar ? record.name?.[0] : undefined}
        </Avatar>
      ),
    },
    {
      title: 'Tên câu lạc bộ',
      dataIndex: 'name',
      key: 'name',
      sorter: (a: TH05.Club, b: TH05.Club) => a.name.localeCompare(b.name),
    },
    {
      title: 'Ngày thành lập',
      dataIndex: 'foundedDate',
      key: 'foundedDate',
      sorter: (a: TH05.Club, b: TH05.Club) =>
        (a.foundedDate || '').localeCompare(b.foundedDate || ''),
      render: (d: string) => (d ? moment(d).format('DD/MM/YYYY') : '—'),
    },
    {
      title: 'Mô tả',
      dataIndex: 'description',
      key: 'description',
      render: (html: string) => (
        <Tooltip title={<div dangerouslySetInnerHTML={{ __html: html || '' }} />}>
          <span style={{ maxWidth: 200, display: 'inline-block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {html?.replace(/<[^>]+>/g, '') || '—'}
          </span>
        </Tooltip>
      ),
    },
    {
      title: 'Chủ nhiệm CLB',
      dataIndex: 'director',
      key: 'director',
      sorter: (a: TH05.Club, b: TH05.Club) => a.director.localeCompare(b.director),
    },
    {
      title: 'Hoạt động',
      dataIndex: 'active',
      key: 'active',
      sorter: (a: TH05.Club, b: TH05.Club) => (a.active === b.active ? 0 : a.active ? -1 : 1),
      render: (active: boolean) =>
        active ? (
          <Tag color="success">Có</Tag>
        ) : (
          <Tag color="default">Không</Tag>
        ),
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: TH05.Club) => {
        const memberCount = getClubMembers(record.id).length;
        return (
          <Space>
            <Tooltip title="Xem thành viên">
              <Badge count={memberCount} size="small">
                <Button
                  icon={<TeamOutlined />}
                  onClick={() => setMemberDrawer(record)}
                />
              </Badge>
            </Tooltip>
            <Tooltip title="Chỉnh sửa">
              <Button icon={<EditOutlined />} onClick={() => showModal(record)} />
            </Tooltip>
            <Popconfirm
              title="Bạn có chắc chắn muốn xóa câu lạc bộ này?"
              onConfirm={() => handleDelete(record.id)}
              okText="Xóa"
              cancelText="Hủy"
            >
              <Tooltip title="Xóa">
                <Button icon={<DeleteOutlined />} danger />
              </Tooltip>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  return (
    <>
      <div style={{ marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
        <Input
          placeholder="Tìm kiếm theo tên CLB hoặc chủ nhiệm..."
          prefix={<SearchOutlined />}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ maxWidth: 360 }}
          allowClear
        />
        <Button type="primary" icon={<PlusOutlined />} onClick={() => showModal()}>
          Thêm câu lạc bộ
        </Button>
      </div>

      <Table
        dataSource={filtered}
        columns={columns}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />

      {/* Add/Edit Modal */}
      <Modal
        title={editingRecord ? 'Chỉnh sửa câu lạc bộ' : 'Thêm câu lạc bộ mới'}
        visible={visible}
        onOk={handleOk}
        onCancel={() => setVisible(false)}
        width={700}
        destroyOnClose
        okText={editingRecord ? 'Cập nhật' : 'Thêm mới'}
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical">
          <Form.Item name="avatar" label="URL ảnh đại diện">
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item
            name="name"
            label="Tên câu lạc bộ"
            rules={[{ required: true, message: 'Vui lòng nhập tên câu lạc bộ' }]}
          >
            <Input placeholder="Nhập tên câu lạc bộ" />
          </Form.Item>
          <Form.Item name="foundedDate" label="Ngày thành lập">
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="description" label="Mô tả (hỗ trợ HTML)">
            <Input.TextArea rows={4} placeholder="<b>Mô tả</b> câu lạc bộ..." />
          </Form.Item>
          <Form.Item
            name="director"
            label="Chủ nhiệm CLB"
            rules={[{ required: true, message: 'Vui lòng nhập tên chủ nhiệm' }]}
          >
            <Input placeholder="Nhập tên chủ nhiệm" />
          </Form.Item>
          <Form.Item name="active" label="Hoạt động" valuePropName="checked">
            <Switch checkedChildren="Có" unCheckedChildren="Không" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Member Drawer */}
      <Drawer
        title={`Thành viên CLB: ${memberDrawer?.name}`}
        visible={!!memberDrawer}
        onClose={() => setMemberDrawer(null)}
        width={800}
      >
        <Table
          dataSource={memberDrawer ? getClubMembers(memberDrawer.id) : []}
          columns={memberColumns}
          rowKey="id"
          pagination={{ pageSize: 8 }}
          size="small"
        />
      </Drawer>
    </>
  );
};

export default CauLacBoComponent;
