import React, { useState, useEffect } from 'react';
import { useModel } from 'umi';
import { Card, Button, List, Select, Input, Space, Divider, Typography, Row, Col, Alert, Empty, message } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { TH06 } from '@/models/th06';

const { Title, Text } = Typography;
const { Option } = Select;

const Planner: React.FC = () => {
  const { destinations, itineraries, getData, saveItineraries } = useModel('th06');
  const [currentItinerary, setCurrentItinerary] = useState<TH06.Itinerary>({
    id: Date.now().toString(),
    name: 'Kế hoạch du lịch mới',
    items: [],
    budgetLimit: 5000000,
    createdAt: new Date().toISOString(),
  });

  useEffect(() => {
    getData();
  }, []);

  const addDestination = (destinationId: string, day: number) => {
    const newItem: TH06.ItineraryItem = {
      id: Math.random().toString(36).substr(2, 9),
      day,
      destinationId,
    };
    setCurrentItinerary({
      ...currentItinerary,
      items: [...currentItinerary.items, newItem],
    });
  };

  const removeDestination = (itemId: string) => {
    setCurrentItinerary({
      ...currentItinerary,
      items: currentItinerary.items.filter((i) => i.id !== itemId),
    });
  };

  const calculateTotalBudget = () => {
    return currentItinerary.items.reduce((total, item) => {
      const dest = destinations.find((d) => d.id === item.destinationId);
      if (dest) {
        return total + dest.foodCost + dest.accommodationCost + dest.transportCost;
      }
      return total;
    }, 0);
  };

  const calculateTotalTime = () => {
    return currentItinerary.items.reduce((total, item) => {
      const dest = destinations.find((d) => d.id === item.destinationId);
      return total + (dest?.visitingTime || 0);
    }, 0);
  };

  const saveToHistory = () => {
    const newItineraries = [...itineraries, currentItinerary];
    saveItineraries(newItineraries);
    message.success('Đã lưu lịch trình thành công!');
  };

  const totalBudget = calculateTotalBudget();
  const overBudget = totalBudget > currentItinerary.budgetLimit;

  // Group items by day
  const days = Array.from({ length: 3 }, (_, i) => i + 1); // Mocking 3 days for now

  return (
    <div style={{ padding: '24px' }}>
      <Row gutter={24}>
        <Col xs={24} md={16}>
          <Card title="Xây dựng lịch trình" extra={<Button type="primary" onClick={saveToHistory}>Lưu lịch trình</Button>}>
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              <div>
                <Text strong>Tên lịch trình: </Text>
                <Input
                  value={currentItinerary.name}
                  onChange={(e) => setCurrentItinerary({ ...currentItinerary, name: e.target.value })}
                  style={{ width: '300px', marginLeft: '8px' }}
                />
              </div>
              <div>
                <Text strong>Ngân sách dự kiến (VND): </Text>
                <Input
                  type="number"
                  value={currentItinerary.budgetLimit}
                  onChange={(e) => setCurrentItinerary({ ...currentItinerary, budgetLimit: Number(e.target.value) })}
                  style={{ width: '200px', marginLeft: '8px' }}
                />
              </div>

              {days.map((day) => (
                <Card key={day} type="inner" title={`Ngày ${day}`} style={{ marginBottom: '16px' }}>
                  <List
                    dataSource={currentItinerary.items.filter((i) => i.day === day)}
                    renderItem={(item) => {
                      const dest = destinations.find((d) => d.id === item.destinationId);
                      return (
                        <List.Item
                          actions={[
                            <Button
                              type="text"
                              danger
                              icon={<DeleteOutlined />}
                              onClick={() => removeDestination(item.id)}
                            />,
                          ]}
                        >
                          <List.Item.Meta
                            title={dest?.name}
                            description={`Thời gian tham quan: ${dest?.visitingTime}h | Chi phí: ${(
                              (dest?.foodCost || 0) +
                              (dest?.accommodationCost || 0) +
                              (dest?.transportCost || 0)
                            ).toLocaleString()} VND`}
                          />
                        </List.Item>
                      );
                    }}
                  />
                  <Divider dashed style={{ margin: '12px 0' }} />
                  <Space>
                    <Select
                      placeholder="Chọn điểm đến"
                      style={{ width: 200 }}
                      onChange={(val) => addDestination(val, day)}
                    >
                      {destinations.map((d) => (
                        <Option key={d.id} value={d.id}>
                          {d.name}
                        </Option>
                      ))}
                    </Select>
                    <Button type="dashed" icon={<PlusOutlined />}>Thêm điểm đến</Button>
                  </Space>
                </Card>
              ))}
            </Space>
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card title="Tổng quan ngân sách & Thời gian">
            <div style={{ marginBottom: '16px' }}>
              <Text type="secondary">Tổng chi phí dự tính:</Text>
              <Title level={3} style={{ marginTop: '4px', color: overBudget ? '#f5222d' : '#52c41a' }}>
                {totalBudget.toLocaleString()} VND
              </Title>
              {overBudget && (
                <Alert
                  message="Vượt ngân sách!"
                  description={`Bạn đã vượt quá ngân sách ${ (totalBudget - currentItinerary.budgetLimit).toLocaleString() } VND`}
                  type="error"
                  showIcon
                />
              )}
            </div>
            <Divider />
            <div>
              <Text type="secondary">Tổng thời gian tham quan:</Text>
              <Title level={4} style={{ marginTop: '4px' }}>
                {calculateTotalTime()} giờ
              </Title>
            </div>
            <Divider />
            <Text type="secondary">Gợi ý: Hãy cân đối lại các điểm đến hoặc tăng ngân sách để có trải nghiệm tốt nhất.</Text>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Planner;
