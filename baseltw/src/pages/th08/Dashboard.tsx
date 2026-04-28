import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Timeline, Typography, Tag } from 'antd';
import { FireOutlined, ThunderboltOutlined, TrophyOutlined, CalendarOutlined } from '@ant-design/icons';
import Chart from 'react-apexcharts';
import moment from 'moment';

const { Title, Text } = Typography;

const Dashboard: React.FC = () => {
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [healthLogs, setHealthLogs] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);

  useEffect(() => {
    const savedWorkouts = JSON.parse(localStorage.getItem('th08_workouts') || '[]');
    const savedHealthLogs = JSON.parse(localStorage.getItem('th08_health') || '[]');
    const savedGoals = JSON.parse(localStorage.getItem('th08_goals') || '[]');

    // Default data if empty
    if (savedWorkouts.length === 0) {
      const defaultWorkouts = [
        { id: 1, date: '2026-04-25', type: 'Strength', duration: 45, calories: 300, status: 'Hoàn thành' },
        { id: 2, date: '2026-04-26', type: 'Cardio', duration: 30, calories: 250, status: 'Hoàn thành' },
        { id: 3, date: '2026-04-27', type: 'Yoga', duration: 60, calories: 150, status: 'Hoàn thành' },
        { id: 4, date: '2026-04-28', type: 'HIIT', duration: 20, calories: 200, status: 'Hoàn thành' },
      ];
      localStorage.setItem('th08_workouts', JSON.stringify(defaultWorkouts));
      setWorkouts(defaultWorkouts);
    } else {
      setWorkouts(savedWorkouts);
    }

    if (savedHealthLogs.length === 0) {
      const defaultHealth = [
        { date: '2026-04-01', weight: 75, height: 175 },
        { date: '2026-04-08', weight: 74.5, height: 175 },
        { date: '2026-04-15', weight: 74, height: 175 },
        { date: '2026-04-22', weight: 73.2, height: 175 },
        { date: '2026-04-28', weight: 72.5, height: 175 },
      ];
      localStorage.setItem('th08_health', JSON.stringify(defaultHealth));
      setHealthLogs(defaultHealth);
    } else {
      setHealthLogs(savedHealthLogs);
    }

    if (savedGoals.length === 0) {
      const defaultGoals = [
        { id: 1, title: 'Giảm cân', current: 72.5, target: 70, progress: 60, status: 'Đang thực hiện' },
      ];
      localStorage.setItem('th08_goals', JSON.stringify(defaultGoals));
      setGoals(defaultGoals);
    } else {
      setGoals(savedGoals);
    }
  }, []);

  const totalCalories = workouts.reduce((acc, curr) => acc + (curr.calories || 0), 0);
  const workoutCount = workouts.filter(w => w.status === 'Hoàn thành').length;
  const streak = 4; // Mock streak
  const completionRate = goals.length > 0 ? Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / goals.length) : 0;

  // Chart Data: Workouts per week
  const workoutSeries = [
    {
      name: 'Số buổi tập',
      data: [3, 4, 5, workoutCount],
    },
  ];

  const workoutOptions: any = {
    chart: { type: 'bar', toolbar: { show: false } },
    plotOptions: { bar: { borderRadius: 4, columnWidth: '50%' } },
    dataLabels: { enabled: false },
    xaxis: { categories: ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4'] },
    colors: ['#1890ff'],
    title: { text: 'Số buổi tập theo tuần', align: 'left', style: { fontSize: '16px', fontWeight: 600 } },
  };

  // Chart Data: Weight Change
  const weightSeries = [
    {
      name: 'Cân nặng (kg)',
      data: healthLogs.map(log => log.weight),
    },
  ];

  const weightOptions: any = {
    chart: { type: 'line', toolbar: { show: false } },
    stroke: { curve: 'smooth', width: 3 },
    markers: { size: 4 },
    xaxis: { categories: healthLogs.map(log => moment(log.date).format('DD/MM')) },
    colors: ['#52c41a'],
    title: { text: 'Biến động cân nặng', align: 'left', style: { fontSize: '16px', fontWeight: 600 } },
    yaxis: { title: { text: 'kg' } },
  };

  return (
    <div style={{ marginTop: '24px' }}>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} className="stat-card" style={{ background: '#e6f7ff' }}>
            <Statistic
              title="Tổng buổi tập (Tháng)"
              value={workoutCount}
              prefix={<CalendarOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} className="stat-card" style={{ background: '#fff7e6' }}>
            <Statistic
              title="Calo đã đốt"
              value={totalCalories}
              prefix={<FireOutlined style={{ color: '#fa8c16' }} />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} className="stat-card" style={{ background: '#f6ffed' }}>
            <Statistic
              title="Chuỗi ngày tập (Streak)"
              value={streak}
              prefix={<ThunderboltOutlined style={{ color: '#52c41a' }} />}
              suffix="ngày"
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} className="stat-card" style={{ background: '#fff1f0' }}>
            <Statistic
              title="Mục tiêu hoàn thành"
              value={completionRate}
              prefix={<TrophyOutlined style={{ color: '#ff4d4f' }} />}
              suffix="%"
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
        <Col xs={24} lg={12}>
          <Card bordered={false}>
            <Chart options={workoutOptions} series={workoutSeries} type="bar" height={300} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card bordered={false}>
            <Chart options={weightOptions} series={weightSeries} type="line" height={300} />
          </Card>
        </Col>
      </Row>

      <Card bordered={false} style={{ marginTop: '24px' }}>
        <Title level={4}>5 Buổi tập gần nhất</Title>
        <Timeline mode="left" style={{ marginTop: '24px' }}>
          {workouts.slice(-5).reverse().map((w, index) => (
            <Timeline.Item 
              key={index} 
              label={moment(w.date).format('DD/MM/YYYY')}
              color={w.status === 'Hoàn thành' ? 'green' : 'red'}
            >
              <Text strong>{w.type}</Text> - {w.duration} phút ({w.calories} kcal)
              <br />
              <Tag color={w.status === 'Hoàn thành' ? 'success' : 'error'} style={{ marginTop: '4px' }}>
                {w.status}
              </Tag>
            </Timeline.Item>
          ))}
        </Timeline>
      </Card>
    </div>
  );
};

export default Dashboard;
