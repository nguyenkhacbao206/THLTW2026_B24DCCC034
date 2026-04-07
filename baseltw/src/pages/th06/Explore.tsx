import React, { useState, useEffect } from 'react';
import { useModel } from 'umi';
import { Card, Row, Col, Rate, Tag, Select, InputNumber, Space, Empty } from 'antd';
import { TH06 } from '@/models/th06';

const { Meta } = Card;
const { Option } = Select;

const Explore: React.FC = () => {
  const { destinations, getData } = useModel('th06');
  const [filterType, setFilterType] = useState<TH06.DestinationType | 'all'>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(10000000);

  useEffect(() => {
    getData();
  }, []);

  const filteredDestinations = destinations.filter((d) => {
    const matchType = filterType === 'all' || d.type === filterType;
    const matchRating = d.rating >= minRating;
    const matchPrice = d.price <= maxPrice;
    return matchType && matchRating && matchPrice;
  });

  return (
    <div style={{ padding: '24px' }}>
      <Card title="Khám phá điểm đến" style={{ marginBottom: '24px' }}>
        <Space wrap size="large">
          <div>
            <span style={{ marginRight: '8px' }}>Loại hình:</span>
            <Select value={filterType} onChange={setFilterType} style={{ width: 150 }}>
              <Option value="all">Tất cả</Option>
              <Option value="beach">Biển</Option>
              <Option value="mountain">Núi</Option>
              <Option value="city">Thành phố</Option>
            </Select>
          </div>
          <div>
            <span style={{ marginRight: '8px' }}>Đánh giá tối thiểu:</span>
            <Rate value={minRating} onChange={setMinRating} />
          </div>
          <div>
            <span style={{ marginRight: '8px' }}>Giá tối đa (VND):</span>
            <InputNumber
              value={maxPrice}
              onChange={(val) => setMaxPrice(val || 0)}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => parseFloat(value!.replace(/\$\s?|(,*)/g, '')) as any}
              style={{ width: 150 }}
            />
          </div>
        </Space>
      </Card>

      {filteredDestinations.length > 0 ? (
        <Row gutter={[16, 16]}>
          {filteredDestinations.map((d) => (
            <Col xs={24} sm={12} md={8} lg={6} key={d.id}>
              <Card
                hoverable
                cover={<img alt={d.name} src={d.image} style={{ height: 200, objectFit: 'cover' }} />}
              >
                <Meta
                  title={d.name}
                  description={
                    <div>
                      <div style={{ marginBottom: '8px' }}>
                        <Tag color={d.type === 'beach' ? 'blue' : d.type === 'mountain' ? 'green' : 'orange'}>
                          {d.type === 'beach' ? 'Biển' : d.type === 'mountain' ? 'Núi' : 'Thành phố'}
                        </Tag>
                        <Rate disabled defaultValue={d.rating} style={{ fontSize: '14px' }} />
                      </div>
                      <p style={{ height: '40px', overflow: 'hidden' }}>{d.description}</p>
                      <div style={{ fontWeight: 'bold', color: '#f5222d', marginTop: '8px' }}>
                        Giá: {d.price.toLocaleString()} VND
                      </div>
                    </div>
                  }
                />
              </Card>
            </Col>
          ))}
        </Row>
      ) : (
        <Empty description="Không tìm thấy điểm đến phù hợp" />
      )}
    </div>
  );
};

export default Explore;
