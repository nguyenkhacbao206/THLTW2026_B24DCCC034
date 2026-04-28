import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Progress, Tag, Button, Drawer, Form, Input, Select, DatePicker, Popconfirm, message, Segmented, Typography, InputNumber } from 'antd';
import { PlusOutlined, DeleteOutlined, EditOutlined, CheckCircleOutlined, SyncOutlined, CloseCircleOutlined } from '@ant-design/icons';
import moment from 'moment';

const { Option } = Select;
const { Title, Text } = Typography;

const GoalManagement: React.FC = () => {
  const [goals, setGoals] = useState<any[]>([]);
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [filterStatus, setFilterStatus] = useState('Đang thực hiện');
  const [form] = Form.useForm();

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('th08_goals') || '[]');
    setGoals(saved);
  }, []);

  const saveToLocal = (data: any[]) => {
    localStorage.setItem('th08_goals', JSON.stringify(data));
    setGoals(data);
  };

  const handleAddGoal = (values: any) => {
    const newGoal = {
      ...values,
      id: Date.now(),
      deadline: values.deadline.format('YYYY-MM-DD'),
      progress: Math.min(Math.round((values.current / values.target) * 100), 100),
      status: 'Đang thực hiện',
    };
    const newGoals = [...goals, newGoal];
    saveToLocal(newGoals);
    setIsDrawerVisible(false);
    form.resetFields();
    message.success('Đã thêm mục tiêu mới');
  };

  const handleUpdateCurrent = (id: number, value: number) => {
    const newGoals = goals.map(g => {
      if (g.id === id) {
        const progress = Math.min(Math.round((value / g.target) * 100), 100);
        return { 
          ...g, 
          current: value, 
          progress,
          status: progress >= 100 ? 'Đã đạt' : g.status
        };
      }
      return g;
    });
    saveToLocal(newGoals);
    message.success('Đã cập nhật tiến độ');
  };

  const handleDeleteGoal = (id: number) => {
    const newGoals = goals.filter(g => g.id !== id);
    saveToLocal(newGoals);
    message.success('Đã xóa mục tiêu');
  };

  const filteredGoals = goals.filter(g => {
    if (filterStatus === 'Tất cả') return true;
    return g.status === filterStatus;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Đã đạt': return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'Đang thực hiện': return <SyncOutlined spin style={{ color: '#1890ff' }} />;
      case 'Đã hủy': return <CloseCircleOutlined style={{ color: '#ff4d4f' }} />;
      default: return null;
    }
  };

  return (
    <div style={{ marginTop: '24px' }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: '24px' }}>
        <Col>
          <Segmented
            options={['Tất cả', 'Đang thực hiện', 'Đã đạt', 'Đã hủy']}
            value={filterStatus}
            onChange={(val: any) => setFilterStatus(val)}
          />
        </Col>
        <Col>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsDrawerVisible(true)}>
            Thêm mục tiêu
          </Button>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {filteredGoals.map(goal => (
          <Col xs={24} sm={12} lg={8} key={goal.id}>
            <Card 
              hoverable
              title={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>{getStatusIcon(goal.status)} {goal.title}</span>
                  <Popconfirm title="Xóa mục tiêu này?" onConfirm={() => handleDeleteGoal(goal.id)}>
                    <Button type="text" danger icon={<DeleteOutlined />} />
                  </Popconfirm>
                </div>
              }
              actions={[
                <div style={{ padding: '0 12px' }}>
                  <Text type="secondary">Cập nhật: </Text>
                  <InputNumber 
                    size="small" 
                    min={0} 
                    defaultValue={goal.current} 
                    onBlur={(e: any) => handleUpdateCurrent(goal.id, parseFloat(e.target.value))}
                    style={{ width: '80px' }}
                  />
                  <Text type="secondary"> / {goal.target}</Text>
                </div>
              ]}
            >
              <div style={{ marginBottom: '12px' }}>
                <Tag color="purple">{goal.type}</Tag>
                <Text type="secondary" style={{ float: 'right' }}>Deadline: {moment(goal.deadline).format('DD/MM/YYYY')}</Text>
              </div>
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <Progress 
                  type="circle" 
                  percent={goal.progress} 
                  strokeColor={{
                    '0%': '#108ee9',
                    '100%': '#87d068',
                  }}
                />
              </div>
              <div style={{ textAlign: 'center' }}>
                <Text strong>{goal.status}</Text>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Drawer
        title="Thêm mục tiêu mới"
        width={400}
        onClose={() => setIsDrawerVisible(false)}
        visible={isDrawerVisible}
        bodyStyle={{ paddingBottom: 80 }}
      >
        <Form form={form} layout="vertical" onFinish={handleAddGoal}>
          <Form.Item name="title" label="Tên mục tiêu" rules={[{ required: true }]}>
            <Input placeholder="VD: Giảm 5kg cân nặng" />
          </Form.Item>
          <Form.Item name="type" label="Loại mục tiêu" rules={[{ required: true }]}>
            <Select placeholder="Chọn loại">
              <Option value="Giảm cân">Giảm cân</Option>
              <Option value="Tăng cơ">Tăng cơ</Option>
              <Option value="Cải thiện sức bền">Cải thiện sức bền</Option>
              <Option value="Khác">Khác</Option>
            </Select>
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="target" label="Giá trị mục tiêu" rules={[{ required: true }]}>
                <Input type="number" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="current" label="Giá trị hiện tại" rules={[{ required: true }]}>
                <Input type="number" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="deadline" label="Hạn chót" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Lưu mục tiêu
            </Button>
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
};

export default GoalManagement;
