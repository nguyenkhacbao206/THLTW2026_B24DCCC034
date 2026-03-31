import { Card, Row, Col, Statistic } from 'antd';
import {
  TrophyOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import { useModel } from 'umi';
import { useEffect } from 'react';
import ReactApexChart from 'react-apexcharts';
import { TH05 } from '../../models/th05';

const ThongKeComponent = () => {
  const { clubs, registrations, getData } = useModel('th05' as any);

  useEffect(() => {
    getData();
  }, []);

  const totalClubs = (clubs as TH05.Club[]).length;
  const pending = (registrations as TH05.Registration[]).filter((r) => r.status === 'pending').length;
  const approved = (registrations as TH05.Registration[]).filter((r) => r.status === 'approved').length;
  const rejected = (registrations as TH05.Registration[]).filter((r) => r.status === 'rejected').length;

  // Chart: registrations per club × 3 statuses
  const clubNames = (clubs as TH05.Club[]).map((c) => c.name);
  const pendingData = (clubs as TH05.Club[]).map(
    (c) =>
      (registrations as TH05.Registration[]).filter(
        (r) => r.clubId === c.id && r.status === 'pending',
      ).length,
  );
  const approvedData = (clubs as TH05.Club[]).map(
    (c) =>
      (registrations as TH05.Registration[]).filter(
        (r) => r.clubId === c.id && r.status === 'approved',
      ).length,
  );
  const rejectedData = (clubs as TH05.Club[]).map(
    (c) =>
      (registrations as TH05.Registration[]).filter(
        (r) => r.clubId === c.id && r.status === 'rejected',
      ).length,
  );

  const chartOptions: ApexCharts.ApexOptions = {
    chart: {
      type: 'bar',
      toolbar: { show: true },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '55%',
        borderRadius: 4,
      },
    },
    dataLabels: { enabled: false },
    stroke: { show: true, width: 2, colors: ['transparent'] },
    xaxis: {
      categories: clubNames.length > 0 ? clubNames : ['(Chưa có CLB)'],
      labels: {
        style: { fontSize: '12px' },
        rotate: -20,
      },
    },
    yaxis: {
      title: { text: 'Số đơn đăng ký' },
      min: 0,
      forceNiceScale: true,
    },
    fill: { opacity: 1 },
    legend: { position: 'top' },
    colors: ['#1890ff', '#52c41a', '#ff4d4f'],
    tooltip: {
      y: {
        formatter: (val: number) => `${val} đơn`,
      },
    },
  };

  const chartSeries = [
    { name: 'Chờ duyệt', data: pendingData.length > 0 ? pendingData : [0] },
    { name: 'Đã duyệt', data: approvedData.length > 0 ? approvedData : [0] },
    { name: 'Từ chối', data: rejectedData.length > 0 ? rejectedData : [0] },
  ];

  return (
    <>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <Statistic
              title={<span style={{ color: 'rgba(255,255,255,0.85)' }}>Số câu lạc bộ</span>}
              value={totalClubs}
              prefix={<TrophyOutlined style={{ color: 'white' }} />}
              valueStyle={{ color: 'white', fontSize: 32 }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ background: 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)' }}>
            <Statistic
              title={<span style={{ color: 'rgba(255,255,255,0.85)' }}>Đơn chờ duyệt</span>}
              value={pending}
              prefix={<ClockCircleOutlined style={{ color: 'white' }} />}
              valueStyle={{ color: 'white', fontSize: 32 }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ background: 'linear-gradient(135deg, #55efc4 0%, #00b894 100%)' }}>
            <Statistic
              title={<span style={{ color: 'rgba(255,255,255,0.85)' }}>Đơn đã duyệt</span>}
              value={approved}
              prefix={<CheckCircleOutlined style={{ color: 'white' }} />}
              valueStyle={{ color: 'white', fontSize: 32 }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ background: 'linear-gradient(135deg, #fd79a8 0%, #e84393 100%)' }}>
            <Statistic
              title={<span style={{ color: 'rgba(255,255,255,0.85)' }}>Đơn từ chối</span>}
              value={rejected}
              prefix={<CloseCircleOutlined style={{ color: 'white' }} />}
              valueStyle={{ color: 'white', fontSize: 32 }}
            />
          </Card>
        </Col>
      </Row>

      <Card title="Số đơn đăng ký theo từng Câu lạc bộ">
        {clubs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#888' }}>
            Chưa có dữ liệu. Vui lòng thêm câu lạc bộ và đơn đăng ký.
          </div>
        ) : (
          <ReactApexChart
            type="bar"
            options={chartOptions}
            series={chartSeries}
            height={380}
          />
        )}
      </Card>
    </>
  );
};

export default ThongKeComponent;
