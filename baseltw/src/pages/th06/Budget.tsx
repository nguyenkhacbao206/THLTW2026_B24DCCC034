import React, { useEffect, useMemo } from 'react';
import { useModel } from 'umi';
import { Card, Row, Col, Typography, Alert, List, Tag, Empty } from 'antd';
import Chart from 'react-apexcharts';

const { Title, Text } = Typography;

const Budget: React.FC = () => {
  const { itineraries, destinations, getData } = useModel('th06');

  useEffect(() => {
    getData();
  }, []);

  const latestItinerary = itineraries[itineraries.length - 1];

  const budgetStats = useMemo(() => {
    if (!latestItinerary) return null;

    let food = 0;
    let accommodation = 0;
    let transport = 0;

    latestItinerary.items.forEach((item) => {
      const dest = destinations.find((d) => d.id === item.destinationId);
      if (dest) {
        food += dest.foodCost;
        accommodation += dest.accommodationCost;
        transport += dest.transportCost;
      }
    });

    const total = food + accommodation + transport;

    return {
      food,
      accommodation,
      transport,
      total,
      limit: latestItinerary.budgetLimit,
    };
  }, [latestItinerary, destinations]);

  if (!latestItinerary) {
    return (
      <div style={{ padding: '24px' }}>
        <Empty description="Chưa có lịch trình nào được tạo. Vui lòng tạo lịch trình ở tab 'Tạo lịch trình'." />
      </div>
    );
  }

  const chartOptions: ApexCharts.ApexOptions = {
    labels: ['Ăn uống', 'Lưu trú', 'Di chuyển'],
    colors: ['#ff4d4f', '#52c41a', '#1890ff'],
    legend: {
      position: 'bottom',
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 300,
          },
        },
      },
    ],
  };

  const chartSeries = [budgetStats?.food || 0, budgetStats?.accommodation || 0, budgetStats?.transport || 0];

  const overBudget = (budgetStats?.total || 0) > (budgetStats?.limit || 0);

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>Quản lý ngân sách: {latestItinerary.name}</Title>

      {overBudget && (
        <Alert
          message="Cảnh báo vượt ngân sách!"
          description={`Tổng chi phí (${budgetStats?.total.toLocaleString()} VND) đã vượt quá ngân sách dự kiến (${budgetStats?.limit.toLocaleString()} VND).`}
          type="error"
          showIcon
          style={{ marginBottom: '24px' }}
        />
      )}

      <Row gutter={[24, 24]}>
        <Col xs={24} md={12}>
          <Card title="Phân bổ chi phí">
            <Chart options={chartOptions} series={chartSeries} type="pie" width="100%" height={350} />
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card title="Chi tiết danh mục">
            <List>
              <List.Item extra={<Text strong>{budgetStats?.food.toLocaleString()} VND</Text>}>
                <List.Item.Meta title="Ăn uống" description="Bao gồm các bữa chính và đồ ăn nhẹ" />
              </List.Item>
              <List.Item extra={<Text strong>{budgetStats?.accommodation.toLocaleString()} VND</Text>}>
                <List.Item.Meta title="Lưu trú" description="Khách sạn, homestay, resort" />
              </List.Item>
              <List.Item extra={<Text strong>{budgetStats?.transport.toLocaleString()} VND</Text>}>
                <List.Item.Meta title="Di chuyển" description="Vé máy bay, tàu hỏa, taxi, thuê xe" />
              </List.Item>
              <List.Item extra={<Title level={4}>{budgetStats?.total.toLocaleString()} VND</Title>}>
                <List.Item.Meta title={<Text strong>TỔNG CỘNG</Text>} />
              </List.Item>
            </List>
          </Card>
        </Col>
      </Row>

      <Card title="Lịch sử các điểm đến trong ngân sách" style={{ marginTop: '24px' }}>
        <List
          dataSource={latestItinerary.items}
          renderItem={(item) => {
            const dest = destinations.find((d) => d.id === item.destinationId);
            const itemTotal = (dest?.foodCost || 0) + (dest?.accommodationCost || 0) + (dest?.transportCost || 0);
            return (
              <List.Item extra={<Tag color="volcano">{itemTotal.toLocaleString()} VND</Tag>}>
                <List.Item.Meta title={dest?.name} description={`Ngày ${item.day}`} />
              </List.Item>
            );
          }}
        />
      </Card>
    </div>
  );
};

export default Budget;
