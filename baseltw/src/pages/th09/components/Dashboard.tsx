import React from 'react';
import { Row, Col, Card, Statistic } from 'antd';
import { ProjectOutlined, CheckCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { TH09 } from '@/models/th09';
import moment from 'moment';

interface DashboardProps {
  tasks: TH09.Task[];
}

const Dashboard: React.FC<DashboardProps> = ({ tasks }) => {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'DONE').length;
  
  const overdueTasks = tasks.filter((t) => {
    if (t.status === 'DONE') return false;
    if (!t.deadline) return false;
    return moment(t.deadline).isBefore(moment(), 'day');
  }).length;

  return (
    <div style={{ padding: '24px 0' }}>
      <Row gutter={24}>
        <Col span={8}>
          <Card>
            <Statistic
              title="Tổng số công việc"
              value={totalTasks}
              prefix={<ProjectOutlined style={{ color: '#1890ff' }} />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="Công việc hoàn thành"
              value={completedTasks}
              valueStyle={{ color: '#52c41a' }}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="Công việc quá hạn"
              value={overdueTasks}
              valueStyle={{ color: '#cf1322' }}
              prefix={<ExclamationCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
