import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Input,
  Select,
  Space,
  Modal,
  Form,
  InputNumber,
  Popconfirm,
  message,
  Tag,
  Tooltip,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { useModel } from 'umi';

const { Option } = Select;

const MOCK_INSTRUCTORS = [
  'Nguyễn Khắc Bảo',
  'Đặng Công Minh',
  'Đào Xuân Hoàng',
  'Dương Việt Anh',
  'Dương Minh Vũ',
  'Nguyễn Văn Hải',

];

const STATUS_MAP = {
  Open: { text: 'Đang mở', color: 'success' },
  Closed: { text: 'Đã kết thúc', color: 'default' },
  Paused: { text: 'Tạm dừng', color: 'warning' },
};

const CourseManagement = () => {
  const { courses, saveCourses, getData } = useModel('ktgt' as any);

  const [visible, setVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [form] = Form.useForm();

  // Filters
  const [searchText, setSearchText] = useState('');
  const [filterInstructor, setFilterInstructor] = useState<string | undefined>(undefined);
  const [filterStatus, setFilterStatus] = useState<string | undefined>(undefined);

  useEffect(() => {
    getData();
  }, [getData]);

  const showModal = (record?: any) => {
    if (record) {
      setEditingRecord(record);
      form.setFieldsValue(record);
    } else {
      setEditingRecord(null);
      form.resetFields();
      form.setFieldsValue({ status: 'Open', studentsCount: 0 }); // Default values
    }
    setVisible(true);
  };

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        let newData;
        if (editingRecord) {
          newData = courses.map((item: any) =>
            item.id === editingRecord.id ? { ...item, ...values } : item,
          );
          message.success('Cập nhật khóa học thành công!');
        } else {
          newData = [...courses, { ...values, id: Date.now().toString() }];
          message.success('Thêm khóa học thành công!');
        }
        saveCourses(newData);
        setVisible(false);
      })
      .catch((info) => {
        console.log('Validate Failed:', info);
      });
  };

  const handleDelete = (id: string) => {
    const newData = courses.filter((item: any) => item.id !== id);
    saveCourses(newData);
    message.success('Xóa khóa học thành công!');
  };

  const filteredCourses = courses.filter((c: any) => {
    const displayId = `KH-${c.id.substring(c.id.length - 4)}`;
    const matchName =
      c.name?.toLowerCase().includes(searchText.toLowerCase()) ||
      c.id?.toLowerCase().includes(searchText.toLowerCase()) ||
      // c.STATUS_MAP?.toLowerCase().includes(searchText.toLowerCase()) ||
      displayId.toLowerCase().includes(searchText.toLowerCase());
    const matchInstructor = filterInstructor ? c.instructor === filterInstructor : true;
    const matchStatus = filterStatus ? c.status === filterStatus : true;
    return matchName && matchInstructor && matchStatus;
  });

  const columns = [
    {
      title: 'ID Khóa học',
      dataIndex: 'id',
      key: 'id',
      render: (id: string) => `KH-${id.substring(id.length - 4)}`, // Hiển thị 4 số cuối làm ID cho đẹp
    },
    {
      title: 'Tên khóa học',
      dataIndex: 'name',
      key: 'name',
      sorter: (a: any, b: any) => a.name.localeCompare(b.name),
    },
    {
      title: 'Giảng viên',
      dataIndex: 'instructor',
      key: 'instructor',
    },
    {
      title: 'Số lượng học viên',
      dataIndex: 'studentsCount',
      key: 'studentsCount',
      sorter: (a: any, b: any) => a.studentsCount - b.studentsCount,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: 'Open' | 'Closed' | 'Paused') => {
        const mapped = STATUS_MAP[status] || STATUS_MAP.Open;
        return <Tag color={mapped.color}>{mapped.text}</Tag>;
      },
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: any) => {
        const canDelete = record.studentsCount === 0;
        return (
          <Space>
            <Tooltip title="Chỉnh sửa">
              <Button type="primary" ghost icon={<EditOutlined />} onClick={() => showModal(record)} />
            </Tooltip>

            {canDelete ? (
              <Popconfirm
                title="Bạn có chắc chắn muốn xóa khóa học này?"
                onConfirm={() => handleDelete(record.id)}
                okText="Xóa"
                cancelText="Hủy"
              >
                <Tooltip title="Xóa">
                  <Button danger icon={<DeleteOutlined />} />
                </Tooltip>
              </Popconfirm>
            ) : (
              <Tooltip title="Chỉ được xóa khóa học chưa có học viên">
                <Button danger disabled icon={<DeleteOutlined />} />
              </Tooltip>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <Card title="Quản lý Khóa học trực tuyến">
      <div style={{ marginBottom: 16, display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <Space style={{ flexWrap: 'wrap' }}>
          <Input
            placeholder="Tìm kiếm theo mã/tên khóa học..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
            allowClear
          />
          <Select
            placeholder="Lọc theo giảng viên"
            style={{ width: 200 }}
            allowClear
            value={filterInstructor}
            onChange={setFilterInstructor}
          >
            {MOCK_INSTRUCTORS.map(instructor => (
              <Option key={instructor} value={instructor}>{instructor}</Option>
            ))}
          </Select>
          <Select
            placeholder="Lọc theo trạng thái"
            style={{ width: 160 }}
            allowClear
            value={filterStatus}
            onChange={setFilterStatus}
          >
            <Option value="Open">Đang mở</Option>
            <Option value="Closed">Đã kết thúc</Option>
            <Option value="Paused">Tạm dừng</Option>
          </Select>
        </Space>

        <Button type="primary" icon={<PlusOutlined />} onClick={() => showModal()}>
          Thêm khóa học
        </Button>
      </div>

      <Table
        dataSource={filteredCourses}
        columns={columns}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingRecord ? 'Chỉnh sửa khóa học' : 'Thêm khóa học mới'}
        visible={visible}
        onOk={handleOk}
        onCancel={() => setVisible(false)}
        width={700}
        destroyOnClose
        maskClosable={false}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="Tên khóa học"
            rules={[
              { required: true, message: 'Vui lòng nhập tên khóa học!' },
              { max: 100, message: 'Tên khóa học tối đa 100 ký tự!' },
              () => ({
                validator(_, value) {
                  if (!value) return Promise.resolve();
                  // Kiểm tra trùng tên khóa học
                  const isDuplicate = courses.some(
                    (c: any) => c.name.toLowerCase() === value.toLowerCase() && c.id !== editingRecord?.id
                  );
                  if (isDuplicate) {
                    return Promise.reject(new Error('Tên khóa học đã tồn tại!'));
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input maxLength={100} showCount placeholder="Nhập tên khóa học" />
          </Form.Item>

          <Form.Item
            name="instructor"
            label="Giảng viên"
            rules={[{ required: true, message: 'Vui lòng chọn giảng viên!' }]}
          >
            <Select placeholder="Chọn giảng viên">
              {MOCK_INSTRUCTORS.map(instructor => (
                <Option key={instructor} value={instructor}>{instructor}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="studentsCount"
            label="Số lượng học viên"
            rules={[{ required: true, message: 'Vui lòng nhập số lượng học viên!' }]}
          >
            <InputNumber min={0} style={{ width: '100%' }} placeholder="Nhập số lượng học viên" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Mô tả khóa học (HTML)"
            rules={[{ required: true, message: 'Vui lòng nhập mô tả!' }]}
            extra="Bạn có thể sử dụng thẻ HTML cơ bản (ví dụ: <b>, <i>, <br>)"
          >
            <Input.TextArea rows={4} placeholder="Nhập mô tả khóa học..." />
          </Form.Item>

          {/* Để check HTML -> Hiển thị preview */}
          <Form.Item
            shouldUpdate={(prevValues, currentValues) => prevValues.description !== currentValues.description}
          >
            {({ getFieldValue }) => {
              const htmlContent = getFieldValue('description') || '';
              return htmlContent ? (
                <div style={{ padding: 10, background: '#f5f5f5', borderRadius: 4 }}>
                  <strong>Quy lô xem trước HTML: </strong>
                  <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
                </div>
              ) : null;
            }}
          </Form.Item>

          <Form.Item
            name="status"
            label="Trạng thái"
            rules={[{ required: true, message: 'Vui lòng chọn trạng thái!' }]}
          >
            <Select placeholder="Chọn trạng thái">
              <Option value="Open">Đang mở</Option>
              <Option value="Closed">Đã kết thúc</Option>
              <Option value="Paused">Tạm dừng</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default CourseManagement;
