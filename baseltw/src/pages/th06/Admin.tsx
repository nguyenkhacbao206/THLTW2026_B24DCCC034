import React, { useState, useEffect } from 'react';
import { useModel } from 'umi';
import { Table, Button, Space, Modal, Form, Input, InputNumber, Select, Rate, Card, Row, Col, Statistic, Popconfirm, message, Typography } from 'antd';

const { Title } = Typography;
import { PlusOutlined, EditOutlined, DeleteOutlined, PieChartOutlined, EnvironmentOutlined, DollarOutlined } from '@ant-design/icons';
import { TH06 } from '@/models/th06';
import Chart from 'react-apexcharts';

const { Option } = Select;

const Admin: React.FC = () => {
  const { destinations, itineraries, getData, saveDestinations } = useModel('th06');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingDestination, setEditingDestination] = useState<TH06.Destination | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    getData();
  }, []);

  const handleAdd = () => {
    setEditingDestination(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (record: TH06.Destination) => {
    setEditingDestination(record);
    form.setFieldsValue(record);
    setIsModalVisible(true);
  };

  const handleDelete = (id: string) => {
    const newData = destinations.filter((d) => d.id !== id);
    saveDestinations(newData);
    message.success('Đã xóa điểm đến thành công!');
  };

  const handleModalOk = () => {
    form.validateFields().then((values) => {
      let newData: TH06.Destination[];
      if (editingDestination) {
        newData = destinations.map((d) => (d.id === editingDestination.id ? { ...d, ...values } : d));
        message.success('Đã cập nhật điểm đến thành công!');
      } else {
        const newDest: TH06.Destination = {
          ...values,
          id: Date.now().toString(),
        };
        newData = [...destinations, newDest];
        message.success('Đã thêm điểm đến thành công!');
      }
      saveDestinations(newData);
      setIsModalVisible(false);
    });
  };

  const columns = [
    { title: 'Tên điểm đến', dataIndex: 'name', key: 'name' },
    { title: 'Loại hình', dataIndex: 'type', key: 'type', render: (type: string) => type.toUpperCase() },
    { title: 'Giá (VND)', dataIndex: 'price', key: 'price', render: (price: number) => price.toLocaleString() },
    { title: 'Rating', dataIndex: 'rating', key: 'rating', render: (rating: number) => <Rate disabled defaultValue={rating} /> },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: TH06.Destination) => (
        <Space size="middle">
          <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          <Popconfirm title="Bạn có chắc chắn muốn xóa?" onConfirm={() => handleDelete(record.id)}>
            <Button icon={<DeleteOutlined />} danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // Statistics data
  const totalItineraries = itineraries.length;
  const popularDestinations = destinations
    .map((d) => ({
      name: d.name,
      count: itineraries.filter((i) => i.items.some((item) => item.destinationId === d.id)).length,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const statsChartOptions: ApexCharts.ApexOptions = {
    chart: { type: 'bar' },
    xaxis: { categories: popularDestinations.map((d) => d.name) },
    title: { text: 'Điểm đến phổ biến (Số lần được chọn)', align: 'center' },
  };

  const statsChartSeries = [{ name: 'Lượt chọn', data: popularDestinations.map((d) => d.count) }];

  return (
    <div style={{ padding: '24px' }}>
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Tổng số điểm đến" value={destinations.length} prefix={<EnvironmentOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Tổng số lịch trình" value={totalItineraries} prefix={<PieChartOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Điểm đến đánh giá cao nhất" value={Math.max(...destinations.map(d => d.rating))} suffix="/ 5" prefix={<Rate disabled defaultValue={1} count={1} />} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Card title="Quản lý danh sách điểm đến" extra={<Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>Thêm mới</Button>}>
            <Table columns={columns} dataSource={destinations} rowKey="id" pagination={{ pageSize: 5 }} />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="Thống kê phổ biến">
            <Chart options={statsChartOptions} series={statsChartSeries} type="bar" height={350} />
          </Card>
        </Col>
      </Row>

      <Modal
        title={editingDestination ? 'Sửa điểm đến' : 'Thêm điểm đến mới'}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={() => setIsModalVisible(false)}
        width={700}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="name" label="Tên điểm đến" rules={[{ required: true }]}>
                <Input placeholder="Nhập tên điểm đến" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="type" label="Loại hình" rules={[{ required: true }]}>
                <Select placeholder="Chọn loại hình">
                  <Option value="beach">Biển</Option>
                  <Option value="mountain">Núi</Option>
                  <Option value="city">Thành phố</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="price" label="Giá (VND)" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="rating" label="Đánh giá" rules={[{ required: true }]}>
                <Rate />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="description" label="Mô tả">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Form.Item name="image" label="Link hình ảnh" rules={[{ required: true }]}>
            <Input placeholder="Dán link ảnh tại đây" />
          </Form.Item>

          <Title level={5}>Chi tiết chi phí (Dự tính mỗi lượt)</Title>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="foodCost" label="Ăn uống" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="accommodationCost" label="Lưu trú" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="transportCost" label="Di chuyển" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="visitingTime" label="Thời gian tham quan (giờ)" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Admin;
