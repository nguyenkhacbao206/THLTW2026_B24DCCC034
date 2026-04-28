import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Space, Tag, Popconfirm, message, Typography, Row, Col, DatePicker } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import moment from 'moment';

const { Text } = Typography;

const HealthLog: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingLog, setEditingLog] = useState<any>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('th08_health') || '[]');
    setLogs(saved);
  }, []);

  const saveToLocal = (data: any[]) => {
    localStorage.setItem('th08_health', JSON.stringify(data));
    setLogs(data);
  };

  const calculateBMI = (weight: number, height: number) => {
    if (!weight || !height) return 0;
    const heightInMeters = height / 100;
    return parseFloat((weight / (heightInMeters * heightInMeters)).toFixed(1));
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { text: 'Thiếu cân', color: 'blue' };
    if (bmi < 25) return { text: 'Bình thường', color: 'green' };
    if (bmi < 30) return { text: 'Thừa cân', color: 'orange' };
    return { text: 'Béo phì', color: 'red' };
  };

  const showModal = (log?: any) => {
    if (log) {
      setEditingLog(log);
      form.setFieldsValue({
        ...log,
        date: moment(log.date),
      });
    } else {
      setEditingLog(null);
      form.resetFields();
      form.setFieldsValue({ date: moment() });
    }
    setIsModalVisible(true);
  };

  const handleOk = () => {
    form.validateFields().then(values => {
      const formattedValues = {
        ...values,
        id: editingLog ? editingLog.id : Date.now(),
        date: values.date.format('YYYY-MM-DD'),
        bmi: calculateBMI(values.weight, values.height),
      };

      let newLogs;
      if (editingLog) {
        newLogs = logs.map(l => l.id === editingLog.id ? formattedValues : l);
        message.success('Đã cập nhật chỉ số');
      } else {
        newLogs = [...logs, formattedValues];
        message.success('Đã thêm chỉ số mới');
      }

      saveToLocal(newLogs);
      setIsModalVisible(false);
    });
  };

  const handleDelete = (id: number) => {
    const newLogs = logs.filter(l => l.id !== id);
    saveToLocal(newLogs);
    message.success('Đã xóa chỉ số');
  };

  const columns = [
    {
      title: 'Ngày',
      dataIndex: 'date',
      key: 'date',
      render: (text: string) => moment(text).format('DD/MM/YYYY'),
      sorter: (a: any, b: any) => moment(a.date).unix() - moment(b.date).unix(),
    },
    {
      title: 'Cân nặng (kg)',
      dataIndex: 'weight',
      key: 'weight',
    },
    {
      title: 'Chiều cao (cm)',
      dataIndex: 'height',
      key: 'height',
    },
    {
      title: 'BMI',
      dataIndex: 'bmi',
      key: 'bmi',
      render: (bmi: number) => {
        const category = getBMICategory(bmi);
        return (
          <span>
            <Text strong>{bmi}</Text> <Tag color={category.color} style={{ marginLeft: '8px' }}>{category.text}</Tag>
          </span>
        );
      },
    },
    {
      title: 'Nhịp tim (bpm)',
      dataIndex: 'heartRate',
      key: 'heartRate',
    },
    {
      title: 'Giờ ngủ (h)',
      dataIndex: 'sleep',
      key: 'sleep',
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

  return (
    <div style={{ marginTop: '24px' }}>
      <div style={{ textAlign: 'right', marginBottom: '24px' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => showModal()}>
          Thêm chỉ số
        </Button>
      </div>

      <Table 
        columns={columns} 
        dataSource={logs} 
        rowKey="id" 
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingLog ? 'Sửa chỉ số sức khỏe' : 'Thêm chỉ số sức khỏe'}
        visible={isModalVisible}
        onOk={handleOk}
        onCancel={() => setIsModalVisible(false)}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical">
          <Form.Item name="date" label="Ngày ghi nhận" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="weight" label="Cân nặng (kg)" rules={[{ required: true }]}>
                <Input type="number" step="0.1" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="height" label="Chiều cao (cm)" rules={[{ required: true }]}>
                <Input type="number" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="heartRate" label="Nhịp tim lúc nghỉ (bpm)">
                <Input type="number" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="sleep" label="Giờ ngủ (giờ)">
                <Input type="number" step="0.5" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};

export default HealthLog;
