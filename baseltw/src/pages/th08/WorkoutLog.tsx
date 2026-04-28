import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Select, DatePicker, Modal, Form, Space, Tag, Popconfirm, message, Row, Col, Typography } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import moment from 'moment';

const { RangePicker } = DatePicker;
const { Option } = Select;

const WorkoutLog: React.FC = () => {
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState<any>(null);
  const [form] = Form.useForm();
  
  // Filters
  const [searchText, setSearchText] = useState('');
  const [filterType, setFilterType] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<any>(null);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('th08_workouts') || '[]');
    setWorkouts(saved);
  }, []);

  const saveToLocal = (data: any[]) => {
    localStorage.setItem('th08_workouts', JSON.stringify(data));
    setWorkouts(data);
  };

  const showModal = (workout?: any) => {
    if (workout) {
      setEditingWorkout(workout);
      form.setFieldsValue({
        ...workout,
        date: moment(workout.date),
      });
    } else {
      setEditingWorkout(null);
      form.resetFields();
      form.setFieldsValue({ date: moment() });
    }
    setIsModalVisible(true);
  };

  const handleOk = () => {
    form.validateFields().then(values => {
      const formattedValues = {
        ...values,
        id: editingWorkout ? editingWorkout.id : Date.now(),
        date: values.date.format('YYYY-MM-DD'),
      };

      let newWorkouts;
      if (editingWorkout) {
        newWorkouts = workouts.map(w => w.id === editingWorkout.id ? formattedValues : w);
        message.success('Đã cập nhật buổi tập');
      } else {
        newWorkouts = [...workouts, formattedValues];
        message.success('Đã thêm buổi tập mới');
      }

      saveToLocal(newWorkouts);
      setIsModalVisible(false);
    });
  };

  const handleDelete = (id: number) => {
    const newWorkouts = workouts.filter(w => w.id !== id);
    saveToLocal(newWorkouts);
    message.success('Đã xóa buổi tập');
  };

  const filteredData = workouts.filter(item => {
    const matchSearch = item.type.toLowerCase().includes(searchText.toLowerCase()) || 
                       (item.note && item.note.toLowerCase().includes(searchText.toLowerCase()));
    const matchType = !filterType || item.type === filterType;
    const matchDate = !dateRange || (moment(item.date).isSameOrAfter(dateRange[0], 'day') && moment(item.date).isSameOrBefore(dateRange[1], 'day'));
    return matchSearch && matchType && matchDate;
  });

  const columns = [
    {
      title: 'Ngày',
      dataIndex: 'date',
      key: 'date',
      render: (text: string) => moment(text).format('DD/MM/YYYY'),
      sorter: (a: any, b: any) => moment(a.date).unix() - moment(b.date).unix(),
    },
    {
      title: 'Loại bài tập',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => <Tag color="blue">{type}</Tag>,
    },
    {
      title: 'Thời lượng (phút)',
      dataIndex: 'duration',
      key: 'duration',
    },
    {
      title: 'Calo đốt',
      dataIndex: 'calories',
      key: 'calories',
      render: (val: number) => <Text strong style={{ color: '#fa8c16' }}>{val} kcal</Text>,
    },
    {
      title: 'Ghi chú',
      dataIndex: 'note',
      key: 'note',
      ellipsis: true,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'Hoàn thành' ? 'green' : 'red'}>
          {status}
        </Tag>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button type="text" icon={<EditOutlined />} onClick={() => showModal(record)} />
          <Popconfirm title="Bạn có chắc chắn muốn xóa?" onConfirm={() => handleDelete(record.id)}>
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const { Text } = Typography;

  return (
    <div style={{ marginTop: '24px' }}>
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} md={6}>
          <Input 
            placeholder="Tìm theo tên/ghi chú..." 
            prefix={<SearchOutlined />} 
            onChange={e => setSearchText(e.target.value)}
            allowClear
          />
        </Col>
        <Col xs={24} md={6}>
          <Select 
            placeholder="Lọc theo loại" 
            style={{ width: '100%' }} 
            allowClear 
            onChange={val => setFilterType(val)}
          >
            <Option value="Cardio">Cardio</Option>
            <Option value="Strength">Strength</Option>
            <Option value="Yoga">Yoga</Option>
            <Option value="HIIT">HIIT</Option>
            <Option value="Other">Other</Option>
          </Select>
        </Col>
        <Col xs={24} md={8}>
          <RangePicker 
            style={{ width: '100%' }} 
            onChange={val => setDateRange(val)}
          />
        </Col>
        <Col xs={24} md={4} style={{ textAlign: 'right' }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => showModal()}>
            Thêm buổi tập
          </Button>
        </Col>
      </Row>

      <Table 
        columns={columns} 
        dataSource={filteredData} 
        rowKey="id" 
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingWorkout ? 'Sửa buổi tập' : 'Thêm buổi tập mới'}
        visible={isModalVisible}
        onOk={handleOk}
        onCancel={() => setIsModalVisible(false)}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="date" label="Ngày tập" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="type" label="Loại bài tập" rules={[{ required: true }]}>
                <Select placeholder="Chọn loại">
                  <Option value="Cardio">Cardio</Option>
                  <Option value="Strength">Strength</Option>
                  <Option value="Yoga">Yoga</Option>
                  <Option value="HIIT">HIIT</Option>
                  <Option value="Other">Other</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="duration" label="Thời lượng (phút)" rules={[{ required: true }]}>
                <Input type="number" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="calories" label="Calo đốt" rules={[{ required: true }]}>
                <Input type="number" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="status" label="Trạng thái" rules={[{ required: true }]}>
            <Select>
              <Option value="Hoàn thành">Hoàn thành</Option>
              <Option value="Bỏ lỡ">Bỏ lỡ</Option>
            </Select>
          </Form.Item>
          <Form.Item name="note" label="Ghi chú">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default WorkoutLog;
